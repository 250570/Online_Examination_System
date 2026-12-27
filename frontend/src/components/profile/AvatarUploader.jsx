import { useEffect, useMemo, useRef, useState } from "react";
import { deleteAvatar, uploadAvatar } from "../../api/profile";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import Alert from "../ui/Alert";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

export default function AvatarUploader({ allowRemove = false }) {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function handleFileChange(event) {
    const picked = event.target.files?.[0];
    setError("");
    setSuccess("");
    if (!picked) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.has(picked.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (picked.size > MAX_BYTES) {
      setError("Image must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFile(picked);
  }

  async function handleSave() {
    if (!file) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await uploadAvatar(file);
      await refreshUser();
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      const msg = res.message || "Profile picture updated.";
      setSuccess(msg);
      toast(msg);
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await deleteAvatar();
      await refreshUser();
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      const msg = res.message || "Profile picture removed.";
      setSuccess(msg);
      toast(msg);
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        {preview ? (
          <img
            src={preview}
            alt="New profile preview"
            className="h-24 w-24 shrink-0 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <Avatar user={user} size="lg" />
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              {user?.avatar_path ? "Change Photo" : "Upload Photo"}
            </Button>

            {file && (
              <>
                <Button type="button" disabled={busy} onClick={handleSave}>
                  {busy ? "Saving..." : "Save Photo"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    setFile(null);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                >
                  Cancel
                </Button>
              </>
            )}

            {allowRemove && user?.avatar_path && !file && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={handleRemove}
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-slate-500">
            JPG, PNG, or WebP up to 2 MB.{" "}
            {allowRemove ? "(Optional for Admin)" : "(Required for your role)"}
          </p>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>
    </div>
  );
}
