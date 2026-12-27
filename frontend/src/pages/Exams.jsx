import { useCallback, useEffect, useState } from "react";
import {
  createExam,
  createQuestion,
  deleteExam,
  deleteQuestion,
  fetchExamQuestions,
  fetchExams,
  fetchSubjects,
  updateExam,
} from "../api/admin";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import DataTable from "../components/ui/DataTable";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../hooks/useToast";
import { uploadUrl } from "../utils/urls";
import { validateExamForm, validateQuestionForm } from "../utils/Validators";

const EMPTY_EXAM = {
  title: "",
  subjectId: "",
  durationMinutes: "60",
  totalMarks: "100",
  passingMarks: "40",
  scheduledAt: "",
  status: "draft",
};

const EMPTY_QUESTION = {
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
  marks: "1",
};

export default function Exams() {
  const toast = useToast();
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [examForm, setExamForm] = useState(EMPTY_EXAM);
  const [documentFile, setDocumentFile] = useState(null);
  const [examErrors, setExamErrors] = useState({});
  const [examServerError, setExamServerError] = useState("");
  const [savingExam, setSavingExam] = useState(false);

  const [questionExam, setQuestionExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION);
  const [questionErrors, setQuestionErrors] = useState({});
  const [questionServerError, setQuestionServerError] = useState("");
  const [savingQuestion, setSavingQuestion] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [examData, subjectData] = await Promise.all([
        fetchExams({ status: statusFilter, search: debouncedSearch }),
        fetchSubjects(),
      ]);
      setExams(examData.exams || []);
      setSubjects(subjectData.subjects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchExams({ status: statusFilter, search: debouncedSearch }), fetchSubjects()])
      .then(([examData, subjectData]) => {
        if (!active) return;
        setExams(examData.exams || []);
        setSubjects(subjectData.subjects || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, debouncedSearch]);

  function openCreateExam() {
    setEditingExam(null);
    setDocumentFile(null);
    setExamForm({
      ...EMPTY_EXAM,
      subjectId: subjects[0]?.id ? String(subjects[0].id) : "",
    });
    setExamErrors({});
    setExamServerError("");
    setExamModalOpen(true);
  }

  function openEditExam(exam) {
    setEditingExam(exam);
    setDocumentFile(null);
    setExamForm({
      title: exam.title || "",
      subjectId: String(exam.subject_id || ""),
      durationMinutes: String(exam.duration_minutes || 60),
      totalMarks: String(exam.total_marks || 100),
      passingMarks: String(exam.passing_marks ?? 40),
      scheduledAt: exam.scheduled_at
        ? new Date(exam.scheduled_at).toISOString().slice(0, 16)
        : "",
      status: exam.status || "draft",
    });
    setExamErrors({});
    setExamServerError("");
    setExamModalOpen(true);
  }

  async function handleSaveExam(e) {
    e.preventDefault();
    setExamServerError("");
    const nextErrors = validateExamForm(examForm);
    setExamErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingExam(true);
    try {
      const payload = new FormData();
      payload.append("title", examForm.title.trim());
      payload.append("subjectId", String(Number(examForm.subjectId)));
      payload.append("durationMinutes", String(Number(examForm.durationMinutes)));
      payload.append("totalMarks", String(Number(examForm.totalMarks)));
      payload.append("passingMarks", String(Number(examForm.passingMarks)));
      if (examForm.scheduledAt) {
        payload.append("scheduledAt", examForm.scheduledAt);
      }
      payload.append("status", examForm.status);
      if (documentFile) {
        payload.append("document", documentFile);
      }
      if (editingExam) {
        const res = await updateExam(editingExam.id, payload);
        const msg = res.message || "Exam updated.";
        setNotice(msg);
        toast(msg);
      } else {
        const res = await createExam(payload);
        const msg = res.message || "Exam created.";
        setNotice(msg);
        toast(msg);
      }
      setExamModalOpen(false);
      await loadData();
    } catch (err) {
      setExamServerError(err.message);
      toast(err.message, "error");
    } finally {
      setSavingExam(false);
    }
  }

  async function handleDeleteExam(exam) {
    if (!window.confirm(`Delete exam "${exam.title}" and all its questions?`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      const res = await deleteExam(exam.id);
      const msg = res.message || "Exam deleted.";
      setNotice(msg);
      toast(msg);
      await loadData();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  async function openQuestionsModal(exam) {
    setQuestionExam(exam);
    setQuestionForm(EMPTY_QUESTION);
    setQuestionErrors({});
    setQuestionServerError("");
    setQuestionsLoading(true);
    try {
      const res = await fetchExamQuestions(exam.id);
      setQuestions(res.questions || []);
    } catch (err) {
      setQuestionServerError(err.message);
    } finally {
      setQuestionsLoading(false);
    }
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    setQuestionServerError("");
    const nextErrors = validateQuestionForm(questionForm);
    setQuestionErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingQuestion(true);
    try {
      await createQuestion(questionExam.id, {
        ...questionForm,
        marks: Number(questionForm.marks),
      });
      toast("Question added.");
      setQuestionForm(EMPTY_QUESTION);
      const refreshed = await fetchExamQuestions(questionExam.id);
      setQuestions(refreshed.questions || []);
      await loadData();
    } catch (err) {
      setQuestionServerError(err.message);
      toast(err.message, "error");
    } finally {
      setSavingQuestion(false);
    }
  }

  async function handleDeleteQuestion(qId) {
    try {
      await deleteQuestion(qId);
      toast("Question deleted.");
      const refreshed = await fetchExamQuestions(questionExam.id);
      setQuestions(refreshed.questions || []);
      await loadData();
    } catch (err) {
      setQuestionServerError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    {
      key: "title",
      label: "Exam Title",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.subject_code} · {row.subject_name}
          </p>
        </div>
      ),
    },
    {
      key: "duration_minutes",
      label: "Duration",
      render: (row) => `${row.duration_minutes} mins`,
    },
    {
      key: "marks",
      label: "Marks (Pass / Total)",
      render: (row) => `${row.passing_marks} / ${row.total_marks}`,
    },
    {
      key: "question_count",
      label: "Questions",
      render: (row) => row.question_count ?? 0,
    },
    {
      key: "document_path",
      label: "PDF",
      render: (row) =>
        row.document_path ? (
          <a
            href={uploadUrl(row.document_path)}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            View PDF
          </a>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openQuestionsModal(row)}
            className="cursor-pointer rounded-md border border-brand-500 px-2.5 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-50"
          >
            Questions
          </button>
          <button
            type="button"
            onClick={() => openEditExam(row)}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => handleDeleteExam(row)}
            className="cursor-pointer rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exams &amp; Questions</h1>
          <p className="mt-1 text-sm text-slate-600">
            Schedule examinations and build question banks per subject.
          </p>
        </div>
        <Button onClick={openCreateExam} disabled={subjects.length === 0}>
          + Create Exam
        </Button>
      </div>

      {subjects.length === 0 && !loading && (
        <Alert type="info">
          Add at least one Subject on the Subjects page before creating an Exam.
        </Alert>
      )}
      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <div className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {["all", "draft", "published", "completed"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold capitalize transition-colors ${
                  statusFilter === status
                    ? "bg-brand-500 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exam or subject..."
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 md:w-72"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading exams...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={exams}
            emptyMessage="No exams found."
          />
        )}
      </div>

      {/* Create / Edit Exam Modal */}
      <Modal
        open={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        title={editingExam ? "Edit Exam" : "Create Exam"}
        subtitle="Configure exam schedule, marks, and status."
      >
        <form onSubmit={handleSaveExam} className="flex flex-col gap-4">
          <Alert>{examServerError}</Alert>
          <Input
            id="exam-title"
            label="Exam Title"
            placeholder="e.g. Java Basics Midterm"
            value={examForm.title}
            onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
            error={examErrors.title}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="exam-subject" className="text-sm font-semibold text-slate-900">
              Subject
            </label>
            <select
              id="exam-subject"
              value={examForm.subjectId}
              onChange={(e) => setExamForm({ ...examForm, subjectId: e.target.value })}
              className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              <option value="">Select subject</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.code} — {subj.name}
                </option>
              ))}
            </select>
            {examErrors.subjectId && (
              <p className="text-xs text-red-600">{examErrors.subjectId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              id="exam-duration"
              type="number"
              label="Duration (mins)"
              value={examForm.durationMinutes}
              onChange={(e) => setExamForm({ ...examForm, durationMinutes: e.target.value })}
              error={examErrors.durationMinutes}
            />
            <Input
              id="exam-total"
              type="number"
              label="Total Marks"
              value={examForm.totalMarks}
              onChange={(e) => setExamForm({ ...examForm, totalMarks: e.target.value })}
              error={examErrors.totalMarks}
            />
            <Input
              id="exam-passing"
              type="number"
              label="Passing Marks"
              value={examForm.passingMarks}
              onChange={(e) => setExamForm({ ...examForm, passingMarks: e.target.value })}
              error={examErrors.passingMarks}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="exam-schedule"
              type="datetime-local"
              label="Scheduled Date & Time"
              value={examForm.scheduledAt}
              onChange={(e) => setExamForm({ ...examForm, scheduledAt: e.target.value })}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="exam-status" className="text-sm font-semibold text-slate-900">
                Status
              </label>
              <select
                id="exam-status"
                value={examForm.status}
                onChange={(e) => setExamForm({ ...examForm, status: e.target.value })}
                className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-exam-pdf" className="text-sm font-semibold text-slate-900">
              Instructions / Syllabus PDF (Optional)
            </label>
            <input
              id="admin-exam-pdf"
              type="file"
              accept="application/pdf"
              onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
              className="block w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
            />
            <p className="text-xs text-slate-500">PDF up to 5 MB.</p>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setExamModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingExam}>
              {savingExam ? "Saving..." : editingExam ? "Save Exam" : "Create Exam"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Exam Question Bank Modal */}
      <Modal
        open={Boolean(questionExam)}
        onClose={() => setQuestionExam(null)}
        title={questionExam ? `Questions — ${questionExam.title}` : "Questions"}
        subtitle="Add or remove multiple-choice questions for this exam."
        maxWidth="max-w-3xl"
      >
        <div className="space-y-6">
          <Alert>{questionServerError}</Alert>

          <form
            onSubmit={handleAddQuestion}
            className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Add New Question</h3>
            <div className="flex flex-col gap-1">
              <textarea
                rows={2}
                placeholder="Enter question text..."
                value={questionForm.questionText}
                onChange={(e) =>
                  setQuestionForm({ ...questionForm, questionText: e.target.value })
                }
                className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm outline-none focus:border-brand-500"
              />
              {questionErrors.questionText && (
                <p className="text-xs text-red-600">{questionErrors.questionText}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                id="opt-a"
                label="Option A"
                value={questionForm.optionA}
                onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
                error={questionErrors.optionA}
              />
              <Input
                id="opt-b"
                label="Option B"
                value={questionForm.optionB}
                onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
                error={questionErrors.optionB}
              />
              <Input
                id="opt-c"
                label="Option C"
                value={questionForm.optionC}
                onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
                error={questionErrors.optionC}
              />
              <Input
                id="opt-d"
                label="Option D"
                value={questionForm.optionD}
                onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
                error={questionErrors.optionD}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-900">
                  Correct Answer
                </label>
                <select
                  value={questionForm.correctOption}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, correctOption: e.target.value })
                  }
                  className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm"
                >
                  <option value="A">Option A</option>
                  <option value="B">Option B</option>
                  <option value="C">Option C</option>
                  <option value="D">Option D</option>
                </select>
              </div>
              <Input
                id="q-marks"
                type="number"
                label="Marks"
                value={questionForm.marks}
                onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
                error={questionErrors.marks}
              />
              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={savingQuestion}>
                  {savingQuestion ? "Adding..." : "+ Add Question"}
                </Button>
              </div>
            </div>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Saved Questions ({questions.length})
            </h3>
            {questionsLoading ? (
              <p className="text-sm text-slate-500">Loading questions...</p>
            ) : questions.length === 0 ? (
              <p className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                No questions added to this exam yet.
              </p>
            ) : (
              questions.map((q, index) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-300 bg-white p-4 text-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-slate-900">
                      {index + 1}. {q.question_text}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({q.marks} {q.marks === 1 ? "mark" : "marks"})
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-slate-700 sm:grid-cols-2">
                    <p className={q.correct_option === "A" ? "font-bold text-emerald-700" : ""}>
                      A: {q.option_a}
                    </p>
                    <p className={q.correct_option === "B" ? "font-bold text-emerald-700" : ""}>
                      B: {q.option_b}
                    </p>
                    <p className={q.correct_option === "C" ? "font-bold text-emerald-700" : ""}>
                      C: {q.option_c}
                    </p>
                    <p className={q.correct_option === "D" ? "font-bold text-emerald-700" : ""}>
                      D: {q.option_d}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
