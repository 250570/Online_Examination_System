import { useAuth } from "../../hooks/useAuth";
import Badge from "../ui/Badge";
import Card from "../ui/Card";

function formatCreatedDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function AccountDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Welcome, {user?.name || "User"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Name
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.name || "—"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Role
          </p>
          <div className="mt-2">
            <Badge tone={user?.role}>{user?.role || "—"}</Badge>
          </div>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Username
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {user?.username || "—"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Email
          </p>
          <p className="mt-2 truncate text-lg font-semibold text-slate-900">
            {user?.email || "—"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Account created date
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {formatCreatedDate(user?.created_at)}
          </p>
        </Card>
      </div>
    </div>
  );
}
