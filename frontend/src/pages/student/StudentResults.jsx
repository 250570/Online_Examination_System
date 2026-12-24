import { useEffect, useState } from "react";
import { fetchStudentAttempts } from "../../api/student";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function StudentResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStudentAttempts({ status: "submitted" })
      .then((data) => {
        if (!active) return;
        setResults(data.attempts || []);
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

  const columns = [
    { key: "exam_title", label: "Examination" },
    {
      key: "subject_name",
      label: "Subject",
      render: (row) => `${row.subject_code} — ${row.subject_name}`,
    },
    {
      key: "score",
      label: "Score",
      render: (row) => `${row.score} / ${row.total_marks}`,
    },
    {
      key: "passed",
      label: "Result",
      render: (row) => (
        <Badge tone={row.passed ? "published" : "inactive"}>
          {row.passed ? "Passed" : "Failed"}
        </Badge>
      ),
    },
    {
      key: "teacher_remarks",
      label: "Teacher Remarks",
      render: (row) => row.teacher_remarks || "—",
    },
    {
      key: "submitted_at",
      label: "Submitted At",
      render: (row) =>
        row.submitted_at ? new Date(row.submitted_at).toLocaleString() : "—",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Results</h1>
        <p className="mt-1 text-sm text-slate-600">
          View your graded examination scores and teacher feedback.
        </p>
      </div>

      <Alert>{error}</Alert>

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading results...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={results}
            emptyMessage="No submitted exam results yet."
          />
        )}
      </Card>
    </div>
  );
}
