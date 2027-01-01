import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../hooks/useToast";
import {
  deleteTeacherResult,
  fetchTeacherResults,
  updateTeacherResultRemarks,
} from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";

export default function TeacherResults() {
  const toast = useToast();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editing, setEditing] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTeacherResults();
      setResults(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTeacherResults()
      .then((data) => {
        if (!active) return;
        setResults(data.results || []);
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

  async function handleSaveRemarks(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const res = await updateTeacherResultRemarks(editing.id, remarks);
      const msg = res.message || "Remarks updated.";
      setNotice(msg);
      toast(msg);
      setEditing(null);
      await loadResults();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete submission by ${row.student_name}?`)) return;
    setError("");
    setNotice("");
    try {
      const res = await deleteTeacherResult(row.id);
      const msg = res.message || "Submission deleted.";
      setNotice(msg);
      toast(msg);
      await loadResults();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  const columns = [
    {
      key: "student_name",
      label: "Student",
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            user={{ name: row.student_name, avatar_path: row.student_avatar }}
            size="sm"
          />
          <div>
            <p className="font-semibold text-slate-900">{row.student_name}</p>
            <p className="text-xs text-slate-500">{row.student_email}</p>
          </div>
        </div>
      ),
    },
    { key: "exam_title", label: "Examination" },
    {
      key: "score",
      label: "Score",
      render: (row) => `${row.score} / ${row.total_marks}`,
    },
    {
      key: "passed",
      label: "Status",
      render: (row) =>
        row.status === "submitted" ? (
          <Badge tone={row.passed ? "published" : "inactive"}>
            {row.passed ? "Passed" : "Failed"}
          </Badge>
        ) : (
          <Badge tone="draft">In Progress</Badge>
        ),
    },
    {
      key: "teacher_remarks",
      label: "Remarks",
      render: (row) => row.teacher_remarks || "—",
    },
    {
      key: "proctoring",
      label: "Proctoring",
      render: (row) => {
        const tabs = row.tab_switches ?? 0;
        const cams = row.camera_warnings ?? 0;
        if (tabs === 0 && cams === 0) {
          return <Badge tone="published">Clean</Badge>;
        }
        return (
          <Badge tone="draft">
            Tabs: {tabs} · Cam: {cams}
          </Badge>
        );
      },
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
              setRemarks(row.teacher_remarks || "");
            }}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Remarks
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
        <h1 className="text-2xl font-bold text-slate-900">Results</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review student submissions, add remarks, or remove invalid attempts.
        </p>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading submissions...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={results}
            emptyMessage="No student submissions recorded yet."
          />
        )}
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Teacher Remarks"
        subtitle={editing ? `${editing.student_name} — ${editing.exam_title}` : ""}
      >
        <form onSubmit={handleSaveRemarks} className="space-y-4">
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Add feedback or remarks for this student..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-brand-500"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Remarks"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
