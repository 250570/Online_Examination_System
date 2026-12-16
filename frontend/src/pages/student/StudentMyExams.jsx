import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function StudentMyExams() {
  const columns = [
    { key: "title", label: "Exam Title" },
    { key: "subject", label: "Subject" },
    { key: "scheduledAt", label: "Scheduled Date" },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Exams</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track your enrolled and upcoming examinations.
        </p>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={[]}
          emptyMessage="You have no active or scheduled exams yet."
        />
      </Card>
    </div>
  );
}
