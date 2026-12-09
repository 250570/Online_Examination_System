import { useEffect, useState } from "react";
import { fetchReports } from "../api/admin";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import DataTable from "../components/ui/DataTable";

export default function Reports() {
  const [report, setReport] = useState(null);
  const [entityFilter, setEntityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports()
      .then((data) => setReport(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredActivities = (report?.activities || []).filter((item) =>
    entityFilter === "all" ? true : item.entity_type === entityFilter,
  );

  const subjectColumns = [
    { key: "code", label: "Code" },
    { key: "name", label: "Subject" },
    { key: "teacher_name", label: "Teacher" },
    { key: "exam_count", label: "Exams" },
    { key: "question_count", label: "Questions" },
  ];

  const activityColumns = [
    { key: "action", label: "Action" },
    { key: "user_name", label: "User / Target" },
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
        <h1 className="text-2xl font-bold text-slate-900">Reports &amp; Activity Logs</h1>
        <p className="mt-1 text-sm text-slate-600">
          System-wide examination summary and full audit trail.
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
              <h2 className="text-lg font-bold text-slate-900">System Activity Log</h2>
              <div className="flex flex-wrap gap-2">
                {["all", "user", "subject", "exam", "question", "settings"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEntityFilter(type)}
                    className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                      entityFilter === type
                        ? "bg-brand-500 text-white"
                        : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <DataTable
              columns={activityColumns}
              rows={filteredActivities}
              emptyMessage="No recorded activities for this category."
            />
          </section>
        </>
      )}
    </div>
  );
}
