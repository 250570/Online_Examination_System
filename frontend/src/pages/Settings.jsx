import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  changeAdminPassword,
  deleteAdminAccount,
  updateProfile,
} from "../api/auth";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import {
  validateChangePassword,
  validateProfileForm,
} from "../utils/Validators";

export default function Settings() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccess("");

    const nextErrors = validateChangePassword(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await changeAdminPassword(form);
      setSuccess(res.message || "Password updated successfully.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    const nextErrors = validateProfileForm(profileForm);
    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingProfile(true);
    try {
      const res = await updateProfile({
        name: profileForm.name.trim(),
        username: profileForm.username.trim(),
        email: profileForm.email.trim(),
      });
      await refreshUser();
      setProfileSuccess(res.message || "Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setDeleteError("");
    if (!deletePassword) {
      setDeleteError("Enter your current password to confirm");
      return;
    }

    setDeleting(true);
    try {
      await deleteAdminAccount({ password: deletePassword });
      await logout();
      navigate("/admin/register", { replace: true });
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Administrator profile and security preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Administrator Profile</h2>
              <p className="mt-1 text-sm text-slate-600">
                Update your administrator name, username, and email.
              </p>
            </div>
            <Badge tone="admin">{user?.role}</Badge>
          </div>

          <form onSubmit={handleProfileSubmit} noValidate className="mt-4 flex flex-col gap-4">
            <Alert>{profileError}</Alert>
            <Alert type="success">{profileSuccess}</Alert>

            <Input
              id="profile-name"
              name="name"
              label="Full Name"
              value={profileForm.name}
              onChange={(e) => {
                setProfileForm({ ...profileForm, name: e.target.value });
                if (profileErrors.name) setProfileErrors({ ...profileErrors, name: "" });
              }}
              error={profileErrors.name}
            />
            <Input
              id="profile-username"
              name="username"
              label="Username"
              value={profileForm.username}
              onChange={(e) => {
                setProfileForm({ ...profileForm, username: e.target.value });
                if (profileErrors.username) {
                  setProfileErrors({ ...profileErrors, username: "" });
                }
              }}
              error={profileErrors.username}
            />
            <Input
              id="profile-email"
              name="email"
              type="email"
              label="Email"
              value={profileForm.email}
              onChange={(e) => {
                setProfileForm({ ...profileForm, email: e.target.value });
                if (profileErrors.email) setProfileErrors({ ...profileErrors, email: "" });
              }}
              error={profileErrors.email}
            />

            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          <p className="mt-1 text-sm text-slate-600">
            Update your administrator login password.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <Alert>{serverError}</Alert>
            <Alert type="success">{success}</Alert>

            <PasswordInput
              id="current-password"
              name="currentPassword"
              label="Current Password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              error={errors.currentPassword}
            />
            <PasswordInput
              id="new-password"
              name="newPassword"
              label="New Password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              error={errors.newPassword}
            />
            <PasswordInput
              id="confirm-password"
              name="confirmPassword"
              label="Confirm New Password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              error={errors.confirmPassword}
            />

            <Button type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </Card>
      </div>

      <Card className="border-red-200">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Delete Admin Account</h2>
            <p className="mt-1 text-sm text-slate-600">
              Permanently delete your administrator account. If no admin remains,{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/admin/register</code>{" "}
              will be available to create a new administrator.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              setDeletePassword("");
              setDeleteError("");
              setDeleteModalOpen(true);
            }}
          >
            Delete Admin Account
          </Button>
        </div>
      </Card>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Admin Account"
        subtitle="This action is permanent and cannot be undone."
      >
        <form onSubmit={handleDeleteAccount} className="flex flex-col gap-4">
          <Alert>{deleteError}</Alert>
          <PasswordInput
            id="delete-admin-password"
            name="deletePassword"
            label="Confirm with Current Password"
            placeholder="Enter your current password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={deleting}>
              {deleting ? "Deleting..." : "Permanently Delete"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
