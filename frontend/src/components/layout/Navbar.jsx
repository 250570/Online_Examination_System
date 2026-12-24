import { useState } from "react";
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

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-900 text-white">
      <Container className="relative flex h-16 items-center justify-between">
        <Link
          to="/"
          aria-label="Online Examination System"
          className="flex items-center"
        >
          <GraduationCapLogo className="h-9 w-9 shrink-0" />
        </Link>

        <nav className="hidden items-center gap-6 md:absolute md:left-1/2 md:flex md:-translate-x-1/2">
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
            <Button as={Link} to="/login">
              Login
            </Button>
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
              <Button
                as={Link}
                to={user ? roleHome[user.role] || "/" : "/login"}
                onClick={() => setOpen(false)}
                className="w-full"
              >
                {user ? "Go to Dashboard" : "Login"}
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
