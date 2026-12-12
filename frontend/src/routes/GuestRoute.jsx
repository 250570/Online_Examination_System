import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { roleHome } from "../utils/roleHome";

export default function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-600">
        Checking session...
      </div>
    );
  }

  if (user) {
    return <Navigate to={roleHome[user.role] || "/"} replace />;
  }

  return <Outlet />;
}
