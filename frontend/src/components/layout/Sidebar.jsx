import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  ExamsIcon,
  GraduationCapLogo,
  HomeIcon,
  LogoutIcon,
  ReportsIcon,
  SettingsIcon,
  SubjectsIcon,
  UsersIcon,
} from "../ui/Icons";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { to: "/users", label: "Users", icon: UsersIcon },
  { to: "/subjects", label: "Subjects", icon: SubjectsIcon },
  { to: "/exams", label: "Exams", icon: ExamsIcon },
  { to: "/reports", label: "Reports", icon: ReportsIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    onClose?.();
    navigate("/admin/login", { replace: true });
  }

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col bg-navy-900 text-white">
      <div className="flex h-14 items-center justify-between border-b border-white/15 px-5">
        <div className="flex items-center gap-3">
          <GraduationCapLogo className="h-8 w-8 shrink-0" />
          <span className="text-lg font-semibold tracking-tight text-white">
            Admin Panel
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="cursor-pointer rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 py-4" aria-label="Admin Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-5 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-500 text-white shadow-xs"
                    : "text-slate-100 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 py-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3.5 px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogoutIcon className="h-5 w-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
