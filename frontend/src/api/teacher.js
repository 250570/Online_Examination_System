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

export function fetchTeacherSubjects(params) {
  return api(`/teacher/subjects${buildQuery(params)}`);
}

export function fetchTeacherExams(params) {
  return api(`/teacher/exams${buildQuery(params)}`);
}

export function createTeacherExam(payload) {
  return api("/teacher/exams", { method: "POST", body: payload });
}

export function updateTeacherExam(id, payload) {
  return api(`/teacher/exams/${id}`, { method: "PUT", body: payload });
}

export function deleteTeacherExam(id) {
  return api(`/teacher/exams/${id}`, { method: "DELETE" });
}

export function fetchTeacherExamQuestions(examId) {
  return api(`/teacher/exams/${examId}/questions`);
}

export function createTeacherQuestion(examId, payload) {
  return api(`/teacher/exams/${examId}/questions`, {
    method: "POST",
    body: payload,
  });
}

export function updateTeacherQuestion(id, payload) {
  return api(`/teacher/questions/${id}`, { method: "PUT", body: payload });
}

export function deleteTeacherQuestion(id) {
  return api(`/teacher/questions/${id}`, { method: "DELETE" });
}

export function fetchTeacherReports() {
  return api("/teacher/reports");
}

export function clearTeacherActivities(range) {
  return api(`/teacher/activities${buildQuery({ range })}`, {
    method: "DELETE",
  });
}

export function fetchTeacherResults() {
  return api("/teacher/results");
}

export function updateTeacherResultRemarks(id, teacherRemarks) {
  return api(`/teacher/results/${id}`, {
    method: "PUT",
    body: { teacherRemarks },
  });
}

export function deleteTeacherResult(id) {
  return api(`/teacher/results/${id}`, { method: "DELETE" });
}
