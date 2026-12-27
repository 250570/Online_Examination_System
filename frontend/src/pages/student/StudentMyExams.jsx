import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../hooks/useToast";
import { Link } from "react-router-dom";
import { deleteStudentAttempt, fetchStudentAttempts } from "../../api/student";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function StudentMyExams() {
  const toast = useToast();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAttempts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchStudentAttempts({ status: "in_progress" });
      setAttempts(data.attempts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchStudentAttempts({ status: "in_progress" })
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

  async function handleDelete(attempt) {
    if (!window.confirm(`Delete saved draft for "${attempt.exam_title}"?`)) return;
    setNotice("");
    setError("");
    try {
      const res = await deleteStudentAttempt(attempt.id);
      const msg = res.message || "Draft deleted.";
      setNotice(msg);
      toast(msg);
      await loadAttempts();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    { key: "exam_title", label: "Exam Title" },
    {
      key: "subject_name",
      label: "Subject",
      render: (row) => `${row.subject_code} — ${row.subject_name}`,
    },
    {
      key: "started_at",
      label: "Started On",
      render: (row) => new Date(row.started_at).toLocaleString(),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone="draft">{row.status.replace("_", " ")}</Badge>,
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/student/exams/${row.exam_id}/take?attemptId=${row.id}`}
            className="rounded-md bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Resume
          </Link>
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
        <h1 className="text-2xl font-bold text-slate-900">My Exams</h1>
        <p className="mt-1 text-sm text-slate-600">
          Resume saved exam drafts or discard incomplete attempts.
        </p>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading drafts...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={attempts}
            emptyMessage="You have no saved exam drafts. Start an exam from Available Exams."
          />
        )}
      </Card>
    </div>
  );
}
