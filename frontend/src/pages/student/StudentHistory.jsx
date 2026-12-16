import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function StudentHistory() {
  const columns = [
    { key: "exam", label: "Examination" },
    { key: "attemptedAt", label: "Attempted On" },
    { key: "duration", label: "Time Taken" },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your past examination attempts and submission logs.
        </p>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={[]}
          emptyMessage="No examination history recorded yet."
        />
      </Card>
    </div>
  );
}
