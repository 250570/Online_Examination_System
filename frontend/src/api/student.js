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

export function fetchStudentExams(params) {
  return api(`/student/exams${buildQuery(params)}`);
}

export function fetchExamToTake(examId) {
  return api(`/student/exams/${examId}/take`);
}

export function submitExamAttempt(examId, payload) {
  return api(`/student/exams/${examId}/attempts`, {
    method: "POST",
    body: payload,
  });
}

export function fetchStudentAttempts(params) {
  return api(`/student/attempts${buildQuery(params)}`);
}

export function updateStudentAttempt(id, payload) {
  return api(`/student/attempts/${id}`, { method: "PUT", body: payload });
}

export function deleteStudentAttempt(id) {
  return api(`/student/attempts/${id}`, { method: "DELETE" });
}
