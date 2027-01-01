import { api } from "./client";

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchDashboard() {
  return api("/admin/dashboard");
}

export function fetchActivities(params) {
  return api(`/admin/activities${buildQuery(params)}`);
}

export function clearAdminActivities(range) {
  return api(`/admin/activities${buildQuery({ range })}`, {
    method: "DELETE",
  });
}

export function fetchReports() {
  return api("/admin/reports");
}

export function fetchUsers(params) {
  return api(`/admin/users${buildQuery(params)}`);
}

export function createUserAccount(payload) {
  return api("/admin/users", { method: "POST", body: payload });
}

export function updateUserAccount(id, payload) {
  return api(`/admin/users/${id}`, { method: "PUT", body: payload });
}

export function resetUserPassword(id, password) {
  return api(`/admin/users/${id}/password`, {
    method: "PATCH",
    body: { password },
  });
}

export function deleteUserAccount(id) {
  return api(`/admin/users/${id}`, { method: "DELETE" });
}

export function fetchSubjects(params) {
  return api(`/admin/subjects${buildQuery(params)}`);
}

export function createSubject(payload) {
  return api("/admin/subjects", { method: "POST", body: payload });
}

export function updateSubject(id, payload) {
  return api(`/admin/subjects/${id}`, { method: "PUT", body: payload });
}

export function deleteSubject(id) {
  return api(`/admin/subjects/${id}`, { method: "DELETE" });
}

export function fetchExams(params) {
  return api(`/admin/exams${buildQuery(params)}`);
}

export function createExam(payload) {
  return api("/admin/exams", { method: "POST", body: payload });
}

export function updateExam(id, payload) {
  return api(`/admin/exams/${id}`, { method: "PUT", body: payload });
}

export function deleteExam(id) {
  return api(`/admin/exams/${id}`, { method: "DELETE" });
}

export function fetchExamQuestions(examId) {
  return api(`/admin/exams/${examId}/questions`);
}

export function createQuestion(examId, payload) {
  return api(`/admin/exams/${examId}/questions`, {
    method: "POST",
    body: payload,
  });
}

export function updateQuestion(id, payload) {
  return api(`/admin/questions/${id}`, { method: "PUT", body: payload });
}

export function deleteQuestion(id) {
  return api(`/admin/questions/${id}`, { method: "DELETE" });
}
