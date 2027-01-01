import pool from "../config/db.js";

export async function createExamSystemTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS subjects (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      code VARCHAR(40) UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS exams (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      duration_minutes INTEGER NOT NULL DEFAULT 60,
      total_marks INTEGER NOT NULL DEFAULT 100,
      passing_marks INTEGER NOT NULL DEFAULT 40,
      scheduled_at TIMESTAMP,
      status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'completed')),
      document_path TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE exams
      ADD COLUMN IF NOT EXISTS document_path TEXT
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
      marks INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id SERIAL PRIMARY KEY,
      action VARCHAR(200) NOT NULL,
      user_name VARCHAR(150) NOT NULL,
      entity_type VARCHAR(50) NOT NULL DEFAULT 'system',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS exam_attempts (
      id SERIAL PRIMARY KEY,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answers JSONB NOT NULL DEFAULT '{}'::jsonb,
      score INTEGER NOT NULL DEFAULT 0,
      total_marks INTEGER NOT NULL DEFAULT 0,
      passed BOOLEAN NOT NULL DEFAULT FALSE,
      notes TEXT DEFAULT '',
      teacher_remarks TEXT DEFAULT '',
      tab_switches INTEGER NOT NULL DEFAULT 0,
      camera_warnings INTEGER NOT NULL DEFAULT 0,
      proctoring_log JSONB NOT NULL DEFAULT '[]'::jsonb,
      status VARCHAR(20) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'submitted')),
      started_at TIMESTAMP NOT NULL DEFAULT NOW(),
      submitted_at TIMESTAMP
    )
  `);

  await pool.query(`
    ALTER TABLE exam_attempts
      ADD COLUMN IF NOT EXISTS tab_switches INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS camera_warnings INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS proctoring_log JSONB NOT NULL DEFAULT '[]'::jsonb
  `);
}

export async function logActivity({ action, userName, entityType = "system" }) {
  const result = await pool.query(
    `INSERT INTO activity_logs (action, user_name, entity_type)
     VALUES ($1, $2, $3)
     RETURNING id, action, user_name, entity_type, created_at`,
    [action, userName, entityType],
  );
  return result.rows[0];
}

export async function getActivities({ limit = 50, search = "", entityType = "all" } = {}) {
  const conditions = [];
  const params = [];

  if (entityType && entityType !== "all") {
    params.push(entityType);
    conditions.push(`entity_type = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(action ILIKE $${params.length} OR user_name ILIKE $${params.length})`,
    );
  }

  params.push(limit);
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT id, action, user_name, entity_type, created_at
     FROM activity_logs
     ${whereClause}
     ORDER BY created_at DESC, id DESC
     LIMIT $${params.length}`,
    params,
  );
  return result.rows;
}

const RANGE_INTERVALS = {
  "1h": "1 hour",
  "24h": "24 hours",
  "7d": "7 days",
  "4w": "28 days",
};

export async function clearActivities({ range = "all", entityTypes = null } = {}) {
  const conditions = [];
  const params = [];

  if (range !== "all") {
    const interval = RANGE_INTERVALS[range];
    if (!interval) {
      throw new Error("Invalid time range");
    }
    conditions.push(`created_at >= NOW() - INTERVAL '${interval}'`);
  }

  if (Array.isArray(entityTypes) && entityTypes.length > 0) {
    params.push(entityTypes);
    conditions.push(`entity_type = ANY($${params.length}::text[])`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(`DELETE FROM activity_logs ${whereClause}`, params);
  return result.rowCount ?? 0;
}

export async function getDashboardStats() {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM users WHERE role = 'student') AS total_students,
      (SELECT COUNT(*)::int FROM users WHERE role = 'teacher') AS total_teachers,
      (SELECT COUNT(*)::int FROM questions) AS total_questions,
      (SELECT COUNT(*)::int FROM subjects) AS total_subjects,
      (SELECT COUNT(*)::int FROM exams) AS total_exams
  `);
  const row = result.rows[0];
  return {
    totalStudents: row.total_students,
    totalTeachers: row.total_teachers,
    totalQuestions: row.total_questions,
    totalSubjects: row.total_subjects,
    totalExams: row.total_exams,
  };
}

export async function listSubjects(search = "") {
  const params = [];
  let whereClause = "";
  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    whereClause = `WHERE s.name ILIKE $1 OR s.code ILIKE $1 OR COALESCE(u.name, '') ILIKE $1`;
  }

  const result = await pool.query(
    `SELECT s.id, s.name, s.code, s.description, s.teacher_id,
            u.name AS teacher_name,
            COUNT(DISTINCT e.id)::int AS exam_count,
            s.created_at
     FROM subjects s
     LEFT JOIN users u ON s.teacher_id = u.id
     LEFT JOIN exams e ON e.subject_id = s.id
     ${whereClause}
     GROUP BY s.id, u.name
     ORDER BY s.created_at DESC, s.id DESC`,
    params,
  );
  return result.rows;
}

export async function findSubjectById(id) {
  const result = await pool.query("SELECT * FROM subjects WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createSubject({ name, code, description = "", teacherId = null }) {
  const result = await pool.query(
    `INSERT INTO subjects (name, code, description, teacher_id)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, code, description, teacherId || null],
  );
  return result.rows[0];
}

