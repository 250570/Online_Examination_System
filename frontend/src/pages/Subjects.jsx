import { useCallback, useEffect, useState } from "react";
import {
  createSubject,
  deleteSubject,
  fetchSubjects,
  fetchUsers,
  updateSubject,
} from "../api/admin";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import DataTable from "../components/ui/DataTable";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../hooks/useToast";
import { validateSubjectForm } from "../utils/Validators";

const EMPTY_FORM = { name: "", code: "", description: "", teacherId: "" };

export default function Subjects() {
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [subjectData, teacherData] = await Promise.all([
        fetchSubjects({ search: debouncedSearch }),
        fetchUsers({ role: "teacher" }),
      ]);
      setSubjects(subjectData.subjects || []);
      setTeachers(teacherData.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchSubjects({ search: debouncedSearch }), fetchUsers({ role: "teacher" })])
      .then(([subjectData, teacherData]) => {
        if (!active) return;
        setSubjects(subjectData.subjects || []);
        setTeachers(teacherData.users || []);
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
  }, [debouncedSearch]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(subject) {
    setEditing(subject);
    setForm({
      name: subject.name || "",
      code: subject.code || "",
      description: subject.description || "",
      teacherId: subject.teacher_id ? String(subject.teacher_id) : "",
    });
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const nextErrors = validateSubjectForm(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        teacherId: form.teacherId ? Number(form.teacherId) : null,
      };
      if (editing) {
        const res = await updateSubject(editing.id, payload);
        const msg = res.message || "Subject updated.";
        setNotice(msg);
        toast(msg);
      } else {
        const res = await createSubject(payload);
        const msg = res.message || "Subject added.";
        setNotice(msg);
        toast(msg);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(subject) {
    if (!window.confirm(`Delete subject "${subject.name}" and its linked exams?`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      const res = await deleteSubject(subject.id);
      const msg = res.message || "Subject deleted.";
      setNotice(msg);
      toast(msg);
      await loadData();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    {
      key: "code",
      label: "Code",
      render: (row) => <span className="font-semibold text-navy-900">{row.code}</span>,
    },
    { key: "name", label: "Subject Name" },
    {
      key: "teacher_name",
      label: "Assigned Teacher",
      render: (row) => row.teacher_name || <span className="text-slate-400">Unassigned</span>,
    },
    {
      key: "exam_count",
      label: "Exams",
      render: (row) => row.exam_count ?? 0,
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
          <h1 className="text-2xl font-bold text-slate-900">Subjects</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage academic subjects and assign responsible Teachers.
          </p>
        </div>
        <Button onClick={openCreate}>+ Add Subject</Button>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <div className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex justify-end">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject name, code, or teacher..."
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:w-72"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading subjects...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={subjects}
            emptyMessage="No subjects added yet. Click '+ Add Subject' to create one."
          />
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Subject" : "Add Subject"}
        subtitle="Configure subject details and teacher assignment."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Alert>{formError}</Alert>
          <Input
            id="subject-name"
            label="Subject Name"
            placeholder="e.g. Web Development"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={formErrors.name}
          />
          <Input
            id="subject-code"
            label="Subject Code"
            placeholder="e.g. CS-301"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            error={formErrors.code}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="subject-teacher" className="text-sm font-semibold text-slate-900">
              Assigned Teacher (optional)
            </label>
            <select
              id="subject-teacher"
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              <option value="">Unassigned</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name} ({teacher.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="subject-desc" className="text-sm font-semibold text-slate-900">
              Description
            </label>
            <textarea
              id="subject-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief overview of syllabus or objectives..."
              className="rounded-xl border border-slate-400 bg-white p-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Add Subject"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
