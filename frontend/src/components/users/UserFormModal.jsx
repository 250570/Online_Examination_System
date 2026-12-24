import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import PasswordInput from "../ui/PasswordInput";
import { validateUserForm } from "../../utils/Validators";

function buildInitialForm(initialUser, defaultRole) {
  if (initialUser) {
    return {
      name: initialUser.name || "",
      username: initialUser.username || "",
      email: initialUser.email || "",
      role: initialUser.role || "student",
      status: initialUser.status || "active",
      password: "",
    };
  }
  return {
    name: "",
    username: "",
    email: "",
    role: defaultRole === "all" ? "student" : defaultRole,
    status: "active",
    password: "",
  };
}

export default function UserFormModal({
  open,
  onClose,
  onSubmit,
  initialUser = null,
  defaultRole = "student",
}) {
  const { user: currentUser } = useAuth();
  const isEdit = Boolean(initialUser);
  const isSelf = Boolean(isEdit && currentUser?.id === initialUser?.id);
  const isExistingAdmin = Boolean(isEdit && initialUser?.role === "admin");
  const [form, setForm] = useState(() => buildInitialForm(initialUser, defaultRole));
  const [avatarFile, setAvatarFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateUserForm(form, { isEdit });
    if (!isEdit && !avatarFile) {
      nextErrors.avatar = "Profile picture is required for Teacher and Student accounts";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());
      payload.append("username", form.username.trim());
      payload.append("email", form.email.trim());
      payload.append("role", form.role);
      payload.append("status", form.status);
      if (!isEdit) {
        payload.append("password", form.password);
      }
      if (avatarFile) {
        payload.append("avatar", avatarFile);
      }
      await onSubmit(payload);
      onClose();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit User Account" : "Create User Account"}
      subtitle={
        isEdit
          ? "Update account details, role, or access status."
          : "Provision a new Teacher, Student, or Admin account."
      }
    >
      <form onSubmit={handleFormSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>

        <Input
          id="user-name"
          name="name"
          label="Full Name"
          placeholder="e.g. Ramesh Shrestha"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="user-username"
            name="username"
            label="Username"
            placeholder="e.g. ramesh.shrestha"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
          />
          <Input
            id="user-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="name@school.edu"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-role" className="text-sm font-semibold text-slate-900">
              Account Role
            </label>
            <select
              id="user-role"
              name="role"
              value={form.role}
              onChange={handleChange}
              disabled={isSelf || isExistingAdmin}
              className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              {isExistingAdmin && <option value="admin">Admin</option>}
            </select>
            {errors.role && <p className="text-xs text-red-600">{errors.role}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="user-status" className="text-sm font-semibold text-slate-900">
              Status
            </label>
            <select
              id="user-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              disabled={isSelf}
              className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        {isSelf && (
          <p className="-mt-2 text-xs text-slate-500">
            You cannot change your own role or status.
          </p>
        )}

        {!isEdit && (
          <PasswordInput
            id="user-password"
            name="password"
            label="Temporary Password"
            placeholder="Minimum 8 characters"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-avatar" className="text-sm font-semibold text-slate-900">
            Profile Picture {!isEdit && <span className="text-red-600">*</span>}
          </label>
          <input
            id="user-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const picked = e.target.files?.[0] || null;
              setAvatarFile(picked);
              if (errors.avatar) {
                setErrors((prev) => ({ ...prev, avatar: "" }));
              }
            }}
            className="block w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
          <p className="text-xs text-slate-500">
            {isEdit
              ? "Optional: upload a new JPG, PNG, or WebP (max 2 MB) to replace."
              : "Mandatory: JPG, PNG, or WebP up to 2 MB."}
          </p>
          {errors.avatar && <p className="text-xs text-red-600">{errors.avatar}</p>}
        </div>

        <div className="mt-2 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting
              ? isEdit
                ? "Saving..."
                : "Creating..."
              : isEdit
                ? "Save Changes"
                : "Create Account"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
