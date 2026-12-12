import Card from "../components/ui/Card";

export default function ComingSoon({ title = "Coming soon" }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      <Card>
        <p className="text-sm font-medium text-slate-700">Coming soon</p>
        <p className="mt-1 text-sm text-slate-500">
          This module is scheduled for an upcoming sprint.
        </p>
      </Card>
    </div>
  );
}
