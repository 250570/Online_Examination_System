import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateManagedUser,
  validateSubject,
  validateExam,
  validateQuestion,
} from "../utils/validator.js";
import {
  listUsers,
  findById,
  findByEmail,
  findByUsername,
  createManagedUser,
  updateManagedUser,
  deleteManagedUser,
  updatePassword,
  countAdmins,
  setAvatar,
} from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";
import {
  getDashboardStats,
  getActivities,
  logActivity,
  listSubjects,
  findSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  listExams,
  findExamById,
  createExam,
  updateExam,
  deleteExam,
  listQuestionsByExam,
  findQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getReportsData,
  clearActivities,
  listAllAttempts,
  findAttemptById,
  updateAttemptRemarks,
  deleteAttempt,
} from "../models/examSystemModel.js";

function roleRegistrationAction(role) {
  if (role === "teacher") return "New teacher registered";
  if (role === "student") return "New student registered";
  return "New admin registered";
}

export async function getDashboard(req, res) {
  const [stats, recentActivities] = await Promise.all([
    getDashboardStats(),
    getActivities({ limit: 8 }),
  ]);
  res.json({ stats, recentActivities });
}

export async function getActivityFeed(req, res) {
  const limit = Math.min(Number(req.query.limit) || 100, 250);
  const search = req.query.search || "";
  const entityType = req.query.entityType || "all";
  const activities = await getActivities({ limit, search, entityType });
  res.json({ activities });
}

export async function getUsers(req, res) {
  const { role = "all", search = "" } = req.query;
  const users = await listUsers({ role, search });
  res.json({ users });
}

