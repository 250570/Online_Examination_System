import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getSetupStatus, setupAdmin } from "../api/auth";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { GraduationCapLogo } from "../components/ui/Icons";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { validateAdminSetup } from "../utils/Validators";

export default function AdminRegister() {
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    getSetupStatus()
      .then((data) => {
        if (!active) return;
        if (!data?.setupRequired) {
          navigate("/admin/login", { replace: true });
          return;
        }
        setChecking(false);
      })
      .catch(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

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

    const nextErrors = validateAdminSetup(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await setupAdmin({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      navigate("/admin/login", {
        replace: true,
        state: {
          successMessage: "Admin account created. Please log in.",
        },
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-600">
        Checking setup status...
      </div>
    );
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

      {/* Right Setup Form Panel */}
      <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-[430px]">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Create Admin Account
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Create the first administrator account to get started.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
            <Alert>{serverError}</Alert>

            <Input
              id="name"
              name="name"
              type="text"
              label="Full Name"
              placeholder="Enter your full name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
              className="h-12 border-slate-700"
            />

            <Input
              id="username"
              name="username"
              type="text"
              label="Username"
              placeholder="Choose a username"
              autoComplete="username"
              value={form.username}
              onChange={handleChange}
              error={errors.username}
              className="h-12 border-slate-700"
            />

            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="Enter your email address"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              className="h-12 border-slate-700"
            />

            <PasswordInput
              id="password"
              name="password"
              label="Password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              className="h-12 border-slate-700"
            />

            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm Password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              className="h-12 border-slate-700"
            />

            <Button
              type="submit"
              disabled={submitting}
              className="mt-2 h-12 w-full rounded-xl text-base"
            >
              {submitting ? "Creating account..." : "Register"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600 sm:text-sm">
            Already have an account?{" "}
            <Link to="/admin/login" className="font-medium text-brand-500 hover:underline">
              Login
            </Link>
          </p>

          <p className="mt-3 text-center text-xs text-slate-500">
            By registering, you agree to our{" "}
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
    </div>
  );
}
