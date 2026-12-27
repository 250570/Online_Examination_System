import { useCallback, useEffect, useState } from "react";
import {
  createTeacherExam,
  deleteTeacherExam,
  fetchTeacherExams,
  fetchTeacherSubjects,
  updateTeacherExam,
} from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import DataTable from "../../components/ui/DataTable";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../hooks/useToast";
import { uploadUrl } from "../../utils/urls";
import { validateExamForm } from "../../utils/Validators";

const EMPTY_EXAM = {
  title: "",
  subjectId: "",
  durationMinutes: "60",
  totalMarks: "100",
  passingMarks: "40",
  scheduledAt: "",
  status: "draft",
};

export default function TeacherExams() {
  const toast = useToast();
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [form, setForm] = useState(EMPTY_EXAM);
  const [documentFile, setDocumentFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [examData, subjectData] = await Promise.all([
        fetchTeacherExams({ status: statusFilter, search: debouncedSearch }),
        fetchTeacherSubjects(),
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
    Promise.all([
      fetchTeacherExams({ status: statusFilter, search: debouncedSearch }),
      fetchTeacherSubjects(),
    ])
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

  function openCreate() {
    setEditingExam(null);
    setDocumentFile(null);
    setForm({
      ...EMPTY_EXAM,
      subjectId: subjects[0]?.id ? String(subjects[0].id) : "",
    });
    setFormErrors({});
    setServerError("");
    setModalOpen(true);
  }

  function openEdit(exam) {
    setEditingExam(exam);
    setDocumentFile(null);
    setForm({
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
    setFormErrors({});
    setServerError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateExamForm(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("title", form.title.trim());
      payload.append("subjectId", String(Number(form.subjectId)));
      payload.append("durationMinutes", String(Number(form.durationMinutes)));
      payload.append("totalMarks", String(Number(form.totalMarks)));
      payload.append("passingMarks", String(Number(form.passingMarks)));
      if (form.scheduledAt) {
        payload.append("scheduledAt", form.scheduledAt);
      }
      payload.append("status", form.status);
      if (documentFile) {
        payload.append("document", documentFile);
      }
      if (editingExam) {
        const res = await updateTeacherExam(editingExam.id, payload);
        const msg = res.message || "Exam updated successfully.";
        setNotice(msg);
        toast(msg);
      } else {
        const res = await createTeacherExam(payload);
        const msg = res.message || "Exam created successfully.";
        setNotice(msg);
        toast(msg);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setServerError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(exam) {
    if (!window.confirm(`Delete exam "${exam.title}"?`)) return;
    setError("");
    setNotice("");
    try {
      const res = await deleteTeacherExam(exam.id);
      const msg = res.message || "Exam deleted.";
      setNotice(msg);
      toast(msg);
      await loadData();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    { key: "title", label: "Exam Title" },
    {
      key: "subject_name",
      label: "Subject",
      render: (row) => `${row.subject_code} — ${row.subject_name}`,
    },
    {
      key: "duration_minutes",
      label: "Duration",
      render: (row) => `${row.duration_minutes} mins`,
    },
    {
      key: "total_marks",
      label: "Marks",
      render: (row) => `${row.total_marks} (Pass: ${row.passing_marks})`,
    },
    { key: "question_count", label: "Questions" },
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
            onClick={() => openEdit(row)}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row)}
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
          <h1 className="text-2xl font-bold text-slate-900">Exams</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, schedule, and manage examinations.
          </p>
        </div>
        <Button onClick={openCreate} disabled={subjects.length === 0}>
          + Create Exam
        </Button>
      </div>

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
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === status
                    ? "bg-brand-500 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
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
            placeholder="Search exams..."
            aria-label="Search exams"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-brand-500 md:max-w-xs"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading exams...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={exams}
            emptyMessage="No exams match the current filter."
          />
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExam ? "Edit Exam" : "Create Exam"}
        subtitle="Configure subject, duration, marks, and status."
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Alert>{serverError}</Alert>
          <Input
            id="teacher-exam-title"
            label="Exam Title"
            placeholder="e.g. Midterm Assessment"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            error={formErrors.title}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-exam-subject" className="text-sm font-semibold text-slate-900">
                Subject
              </label>
              <select
                id="teacher-exam-subject"
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.code} — {subject.name}
                  </option>
                ))}
              </select>
              {formErrors.subjectId && (
                <p className="text-xs text-red-600">{formErrors.subjectId}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-exam-status" className="text-sm font-semibold text-slate-900">
                Status
              </label>
              <select
                id="teacher-exam-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              id="teacher-exam-duration"
              type="number"
              label="Duration (mins)"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              error={formErrors.durationMinutes}
            />
            <Input
              id="teacher-exam-total"
              type="number"
              label="Total Marks"
              value={form.totalMarks}
              onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
              error={formErrors.totalMarks}
            />
            <Input
              id="teacher-exam-passing"
              type="number"
              label="Passing Marks"
              value={form.passingMarks}
              onChange={(e) => setForm({ ...form, passingMarks: e.target.value })}
              error={formErrors.passingMarks}
            />
          </div>

          <Input
            id="teacher-exam-scheduled"
            type="datetime-local"
            label="Scheduled Date & Time (Optional)"
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="teacher-exam-pdf" className="text-sm font-semibold text-slate-900">
              Instructions / Syllabus PDF (Optional)
            </label>
            <input
              id="teacher-exam-pdf"
              type="file"
              accept="application/pdf"
              onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
              className="block w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
            />
            <p className="text-xs text-slate-500">PDF up to 5 MB.</p>
          </div>

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingExam ? "Save Changes" : "Create Exam"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
