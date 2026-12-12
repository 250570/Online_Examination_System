const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,50}$/;

export function validateLogin({ username, password }) {
  const errors = {};

  if (!username || !username.trim()) {
    errors.username = "Username or email is required";
  }

  if (!password) {
    errors.password = "Password is required";
  }

  return errors;
}

export function validateAdminSetup({
  name,
  username,
  email,
  password,
  confirmPassword,
}) {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters";
  }

  if (!username || !username.trim()) {
    errors.username = "Username is required";
  } else if (!USERNAME_REGEX.test(username.trim())) {
    errors.username = "Use 3-50 letters, numbers, dots, underscores, or hyphens";
  }

  if (!email || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!password || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}

export function validateUserForm(
  { name, username, email, password, role },
  { isEdit = false } = {},
) {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters";
  }

  if (username && !USERNAME_REGEX.test(username.trim())) {
    errors.username = "Use 3-50 letters, numbers, dots, underscores, or hyphens";
  }

  if (!email || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  const allowedRoles = isEdit
    ? ["admin", "teacher", "student"]
    : ["teacher", "student"];
  if (!allowedRoles.includes(role)) {
    errors.role = "Select a valid role";
  }

  if (!isEdit) {
    if (!password || password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (password.length > 72) {
      errors.password = "Password must be at most 72 characters";
    }
  }

  return errors;
}

export function validateSubjectForm({ name, code }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = "Subject name must be at least 2 characters";
  }
  if (!code || code.trim().length < 2) {
    errors.code = "Subject code must be at least 2 characters";
  }
  return errors;
}

export function validateExamForm({
  title,
  subjectId,
  durationMinutes,
  totalMarks,
  passingMarks,
}) {
  const errors = {};
  if (!title || title.trim().length < 2) {
    errors.title = "Exam title must be at least 2 characters";
  }
  if (!subjectId) {
    errors.subjectId = "Please select a subject";
  }
  if (!durationMinutes || Number(durationMinutes) <= 0) {
    errors.durationMinutes = "Duration must be greater than 0 minutes";
  }
  if (!totalMarks || Number(totalMarks) <= 0) {
    errors.totalMarks = "Total marks must be greater than 0";
  }
  if (
    passingMarks === "" ||
    Number(passingMarks) < 0 ||
    Number(passingMarks) > Number(totalMarks)
  ) {
    errors.passingMarks = "Passing marks must be between 0 and total marks";
  }
  return errors;
}

export function validateQuestionForm({
  questionText,
  optionA,
  optionB,
  optionC,
  optionD,
  correctOption,
  marks,
}) {
  const errors = {};
  if (!questionText || !questionText.trim()) {
    errors.questionText = "Question text is required";
  }
  if (!optionA?.trim()) errors.optionA = "Option A is required";
  if (!optionB?.trim()) errors.optionB = "Option B is required";
  if (!optionC?.trim()) errors.optionC = "Option C is required";
  if (!optionD?.trim()) errors.optionD = "Option D is required";
  if (!["A", "B", "C", "D"].includes(correctOption)) {
    errors.correctOption = "Select the correct option";
  }
  if (!marks || Number(marks) <= 0) {
    errors.marks = "Marks must be at least 1";
  }
  return errors;
}

export function validateProfileForm({ name, username, email }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters";
  }
  if (!username || !username.trim()) {
    errors.username = "Username is required";
  } else if (!USERNAME_REGEX.test(username.trim())) {
    errors.username = "Use 3-50 letters, numbers, dots, underscores, or hyphens";
  }
  if (!email || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}

export function validateChangePassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = {};
  if (!currentPassword) {
    errors.currentPassword = "Current password is required";
  }
  if (!newPassword || newPassword.length < 8) {
    errors.newPassword = "New password must be at least 8 characters";
  }
  if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}
