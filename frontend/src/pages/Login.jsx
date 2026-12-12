import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getSetupStatus } from "../api/auth";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { GraduationCapLogo } from "../components/ui/Icons";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { roleHome } from "../utils/roleHome";
import { validateLogin } from "../utils/Validators";

const ROLE_CONFIG = {
  admin: {
    heading: "Admin Login",
    contactLinkText: "Contact system administrator.",
    modalTitle: "System Administrator Access",
  },
  teacher: {
    heading: "Teacher Login",
    contactLinkText: "Contact admin.",
    modalTitle: "Teacher Account Access",
  },
  student: {
    heading: "Student Login",
    contactLinkText: "Contact admin.",
    modalTitle: "Student Account Access",
  },
};

export default function Login({ role = "student" }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.student;

  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);

  const successMessage = location.state?.successMessage || "";

  useEffect(() => {
    if (role !== "admin") return;

    let active = true;
    getSetupStatus()
      .then((data) => {
        if (active) setSetupRequired(Boolean(data?.setupRequired));
      })
      .catch(() => {
        if (active) setSetupRequired(false);
      });

    return () => {
      active = false;
    };
  }, [role]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login(
        {
          identifier: form.username.trim(),
          password: form.password,
        },
        role,
      );
      navigate(roleHome[user.role] || "/", { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[44%_56%]">
      {/* Left Brand Panel */}
      <section className="flex flex-col items-center justify-center bg-navy-900 px-8 py-12 text-center text-white lg:min-h-screen lg:px-12">
        <Link to="/" className="flex flex-col items-center transition-opacity hover:opacity-90">
          <GraduationCapLogo className="h-16 w-16 sm:h-20 sm:w-20" />
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Online Examination
            <br />
            System
          </h1>
        </Link>
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-200 sm:text-base">
          Manage Exams . Track Performance . Build Better Future
        </p>
      </section>

      {/* Right Login Form Panel */}
      <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-[430px]">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {config.heading}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Welcome back! Please login to your account.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <Alert type="success">{successMessage}</Alert>
            <Alert>{serverError}</Alert>

            <Input
              id="username"
              name="username"
              type="text"
              label="Username or email"
              placeholder="Enter your username or email"
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
              error={errors.username}
              className="h-12 border-slate-700"
            />

            <PasswordInput
              id="password"
              name="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              className="h-12 border-slate-700"
            />

            <Button
              type="submit"
              disabled={submitting}
              className="mt-2 h-12 w-full rounded-xl text-base"
            >
              {submitting ? "Logging in..." : "Login"}
            </Button>
          </form>

          {role === "admin" && setupRequired && (
            <p className="mt-4 text-center text-sm text-slate-600">
              First-time setup?{" "}
              <Link
                to="/admin/register"
                className="font-medium text-brand-500 hover:underline"
              >
                Create admin account
              </Link>
            </p>
          )}

          <p className="mt-6 text-center text-xs text-slate-600 sm:text-sm">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="cursor-pointer font-medium text-brand-500 hover:underline"
            >
              {config.contactLinkText}
            </button>
          </p>

          <p className="mt-3 text-center text-xs text-slate-500">
            By logging in, you agree to our{" "}
            <Link to="/terms" className="font-medium text-brand-500 hover:underline">
              Terms &amp; Conditions
            </Link>
            .{" "}
            <Link to="/" className="text-slate-500 hover:text-slate-700 hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </section>

      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={config.modalTitle}
        subtitle="Account provisioning policy"
      >
        <p className="text-sm leading-relaxed text-slate-600">
          Public registration is disabled for the Online Examination System. All
          Teacher and Student accounts are created and managed exclusively by an
          authorized Administrator.
        </p>
        <div className="mt-5 flex justify-end">
          <Button variant="secondary" onClick={() => setContactOpen(false)}>
            Understood
          </Button>
        </div>
      </Modal>
    </div>
  );
}