export async function createUserAccount(req, res) {
  const uploadedAvatar = req.file ? `avatars/${req.file.filename}` : null;

  try {
    const error = validateManagedUser(req.body, { isUpdate: false });
    if (error) {
      throw new AppError(error, 400);
    }

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const username = req.body.username?.trim()
      ? req.body.username.trim().toLowerCase()
      : email.split("@")[0];
    const role = req.body.role;
    if (role === "admin") {
      throw new AppError(
        "Only Teacher and Student accounts can be created here",
        400,
      );
    }
    if (!uploadedAvatar) {
      throw new AppError(
        "Profile picture is required for Teacher and Student accounts",
        400,
      );
    }
    const status = req.body.status || "active";

    const existingEmail = await findByEmail(email);
    if (existingEmail) {
      throw new AppError("Email is already registered", 409);
    }

    const existingUsername = await findByUsername(username);
    if (existingUsername) {
      throw new AppError("Username is already taken", 409);
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await createManagedUser({
      name,
      username,
      email,
      passwordHash,
      role,
      status,
      avatarPath: uploadedAvatar,
    });

    await logActivity({
      action: roleRegistrationAction(role),
      userName: user.name,
      entityType: "user",
    });

    res.status(201).json({
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully`,
      user,
    });
  } catch (err) {
    await removeUpload(uploadedAvatar);
    throw err;
  }
}

export async function updateUserAccount(req, res) {
  const uploadedAvatar = req.file ? `avatars/${req.file.filename}` : null;

  try {
    const id = Number(req.params.id);
    const existing = await findById(id);
    if (!existing) {
      throw new AppError("User not found", 404);
    }

    const error = validateManagedUser(req.body, { isUpdate: true });
    if (error) {
      throw new AppError(error, 400);
    }

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const username = req.body.username?.trim()
      ? req.body.username.trim().toLowerCase()
      : existing.username;
    const role = req.body.role;
    const status = req.body.status || existing.status || "active";

    if (role === "admin" && existing.role !== "admin") {
      throw new AppError(
        "Cannot promote user to admin. Only Teacher and Student roles are allowed",
        400,
      );
    }

    if (id === req.user.id && role !== existing.role) {
      throw new AppError("You cannot change your own role", 400);
    }

    if (id === req.user.id && status === "inactive") {
      throw new AppError("You cannot deactivate your own active admin session", 400);
    }

    if (
      existing.role === "admin" &&
      existing.status === "active" &&
      (role !== "admin" || status !== "active")
    ) {
      const adminCount = await countAdmins();
      if (adminCount <= 1) {
        throw new AppError(
          "Cannot demote or deactivate the last active administrator",
          400,
        );
      }
    }

    const emailOwner = await findByEmail(email);
    if (emailOwner && emailOwner.id !== id) {
      throw new AppError("Email is already registered to another user", 409);
    }

    if (username) {
      const usernameOwner = await findByUsername(username);
      if (usernameOwner && usernameOwner.id !== id) {
        throw new AppError("Username is already taken by another user", 409);
      }
    }

    let user = await updateManagedUser(id, {
      name,
      username,
      email,
      role,
      status,
    });

    if (uploadedAvatar) {
      user = await setAvatar(id, uploadedAvatar);
      await removeUpload(existing.avatar_path);
    }

    await logActivity({
      action: `${role.charAt(0).toUpperCase() + role.slice(1)} account updated`,
      userName: user.name,
      entityType: "user",
    });

    res.json({ message: "User updated successfully", user });
  } catch (err) {
    await removeUpload(uploadedAvatar);
    throw err;
  }
}

export async function resetUserAccountPassword(req, res) {
  const id = Number(req.params.id);
  const { password } = req.body ?? {};
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    throw new AppError("Password must be between 8 and 72 characters", 400);
  }

  const existing = await findById(id);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await updatePassword(id, passwordHash);

  await logActivity({
    action: "User password reset by admin",
    userName: existing.name,
    entityType: "user",
  });

  res.json({ message: "Password updated successfully" });
}

export async function deleteUserAccount(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const existing = await findById(id);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  if (existing.role === "admin" && existing.status === "active") {
    const adminCount = await countAdmins();
    if (adminCount <= 1) {
      throw new AppError("Cannot delete the last active administrator", 400);
    }
  }

  const deleted = await deleteManagedUser(id);
  await removeUpload(deleted?.avatar_path);
  await logActivity({
    action: `${deleted.role.charAt(0).toUpperCase() + deleted.role.slice(1)} account removed`,
    userName: deleted.name,
    entityType: "user",
  });

  res.json({ message: "User deleted successfully", user: deleted });
}

export async function getSubjects(req, res) {
  const search = req.query.search || "";
  const subjects = await listSubjects(search);
  res.json({ subjects });
}

export async function createSubjectRecord(req, res) {
  const error = validateSubject(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const teacherId = req.body.teacherId ? Number(req.body.teacherId) : null;
  if (teacherId) {
    const teacher = await findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      throw new AppError("Assigned teacher not found", 400);
    }
  }

  const subject = await createSubject({
    name: req.body.name.trim(),
    code: req.body.code.trim().toUpperCase(),
    description: req.body.description?.trim() || "",
    teacherId,
  });

  await logActivity({
    action: "Subject added",
    userName: subject.name,
    entityType: "subject",
  });

  res.status(201).json({ message: "Subject added successfully", subject });
}

export async function updateSubjectRecord(req, res) {
  const id = Number(req.params.id);
  const existing = await findSubjectById(id);
  if (!existing) {
    throw new AppError("Subject not found", 404);
  }

  const error = validateSubject(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const teacherId = req.body.teacherId ? Number(req.body.teacherId) : null;
  if (teacherId) {
    const teacher = await findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      throw new AppError("Assigned teacher not found", 400);
    }
  }

  const subject = await updateSubject(id, {
    name: req.body.name.trim(),
    code: req.body.code.trim().toUpperCase(),
    description: req.body.description?.trim() || "",
    teacherId,
  });

  await logActivity({
    action: "Subject updated",
    userName: subject.name,
    entityType: "subject",
  });

  res.json({ message: "Subject updated successfully", subject });
}

export async function deleteSubjectRecord(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteSubject(id);
  if (!deleted) {
    throw new AppError("Subject not found", 404);
  }

  await logActivity({
    action: "Subject removed",
    userName: deleted.name,
    entityType: "subject",
  });

  res.json({ message: "Subject deleted successfully", subject: deleted });
}

export async function getExams(req, res) {
  const { search = "", status = "all", subjectId } = req.query;
  const exams = await listExams({
    search,
    status,
    subjectId: subjectId ? Number(subjectId) : null,
  });
  res.json({ exams });
}

export async function getPublishedExams(req, res) {
  const { search = "", subjectId } = req.query;
  const exams = await listExams({
    search,
    status: "published",
    subjectId: subjectId ? Number(subjectId) : null,
  });
  res.json({ exams });
}

export async function createExamRecord(req, res) {
  const uploadedDoc = req.file ? `documents/${req.file.filename}` : null;

  try {
    const error = validateExam(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const subject = await findSubjectById(Number(req.body.subjectId));
    if (!subject) {
      throw new AppError("Selected subject does not exist", 400);
    }

    const exam = await createExam({
      title: req.body.title.trim(),
      subjectId: Number(req.body.subjectId),
      durationMinutes: Number(req.body.durationMinutes),
      totalMarks: Number(req.body.totalMarks),
      passingMarks: Number(req.body.passingMarks),
      scheduledAt: req.body.scheduledAt || null,
      status: req.body.status || "draft",
      documentPath: uploadedDoc,
      createdBy: req.user.id,
    });

    await logActivity({
      action: "Exam created",
      userName: exam.title,
      entityType: "exam",
    });

    res.status(201).json({ message: "Exam created successfully", exam });
  } catch (err) {
    await removeUpload(uploadedDoc);
    throw err;
  }
}

export async function updateExamRecord(req, res) {
  const uploadedDoc = req.file ? `documents/${req.file.filename}` : null;

  try {
    const id = Number(req.params.id);
    const existing = await findExamById(id);
    if (!existing) {
      throw new AppError("Exam not found", 404);
    }

    const error = validateExam(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const subject = await findSubjectById(Number(req.body.subjectId));
    if (!subject) {
      throw new AppError("Selected subject does not exist", 400);
    }

    const exam = await updateExam(id, {
      title: req.body.title.trim(),
      subjectId: Number(req.body.subjectId),
      durationMinutes: Number(req.body.durationMinutes),
      totalMarks: Number(req.body.totalMarks),
      passingMarks: Number(req.body.passingMarks),
      scheduledAt: req.body.scheduledAt || null,
      status: req.body.status || existing.status,
      documentPath: uploadedDoc,
    });

    if (uploadedDoc && existing.document_path) {
      await removeUpload(existing.document_path);
    }

    await logActivity({
      action: "Exam updated",
      userName: exam.title,
      entityType: "exam",
    });

    res.json({ message: "Exam updated successfully", exam });
  } catch (err) {
    await removeUpload(uploadedDoc);
    throw err;
  }
}

export async function deleteExamRecord(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteExam(id);
  if (!deleted) {
    throw new AppError("Exam not found", 404);
  }
  await removeUpload(deleted.document_path);

  await logActivity({
    action: "Exam deleted",
    userName: deleted.title,
    entityType: "exam",
  });

  res.json({ message: "Exam deleted successfully", exam: deleted });
}

export async function getExamQuestions(req, res) {
  const examId = Number(req.params.examId);
  const exam = await findExamById(examId);
  if (!exam) {
    throw new AppError("Exam not found", 404);
  }
  const questions = await listQuestionsByExam(examId);
  res.json({ exam, questions });
}

export async function createExamQuestion(req, res) {
  const examId = Number(req.params.examId);
  const exam = await findExamById(examId);
  if (!exam) {
    throw new AppError("Exam not found", 404);
  }

  const error = validateQuestion(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const question = await createQuestion({
    examId,
    questionText: req.body.questionText.trim(),
    optionA: req.body.optionA.trim(),
    optionB: req.body.optionB.trim(),
    optionC: req.body.optionC.trim(),
    optionD: req.body.optionD.trim(),
    correctOption: req.body.correctOption,
    marks: Number(req.body.marks) || 1,
  });

  await logActivity({
    action: "Question added",
    userName: exam.title,
    entityType: "question",
  });

  res.status(201).json({ message: "Question added successfully", question });
}

export async function updateExamQuestion(req, res) {
  const id = Number(req.params.id);
  const existing = await findQuestionById(id);
  if (!existing) {
    throw new AppError("Question not found", 404);
  }

  const error = validateQuestion(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const question = await updateQuestion(id, {
    questionText: req.body.questionText.trim(),
    optionA: req.body.optionA.trim(),
    optionB: req.body.optionB.trim(),
    optionC: req.body.optionC.trim(),
    optionD: req.body.optionD.trim(),
    correctOption: req.body.correctOption,
    marks: Number(req.body.marks) || 1,
  });

  res.json({ message: "Question updated successfully", question });
}

export async function deleteExamQuestion(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteQuestion(id);
  if (!deleted) {
    throw new AppError("Question not found", 404);
  }
  res.json({ message: "Question deleted successfully", question: deleted });
}

export async function getReports(req, res) {
  const [reports, activities] = await Promise.all([
    getReportsData(),
    getActivities({ limit: 50 }),
  ]);
  res.json({ ...reports, activities });
}

const ALLOWED_CLEAR_RANGES = new Set(["1h", "24h", "7d", "4w", "all"]);

export async function clearAdminActivities(req, res) {
  const range = String(req.query.range || req.body?.range || "all");
  if (!ALLOWED_CLEAR_RANGES.has(range)) {
    throw new AppError("Invalid time range", 400);
  }
  const deletedCount = await clearActivities({ range });
  res.json({
    message:
      deletedCount > 0
        ? `Cleared ${deletedCount} activity log(s)`
        : "No activity logs found in that time range",
    deletedCount,
  });
}

export async function clearTeacherActivities(req, res) {
  const range = String(req.query.range || req.body?.range || "all");
  if (!ALLOWED_CLEAR_RANGES.has(range)) {
    throw new AppError("Invalid time range", 400);
  }
  const deletedCount = await clearActivities({
    range,
    entityTypes: ["exam", "question", "subject"],
  });
  res.json({
    message:
      deletedCount > 0
        ? `Cleared ${deletedCount} exam activity log(s)`
        : "No exam activity logs found in that time range",
    deletedCount,
  });
}

export async function getTeacherResults(req, res) {
  const results = await listAllAttempts();
  res.json({ results });
}

export async function updateTeacherResultRemarks(req, res) {
  const id = Number(req.params.id);
  const existing = await findAttemptById(id);
  if (!existing) {
    throw new AppError("Submission not found", 404);
  }
  const remarks = typeof req.body?.teacherRemarks === "string" ? req.body.teacherRemarks.trim() : "";
  const updated = await updateAttemptRemarks(id, remarks);
  res.json({ message: "Remarks updated", result: updated });
}

export async function deleteTeacherResult(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteAttempt(id);
  if (!deleted) {
    throw new AppError("Submission not found", 404);
  }
  res.json({ message: "Submission deleted", result: deleted });
}
