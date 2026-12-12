import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginPathByRole, roleHome } from "../utils/roleHome";

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-600">
        Loading...
      </div>
    );
  }

  if (!user) {
    const loginPath =
      roles?.length === 1 ? loginPathByRole[roles[0]] || "/login" : "/login";
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] || "/login"} replace />;
  }

  return <Outlet />;
}
