import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function TeacherResults() {
  const columns = [
    { key: "student", label: "Student" },
    { key: "exam", label: "Examination" },
    { key: "score", label: "Score" },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
    { key: "submittedAt", label: "Submitted At" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Results</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review student scores and pass/fail summaries once exam submissions begin.
        </p>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={[]}
          emptyMessage="No student submissions recorded yet. Exam taking and grading will populate this table."
        />
      </Card>
    </div>
  );
}
