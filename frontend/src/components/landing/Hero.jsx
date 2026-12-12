import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { roleHome } from "../../utils/roleHome";
import Button from "../ui/Button";
import { GraduationCapLogo } from "../ui/Icons";
import Container from "../layout/Container";

const loginRoles = [
  { label: "Admin", to: "/admin/login" },
  { label: "Teacher", to: "/teacher/login" },
  { label: "Student", to: "/student/login" },
];

export default function Hero() {
  const { user } = useAuth();
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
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
    <section className="bg-navy-900 text-white">
      <Container className="flex flex-col items-center py-16 text-center sm:py-24">
        <GraduationCapLogo className="h-16 w-16 sm:h-20 sm:w-20" />
        <p className="mt-4 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-100">
          Admin-First Assessment Platform
        </p>
        <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          Online Examination System
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
          Manage Exams . Track Performance . Build Better Future
        </p>

        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {user ? (
            <Button
              as={Link}
              to={roleHome[user.role] || "/"}
              className="h-12 min-w-44 rounded-xl text-base"
            >
              Go to Dashboard
            </Button>
          ) : (
            <div className="relative" ref={menuRef}>
              <Button
                type="button"
                onClick={() => setLoginMenuOpen((prev) => !prev)}
                aria-expanded={loginMenuOpen}
                className="h-12 w-full min-w-44 rounded-xl text-base sm:w-auto"
              >
                Login
              </Button>
              {loginMenuOpen && (
                <div className="absolute left-0 right-0 z-20 mt-2 rounded-xl border border-slate-200 bg-white py-1.5 text-left shadow-lg sm:w-48">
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
          <Button
            as="a"
            href="#features"
            variant="darkOutline"
            className="h-12 min-w-44 rounded-xl text-base"
          >
            Explore Features
          </Button>
        </div>
      </Container>
    </section>
  );
}
