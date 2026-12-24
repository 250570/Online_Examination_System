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
import {
  validateChangePassword,
  validateProfileForm,
} from "../../utils/Validators";

export default function TeacherProfile() {
  const { user, refreshUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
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
      setProfileSuccess(res.message || "Profile updated successfully.");
    } catch (err) {
      setProfileError(err.message);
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
      setPasswordSuccess(res.message || "Password updated successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPasswordError(err.message);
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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Account Details</h2>
              <p className="mt-1 text-sm text-slate-600">
                Update your name, username, and email.
              </p>
            </div>
            <Badge tone="teacher">{user?.role}</Badge>
          </div>

          <div className="mt-4 border-b border-slate-100 pb-4">
            <AvatarUploader allowRemove={false} />
          </div>

          <form onSubmit={handleProfileSubmit} noValidate className="mt-4 flex flex-col gap-4">
            <Alert>{profileError}</Alert>
            <Alert type="success">{profileSuccess}</Alert>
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
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          <p className="mt-1 text-sm text-slate-600">
            Update your teacher login password.
          </p>

          <form onSubmit={handlePasswordSubmit} noValidate className="mt-4 flex flex-col gap-4">
            <Alert>{passwordError}</Alert>
            <Alert type="success">{passwordSuccess}</Alert>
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
            <Button type="submit" disabled={savingPassword}>
              {savingPassword ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
