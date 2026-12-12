const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,50}$/;

export function validateSetupAdmin(body) {
  const { name, username, email, password, confirmPassword } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }
  if (typeof username !== "string" || !USERNAME_REGEX.test(username.trim())) {
    return "Username must be 3-50 characters (letters, numbers, ., _, -)";
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "Valid email address is required";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match";
  }
  return null;
}

export function validateLogin(body) {
  const { identifier, username, email, password } = body ?? {};
  const loginValue = identifier ?? username ?? email;
  if (
    typeof loginValue !== "string" ||
    typeof password !== "string" ||
    !loginValue.trim() ||
    !password
  ) {
    return "Username and password are required";
  }
  return null;
}

export function validateManagedUser(body, { isUpdate = false } = {}) {
  const { name, username, email, password, role, status } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }
  if (username && (typeof username !== "string" || !USERNAME_REGEX.test(username.trim()))) {
    return "Username must be 3-50 characters (letters, numbers, ., _, -)";
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "Valid email address is required";
  }
  if (!["admin", "teacher", "student"].includes(role)) {
    return "Role must be admin, teacher, or student";
  }
  if (status !== undefined && !["active", "inactive"].includes(status)) {
    return "Status must be active or inactive";
  }
  if (!isUpdate) {
    if (typeof password !== "string" || password.length < 8) {
      return "Password must be at least 8 characters";
    }
    if (password.length > 72) {
      return "Password must be at most 72 characters";
    }
  }
  return null;
}

export function validateProfileUpdate(body) {
  const { name, username, email } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }
  if (typeof username !== "string" || !USERNAME_REGEX.test(username.trim())) {
    return "Username must be 3-50 characters (letters, numbers, ., _, -)";
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "Valid email address is required";
  }
  return null;
}

export function validateSubject(body) {
  const { name, code } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Subject name must be at least 2 characters";
  }
  if (typeof code !== "string" || code.trim().length < 2) {
    return "Subject code must be at least 2 characters";
  }
  return null;
}

export function validateExam(body) {
  const { title, subjectId, durationMinutes, totalMarks, passingMarks, status } = body ?? {};
  if (typeof title !== "string" || title.trim().length < 2) {
    return "Exam title must be at least 2 characters";
  }
  if (!Number.isInteger(Number(subjectId)) || Number(subjectId) <= 0) {
    return "Valid subject is required";
  }
  if (!Number.isInteger(Number(durationMinutes)) || Number(durationMinutes) <= 0) {
    return "Duration must be a positive number of minutes";
  }
  if (!Number.isInteger(Number(totalMarks)) || Number(totalMarks) <= 0) {
    return "Total marks must be greater than 0";
  }
  if (
    !Number.isInteger(Number(passingMarks)) ||
    Number(passingMarks) < 0 ||
    Number(passingMarks) > Number(totalMarks)
  ) {
    return "Passing marks must be between 0 and total marks";
  }
  if (status && !["draft", "published", "completed"].includes(status)) {
    return "Invalid exam status";
  }
  return null;
}

export function validateQuestion(body) {
  const { questionText, optionA, optionB, optionC, optionD, correctOption, marks } = body ?? {};
  if (typeof questionText !== "string" || !questionText.trim()) {
    return "Question text is required";
  }
  if (!optionA?.trim() || !optionB?.trim() || !optionC?.trim() || !optionD?.trim()) {
    return "All four options (A, B, C, D) are required";
  }
  if (!["A", "B", "C", "D"].includes(correctOption)) {
    return "Correct option must be A, B, C, or D";
  }
  if (marks !== undefined && (!Number.isInteger(Number(marks)) || Number(marks) <= 0)) {
    return "Marks must be a positive integer";
  }
  return null;
}