export async function updateSubject(id, { name, code, description = "", teacherId = null }) {
  const result = await pool.query(
    `UPDATE subjects
     SET name = $1, code = $2, description = $3, teacher_id = $4
     WHERE id = $5
     RETURNING *`,
    [name, code, description, teacherId || null, id],
  );
  return result.rows[0];
}

export async function deleteSubject(id) {
  const result = await pool.query("DELETE FROM subjects WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}

export async function listExams({ search = "", status = "all", subjectId = null } = {}) {
  const conditions = [];
  const params = [];

  if (status && status !== "all") {
    params.push(status);
    conditions.push(`e.status = $${params.length}`);
  }

  if (subjectId) {
    params.push(subjectId);
    conditions.push(`e.subject_id = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(e.title ILIKE $${params.length} OR s.name ILIKE $${params.length} OR s.code ILIKE $${params.length})`,
    );
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT e.id, e.title, e.subject_id, s.name AS subject_name, s.code AS subject_code,
            e.duration_minutes, e.total_marks, e.passing_marks, e.scheduled_at, e.status,
            e.document_path, e.created_by, e.created_at,
            COUNT(q.id)::int AS question_count
     FROM exams e
     JOIN subjects s ON e.subject_id = s.id
     LEFT JOIN questions q ON q.exam_id = e.id
     ${whereClause}
     GROUP BY e.id, s.name, s.code
     ORDER BY e.created_at DESC, e.id DESC`,
    params,
  );
  return result.rows;
}

export async function findExamById(id) {
  const result = await pool.query("SELECT * FROM exams WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createExam({
  title,
  subjectId,
  durationMinutes,
  totalMarks,
  passingMarks,
  scheduledAt,
  status = "draft",
  documentPath = null,
  createdBy = null,
}) {
  const result = await pool.query(
    `INSERT INTO exams (title, subject_id, duration_minutes, total_marks, passing_marks, scheduled_at, status, document_path, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      title,
      subjectId,
      durationMinutes,
      totalMarks,
      passingMarks,
      scheduledAt || null,
      status,
      documentPath,
      createdBy,
    ],
  );
  return result.rows[0];
}

export async function updateExam(
  id,
  {
    title,
    subjectId,
    durationMinutes,
    totalMarks,
    passingMarks,
    scheduledAt,
    status,
    documentPath,
  },
) {
  const result = await pool.query(
    `UPDATE exams
     SET title = $1,
         subject_id = $2,
         duration_minutes = $3,
         total_marks = $4,
         passing_marks = $5,
         scheduled_at = $6,
         status = $7,
         document_path = COALESCE($8, document_path)
     WHERE id = $9
     RETURNING *`,
    [
      title,
      subjectId,
      durationMinutes,
      totalMarks,
      passingMarks,
      scheduledAt || null,
      status,
      documentPath ?? null,
      id,
    ],
  );
  return result.rows[0];
}

export async function deleteExam(id) {
  const result = await pool.query("DELETE FROM exams WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}

export async function listQuestionsByExam(examId) {
  const result = await pool.query(
    `SELECT id, exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks, created_at
     FROM questions
     WHERE exam_id = $1
     ORDER BY id ASC`,
    [examId],
  );
  return result.rows;
}

export async function findQuestionById(id) {
  const result = await pool.query("SELECT * FROM questions WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createQuestion({
  examId,
  questionText,
  optionA,
  optionB,
  optionC,
  optionD,
  correctOption,
  marks = 1,
}) {
  const result = await pool.query(
    `INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [examId, questionText, optionA, optionB, optionC, optionD, correctOption, marks],
  );
  return result.rows[0];
}

export async function updateQuestion(
  id,
  { questionText, optionA, optionB, optionC, optionD, correctOption, marks },
) {
  const result = await pool.query(
    `UPDATE questions
     SET question_text = $1,
         option_a = $2,
         option_b = $3,
         option_c = $4,
         option_d = $5,
         correct_option = $6,
         marks = $7
     WHERE id = $8
     RETURNING *`,
    [questionText, optionA, optionB, optionC, optionD, correctOption, marks, id],
  );
  return result.rows[0];
}

export async function deleteQuestion(id) {
  const result = await pool.query("DELETE FROM questions WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}

export async function getReportsData() {
  const stats = await getDashboardStats();
  const subjectBreakdown = await pool.query(`
    SELECT s.id, s.name, s.code,
           COALESCE(u.name, 'Unassigned') AS teacher_name,
           COUNT(DISTINCT e.id)::int AS exam_count,
           COUNT(DISTINCT q.id)::int AS question_count
    FROM subjects s
    LEFT JOIN users u ON s.teacher_id = u.id
    LEFT JOIN exams e ON e.subject_id = s.id
    LEFT JOIN questions q ON q.exam_id = e.id
    GROUP BY s.id, u.name
    ORDER BY exam_count DESC, s.name ASC
  `);

  const examStatusSummary = await pool.query(`
    SELECT status, COUNT(*)::int AS count
    FROM exams
    GROUP BY status
  `);

  const userBreakdown = await pool.query(`
    SELECT role, status, COUNT(*)::int AS count
    FROM users
    GROUP BY role, status
  `);

  return {
    stats,
    subjectBreakdown: subjectBreakdown.rows,
    examStatusSummary: examStatusSummary.rows,
    userBreakdown: userBreakdown.rows,
  };
}

export async function listAttemptsByStudent(studentId, { status } = {}) {
  const conditions = ["a.student_id = $1"];
  const params = [studentId];

  if (status && status !== "all") {
    params.push(status);
    conditions.push(`a.status = $${params.length}`);
  }

  const result = await pool.query(
    `SELECT a.id, a.exam_id, e.title AS exam_title, s.name AS subject_name, s.code AS subject_code,
            e.duration_minutes, e.passing_marks, a.answers, a.score, a.total_marks, a.passed,
            a.notes, a.teacher_remarks, a.tab_switches, a.camera_warnings, a.proctoring_log,
            a.status, a.started_at, a.submitted_at
     FROM exam_attempts a
     JOIN exams e ON a.exam_id = e.id
     JOIN subjects s ON e.subject_id = s.id
     WHERE ${conditions.join(" AND ")}
     ORDER BY a.started_at DESC, a.id DESC`,
    params,
  );
  return result.rows;
}

export async function listAllAttempts() {
  const result = await pool.query(
    `SELECT a.id, a.exam_id, e.title AS exam_title, s.name AS subject_name, s.code AS subject_code,
            a.student_id, u.name AS student_name, u.email AS student_email, u.avatar_path AS student_avatar,
            a.score, a.total_marks, a.passed, a.notes, a.teacher_remarks,
            a.tab_switches, a.camera_warnings, a.proctoring_log,
            a.status, a.started_at, a.submitted_at
     FROM exam_attempts a
     JOIN exams e ON a.exam_id = e.id
     JOIN subjects s ON e.subject_id = s.id
     JOIN users u ON a.student_id = u.id
     WHERE u.role = 'student'
     ORDER BY a.submitted_at DESC NULLS LAST, a.id DESC`,
  );
  return result.rows;
}

export async function findAttemptById(id) {
  const result = await pool.query("SELECT * FROM exam_attempts WHERE id = $1", [id]);
  return result.rows[0];
}

export async function createAttempt({
  examId,
  studentId,
  answers = {},
  score = 0,
  totalMarks = 0,
  passed = false,
  notes = "",
  tabSwitches = 0,
  cameraWarnings = 0,
  proctoringLog = [],
  status = "in_progress",
  submittedAt = null,
}) {
  const result = await pool.query(
    `INSERT INTO exam_attempts (exam_id, student_id, answers, score, total_marks, passed, notes, tab_switches, camera_warnings, proctoring_log, status, submitted_at)
     VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12)
     RETURNING *`,
    [
      examId,
      studentId,
      JSON.stringify(answers),
      score,
      totalMarks,
      passed,
      notes,
      tabSwitches,
      cameraWarnings,
      JSON.stringify(proctoringLog),
      status,
      submittedAt,
    ],
  );
  return result.rows[0];
}

export async function updateAttempt(
  id,
  {
    answers,
    score,
    totalMarks,
    passed,
    notes,
    tabSwitches,
    cameraWarnings,
    proctoringLog,
    status,
    submittedAt,
  },
) {
  const result = await pool.query(
    `UPDATE exam_attempts
     SET answers = COALESCE($1::jsonb, answers),
         score = COALESCE($2, score),
         total_marks = COALESCE($3, total_marks),
         passed = COALESCE($4, passed),
         notes = COALESCE($5, notes),
         tab_switches = COALESCE($6, tab_switches),
         camera_warnings = COALESCE($7, camera_warnings),
         proctoring_log = COALESCE($8::jsonb, proctoring_log),
         status = COALESCE($9, status),
         submitted_at = COALESCE($10, submitted_at)
     WHERE id = $11
     RETURNING *`,
    [
      answers !== undefined ? JSON.stringify(answers) : null,
      score ?? null,
      totalMarks ?? null,
      passed ?? null,
      notes ?? null,
      tabSwitches ?? null,
      cameraWarnings ?? null,
      proctoringLog !== undefined ? JSON.stringify(proctoringLog) : null,
      status ?? null,
      submittedAt ?? null,
      id,
    ],
  );
  return result.rows[0];
}

export async function updateAttemptRemarks(id, teacherRemarks) {
  const result = await pool.query(
    `UPDATE exam_attempts
     SET teacher_remarks = $1
     WHERE id = $2
     RETURNING *`,
    [teacherRemarks, id],
  );
  return result.rows[0];
}

export async function deleteAttempt(id) {
  const result = await pool.query(
    "DELETE FROM exam_attempts WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
