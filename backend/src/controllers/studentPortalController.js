import { AppError } from "../utils/AppError.js";
import {
  createAttempt,
  deleteAttempt,
  findAttemptById,
  findExamById,
  listAttemptsByStudent,
  listQuestionsByExam,
  logActivity,
  updateAttempt,
} from "../models/examSystemModel.js";

function gradeAnswers(questions, answers = {}) {
  let score = 0;
  let totalMarks = 0;
  for (const q of questions) {
    const qMarks = Number(q.marks) || 1;
    totalMarks += qMarks;
    if (answers[String(q.id)] === q.correct_option) {
      score += qMarks;
    }
  }
  return { score, totalMarks };
}

export async function getExamForTaking(req, res) {
  const examId = Number(req.params.examId);
  const exam = await findExamById(examId);
  if (!exam || exam.status !== "published") {
    throw new AppError("Published exam not found", 404);
  }

  const rawQuestions = await listQuestionsByExam(examId);
  const questions = rawQuestions.map((q) => ({
    id: q.id,
    question_text: q.question_text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    marks: q.marks,
  }));

  res.json({ exam, questions });
}

export async function getMyAttempts(req, res) {
  const status = req.query.status || "all";
  const attempts = await listAttemptsByStudent(req.user.id, { status });
  res.json({ attempts });
}

export async function createOrSubmitAttempt(req, res) {
  const examId = Number(req.params.examId);
  const exam = await findExamById(examId);
  if (!exam || exam.status !== "published") {
    throw new AppError("Published exam not found", 404);
  }

  const questions = await listQuestionsByExam(examId);
  const answers = req.body?.answers && typeof req.body.answers === "object" ? req.body.answers : {};
  const notes = typeof req.body?.notes === "string" ? req.body.notes.trim() : "";
  const tabSwitches = Math.max(0, Number(req.body?.tabSwitches) || 0);
  const cameraWarnings = Math.max(0, Number(req.body?.cameraWarnings) || 0);
  const proctoringLog = Array.isArray(req.body?.proctoringLog)
    ? req.body.proctoringLog.slice(-50)
    : [];
  const status = req.body?.status === "in_progress" ? "in_progress" : "submitted";

  const { score, totalMarks } = gradeAnswers(questions, answers);
  const effectiveTotal = totalMarks > 0 ? totalMarks : Number(exam.total_marks) || 0;
  const passed = status === "submitted" ? score >= Number(exam.passing_marks || 0) : false;

  const attempt = await createAttempt({
    examId,
    studentId: req.user.id,
    answers,
    score: status === "submitted" ? score : 0,
    totalMarks: effectiveTotal,
    passed,
    notes,
    tabSwitches,
    cameraWarnings,
    proctoringLog,
    status,
    submittedAt: status === "submitted" ? new Date() : null,
  });

  if (status === "submitted") {
    await logActivity({
      action: "Exam submitted",
      userName: exam.title,
      entityType: "exam",
    });
  }

  res.status(201).json({
    message: status === "submitted" ? "Exam submitted successfully" : "Exam draft saved",
    attempt,
  });
}

export async function updateMyAttempt(req, res) {
  const id = Number(req.params.id);
  const existing = await findAttemptById(id);
  if (!existing || existing.student_id !== req.user.id) {
    throw new AppError("Attempt not found", 404);
  }

  const notes = typeof req.body?.notes === "string" ? req.body.notes.trim() : existing.notes;
  const nextStatus = req.body?.status;
  const tabSwitches =
    req.body?.tabSwitches !== undefined
      ? Math.max(0, Number(req.body.tabSwitches) || 0)
      : undefined;
  const cameraWarnings =
    req.body?.cameraWarnings !== undefined
      ? Math.max(0, Number(req.body.cameraWarnings) || 0)
      : undefined;
  const proctoringLog = Array.isArray(req.body?.proctoringLog)
    ? req.body.proctoringLog.slice(-50)
    : undefined;

  if (existing.status === "in_progress" && nextStatus === "submitted") {
    const exam = await findExamById(existing.exam_id);
    const questions = await listQuestionsByExam(existing.exam_id);
    const answers =
      req.body?.answers && typeof req.body.answers === "object"
        ? req.body.answers
        : existing.answers;
    const { score, totalMarks } = gradeAnswers(questions, answers);
    const effectiveTotal = totalMarks > 0 ? totalMarks : Number(exam?.total_marks) || 0;
    const passed = score >= Number(exam?.passing_marks || 0);

    const updated = await updateAttempt(id, {
      answers,
      score,
      totalMarks: effectiveTotal,
      passed,
      notes,
      tabSwitches,
      cameraWarnings,
      proctoringLog,
      status: "submitted",
      submittedAt: new Date(),
    });
    return res.json({ message: "Exam submitted successfully", attempt: updated });
  }

  const updated = await updateAttempt(id, {
    answers:
      existing.status === "in_progress" && req.body?.answers
        ? req.body.answers
        : undefined,
    notes,
    tabSwitches,
    cameraWarnings,
    proctoringLog,
  });
  res.json({ message: "Attempt updated successfully", attempt: updated });
}

export async function deleteMyAttempt(req, res) {
  const id = Number(req.params.id);
  const existing = await findAttemptById(id);
  if (!existing || existing.student_id !== req.user.id) {
    throw new AppError("Attempt not found", 404);
  }

  await deleteAttempt(id);
  res.json({ message: "Attempt deleted successfully" });
}
