import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createUserAccount,
  deleteUserAccount,
  fetchUsers,
  resetUserPassword,
  updateUserAccount,
} from "../api/admin";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import DataTable from "../components/ui/DataTable";
import Modal from "../components/ui/Modal";
import PasswordInput from "../components/ui/PasswordInput";
import UserFormModal from "../components/users/UserFormModal";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { useToast } from "../hooks/useToast";

const ROLE_TABS = [
  { key: "all", label: "All Users" },
  { key: "teacher", label: "Teachers" },
  { key: "student", label: "Students" },
];

export default function Users() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "all";

  const [roleFilter, setRoleFilter] = useState(
    ["all", "teacher", "student"].includes(initialRole)
      ? initialRole
      : "all",
  );
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [defaultRole, setDefaultRole] = useState("student");

  const [passwordModalUser, setPasswordModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchUsers({ role: roleFilter, search: debouncedSearch });
      setUsers((data.users || []).filter((u) => u.role !== "admin"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, debouncedSearch]);

  useEffect(() => {
    let active = true;
    fetchUsers({ role: roleFilter, search: debouncedSearch })
      .then((data) => {
        if (!active) return;
        setUsers((data.users || []).filter((u) => u.role !== "admin"));
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roleFilter, debouncedSearch]);

  function handleRoleChange(nextRole) {
    setRoleFilter(nextRole);
    if (nextRole === "all") {
      searchParams.delete("role");
    } else {
      searchParams.set("role", nextRole);
    }
    setSearchParams(searchParams, { replace: true });
  }

  function openCreateModal(role) {
    setEditingUser(null);
    setDefaultRole(role);
    setModalOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setModalOpen(true);
  }

  async function handleSaveUser(payload) {
    setNotice("");
    if (editingUser) {
      const data = await updateUserAccount(editingUser.id, payload);
      const msg = data.message || "User updated successfully.";
      setNotice(msg);
      toast(msg);
    } else {
      const data = await createUserAccount(payload);
      const msg = data.message || "User created successfully.";
      setNotice(msg);
      toast(msg);
    }
    await loadUsers();
  }

  async function handleDeleteUser(targetUser) {
    if (
      !window.confirm(
        `Delete account for ${targetUser.name} (${targetUser.role})? This action cannot be undone.`,
      )
    ) {
      return;
    }
    setError("");
    setNotice("");
    try {
      const data = await deleteUserAccount(targetUser.id);
      const msg = data.message || "User deleted.";
      setNotice(msg);
      toast(msg);
      await loadUsers();
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    }
  }

  async function handleResetPasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordError("Password must be between 8 and 72 characters.");
      return;
    }
    setResettingPassword(true);
    try {
      const data = await resetUserPassword(passwordModalUser.id, newPassword);
      const msg = data.message || "Password updated.";
      setNotice(msg);
      toast(msg);
      setPasswordModalUser(null);
      setNewPassword("");
    } catch (err) {
      setPasswordError(err.message);
      toast(err.message, "error");
    } finally {
      setResettingPassword(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar user={row} size="sm" />
          <div>
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-500">
              @{row.username || row.email.split("@")[0]}
            </p>
          </div>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (row) => <Badge tone={row.role}>{row.role}</Badge>,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <Badge tone={row.status || "active"}>{row.status || "active"}</Badge>,
    },
    {
      key: "created_at",
      label: "Created",
      render: (row) => new Date(row.created_at).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              setPasswordModalUser(row);
              setNewPassword("");
              setPasswordError("");
            }}
            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Reset Password
          </button>
          {row.id !== currentUser?.id && (
            <button
              type="button"
              onClick={() => handleDeleteUser(row)}
              className="cursor-pointer rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create and manage Teacher and Student accounts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => openCreateModal("teacher")}>
            + Add Teacher
          </Button>
          <Button onClick={() => openCreateModal("student")}>
            + Add Student
          </Button>
        </div>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>

      <div className="rounded-md border border-slate-400/80 bg-white p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleRoleChange(tab.key)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  roleFilter === tab.key
                    ? "bg-brand-500 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, username, or email..."
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 md:w-72"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading user accounts...
          </p>
        ) : (
          <DataTable
            columns={columns}
            rows={users}
            emptyMessage="No users match the selected filter."
          />
        )}
      </div>

      {modalOpen && (
        <UserFormModal
          key={`${editingUser?.id ?? "new"}-${defaultRole}`}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSaveUser}
          initialUser={editingUser}
          defaultRole={defaultRole}
        />
      )}

      <Modal
        open={Boolean(passwordModalUser)}
        onClose={() => setPasswordModalUser(null)}
        title="Reset Account Password"
        subtitle={
          passwordModalUser
            ? `Set a new password for ${passwordModalUser.name}`
            : ""
        }
      >
        <form onSubmit={handleResetPasswordSubmit} className="flex flex-col gap-4">
          <Alert>{passwordError}</Alert>
          <PasswordInput
            id="reset-user-password"
            name="password"
            label="New Password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPasswordModalUser(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={resettingPassword}>
              {resettingPassword ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
