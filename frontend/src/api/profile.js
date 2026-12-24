import { api } from "./client";

export function uploadAvatar(file) {
  const form = new FormData();
  form.append("avatar", file);
  return api("/profile/avatar", { method: "PUT", body: form });
}

export function deleteAvatar() {
  return api("/profile/avatar", { method: "DELETE" });
}
