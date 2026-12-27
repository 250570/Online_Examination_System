import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../hooks/useToast";
import {
  deleteStudentAttempt,
  fetchStudentAttempts,
  updateStudentAttempt,
} from "../../api/student";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";

export default function StudentHistory() {
  const toast = useToast();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editing, setEditing] = useState(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchStudentAttempts({ status: "all" });
      setAttempts(data.attempts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchStudentAttempts({ status: "all" })
      .then((data) => {
        if (!active) return;
        setAttempts(data.attempts || []);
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
  }, []);

  async function handleSaveNotes(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const res = await updateStudentAttempt(editing.id, { notes });
      const msg = res.message || "Notes updated.";
      setNotice(msg);
      toast(msg);
      setEditing(null);
      await loadHistory();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(attempt) {
    if (!window.confirm(`Delete history record for "${attempt.exam_title}"?`)) return;
    setError("");
    setNotice("");
    try {
      const res = await deleteStudentAttempt(attempt.id);
      const msg = res.message || "Attempt deleted.";
      setNotice(msg);
      toast(msg);
      await loadHistory();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    { key: "exam_title", label: "Examination" },
    {
      key: "started_at",
      label: "Attempted On",
      render: (row) => new Date(row.started_at).toLocaleString(),
    },
    {
      key: "score",
      label: "Score",
      render: (row) =>
        row.status === "submitted" ? `${row.score} / ${row.total_marks}` : "—",
    },
    {
      key: "notes",
      label: "Notes",
      render: (row) => row.notes || "—",
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge tone={row.status === "submitted" ? "completed" : "draft"}>
          {row.status.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(row);
              setNotes(row.notes || "");
            }}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Edit Notes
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
      <div>
        <h1 className="text-2xl font-bold text-slate-900">History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your examination attempts, update personal notes, or remove records.
        </p>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading history...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={attempts}
            emptyMessage="No examination history recorded yet."
          />
        )}
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Attempt Notes"
        subtitle={editing?.exam_title}
      >
        <form onSubmit={handleSaveNotes} className="space-y-4">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write notes about this attempt..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-brand-500"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Notes"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
