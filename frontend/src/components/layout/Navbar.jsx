import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { roleHome } from "../../utils/roleHome";
import Button from "../ui/Button";
import { GraduationCapLogo } from "../ui/Icons";
import Container from "./Container";

const navLinks = [
  { label: "Features", href: "/#features", external: true },
  { label: "How It Works", href: "/#workflow", external: true },
  { label: "Terms & Conditions", to: "/terms", external: false },
];

const loginRoles = [
  { label: "Admin", to: "/admin/login" },
  { label: "Teacher", to: "/teacher/login" },
  { label: "Student", to: "/student/login" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const { user } = useAuth();
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setLoginMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-900 text-white">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <GraduationCapLogo className="h-8 w-8 shrink-0" />
          <span className="text-base font-bold tracking-tight text-white sm:text-lg">
            Online Examination System
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-slate-200 transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-slate-200 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Button as={Link} to={roleHome[user.role] || "/"} variant="secondary">
              Go to Dashboard
            </Button>
          ) : (
            <div className="relative" ref={menuRef}>
              <Button
                type="button"
                onClick={() => setLoginMenuOpen((prev) => !prev)}
                aria-expanded={loginMenuOpen}
              >
                Login
              </Button>
              {loginMenuOpen && (
                <div className="absolute right-0 z-30 mt-2 w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                  {loginRoles.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setLoginMenuOpen(false)}
                      className="block px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="cursor-pointer rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10 md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-white/10 bg-navy-900 md:hidden">
          <Container className="flex flex-col gap-2 py-4">
            {navLinks.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </Link>
              ),
            )}
            <div className="pt-2">
              {user ? (
                <Button
                  as={Link}
                  to={roleHome[user.role] || "/"}
                  onClick={() => setOpen(false)}
                  className="w-full"
                >
                  Go to Dashboard
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Login
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {loginRoles.map((item) => (
                      <Button
                        key={item.to}
                        as={Link}
                        to={item.to}
                        variant="secondary"
                        onClick={() => setOpen(false)}
                        className="w-full text-xs"
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
