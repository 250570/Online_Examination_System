import { useCallback, useEffect, useState } from "react";
import { clearTeacherActivities, fetchTeacherReports } from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import ClearActivityModal from "../../components/ui/ClearActivityModal";
import DataTable from "../../components/ui/DataTable";
import { useToast } from "../../hooks/useToast";

export default function TeacherReports() {
  const toast = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clearOpen, setClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const data = await fetchTeacherReports();
      setReport(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTeacherReports()
      .then((data) => {
        if (!active) return;
        setReport(data);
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

  async function handleClearHistory(range) {
    setClearing(true);
    try {
      const res = await clearTeacherActivities(range);
      toast(res.message || "Exam activity history cleared.");
      setClearOpen(false);
      await loadReports();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setClearing(false);
    }
  }

  const examActivities = (report?.activities || []).filter((a) =>
    ["exam", "question", "subject"].includes(a.entity_type),
  );

  const subjectColumns = [
    { key: "code", label: "Code" },
    { key: "name", label: "Subject" },
    { key: "exam_count", label: "Exams" },
    { key: "question_count", label: "Questions" },
  ];

  const activityColumns = [
    { key: "action", label: "Action" },
    { key: "user_name", label: "Target" },
    {
      key: "entity_type",
      label: "Category",
      render: (row) => <Badge tone="teacher">{row.entity_type}</Badge>,
    },
    {
      key: "created_at",
      label: "Time",
      render: (row) => new Date(row.created_at).toLocaleString(),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-600">
          Subject question coverage and examination activity logs.
        </p>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading reports...</p>
      ) : (
        <>
          <section className="rounded-md border border-slate-400/80 bg-white p-5">
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Subject &amp; Question Coverage
            </h2>
            <DataTable
              columns={subjectColumns}
              rows={report?.subjectBreakdown || []}
              emptyMessage="No subjects available yet."
            />
          </section>

          <section className="rounded-md border border-slate-400/80 bg-white p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Exam Activity</h2>
              {examActivities.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setClearOpen(true)}
                  className="min-h-8 rounded-lg px-3 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  Clear History
                </Button>
              )}
            </div>
            <DataTable
              columns={activityColumns}
              rows={examActivities}
              emptyMessage="No exam or question activity recorded yet."
            />
          </section>
        </>
      )}

      <ClearActivityModal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={handleClearHistory}
        busy={clearing}
        title="Clear Exam Activity History"
      />
    </div>
  );
}
