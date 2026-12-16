import { useEffect, useState } from "react";
import { fetchTeacherReports } from "../../api/teacher";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import DataTable from "../../components/ui/DataTable";

export default function TeacherReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeacherReports()
      .then((data) => setReport(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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
            <h2 className="mb-4 text-lg font-bold text-slate-900">Recent Exam Activity</h2>
            <DataTable
              columns={activityColumns}
              rows={(report?.activities || []).filter((a) =>
                ["exam", "question", "subject"].includes(a.entity_type),
              )}
              emptyMessage="No exam or question activity recorded yet."
            />
          </section>
        </>
      )}
    </div>
  );
}
