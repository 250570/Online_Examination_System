import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";

export default function StudentResults() {
  const columns = [
    { key: "exam", label: "Examination" },
    { key: "subject", label: "Subject" },
    { key: "score", label: "Score" },
    {
      key: "status",
      label: "Result",
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
    { key: "evaluatedAt", label: "Evaluated Date" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Results</h1>
        <p className="mt-1 text-sm text-slate-600">
          View your graded examination scores and pass/fail status.
        </p>
      </div>

      <Card>
        <DataTable
          columns={columns}
          rows={[]}
          emptyMessage="No exam results published yet."
        />
      </Card>
    </div>
  );
}
