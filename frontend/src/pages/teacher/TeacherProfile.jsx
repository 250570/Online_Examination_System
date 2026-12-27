import { useState } from "react";
import { changeAdminPassword, updateProfile } from "../../api/auth";
import AvatarUploader from "../../components/profile/AvatarUploader";
import Alert from "../../components/ui/Alert";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import {
  validateChangePassword,
  validateProfileForm,
} from "../../utils/Validators";

export default function TeacherProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [editingPassword, setEditingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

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
      setEditingProfile(false);
      const msg = res.message || "Profile updated successfully.";
      setProfileSuccess(msg);
      toast(msg);
    } catch (err) {
      setProfileError(err.message);
      toast(err.message, "error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    const nextErrors = validateChangePassword(passwordForm);
    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingPassword(true);
    try {
      const res = await changeAdminPassword(passwordForm);
      const msg = res.message || "Password updated successfully.";
      setPasswordSuccess(msg);
      toast(msg);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setEditingPassword(false);
    } catch (err) {
      setPasswordError(err.message);
      toast(err.message, "error");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your teacher account details, photo, and password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Account Details</h2>
              <p className="mt-1 text-sm text-slate-600">
                {editingProfile
                  ? "Update your name, username, and email."
                  : "Your current teacher account details."}
              </p>
            </div>
            <Badge tone="teacher">{user?.role}</Badge>
          </div>

          <div className="mt-4 border-b border-slate-100 pb-4">
            <AvatarUploader allowRemove={false} />
          </div>

          <Alert className="mt-4">{profileError}</Alert>
          <Alert type="success" className="mt-4">{profileSuccess}</Alert>

          {editingProfile ? (
            <form onSubmit={handleProfileSubmit} noValidate className="mt-4 flex flex-col gap-4">
              <Input
                id="teacher-name"
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                error={profileErrors.name}
              />
              <Input
                id="teacher-username"
                label="Username"
                value={profileForm.username}
                onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                error={profileErrors.username}
              />
              <Input
                id="teacher-email"
                type="email"
                label="Email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                error={profileErrors.email}
              />
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingProfile(false);
                    setProfileErrors({});
                    setProfileError("");
                    setProfileForm({
                      name: user?.name || "",
                      username: user?.username || "",
                      email: user?.email || "",
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Full Name</dt>
                  <dd className="font-semibold text-slate-900">{user?.name}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Username</dt>
                  <dd className="font-semibold text-slate-900">{user?.username || "—"}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="font-semibold text-slate-900">{user?.email}</dd>
                </div>
              </dl>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setProfileSuccess("");
                    setProfileError("");
                    setProfileErrors({});
                    setProfileForm({
                      name: user?.name || "",
                      username: user?.username || "",
                      email: user?.email || "",
                    });
                    setEditingProfile(true);
                  }}
                >
                  Edit Profile
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          <p className="mt-1 text-sm text-slate-600">
            Update your teacher login password.
          </p>

          <Alert className="mt-4">{passwordError}</Alert>
          <Alert type="success" className="mt-4">{passwordSuccess}</Alert>

          {editingPassword ? (
            <form onSubmit={handlePasswordSubmit} noValidate className="mt-4 flex flex-col gap-4">
              <PasswordInput
                id="teacher-current-password"
                label="Current Password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                error={passwordErrors.currentPassword}
              />
              <PasswordInput
                id="teacher-new-password"
                label="New Password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                error={passwordErrors.newPassword}
              />
              <PasswordInput
                id="teacher-confirm-password"
                label="Confirm New Password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                error={passwordErrors.confirmPassword}
              />
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingPassword(false);
                    setPasswordErrors({});
                    setPasswordError("");
                    setPasswordForm({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingPassword}>
                  {savingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-sm text-slate-500">
                Keep your account secure by using a strong password.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPasswordSuccess("");
                  setPasswordError("");
                  setPasswordErrors({});
                  setPasswordForm({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                  setEditingPassword(true);
                }}
              >
                Change Password
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
