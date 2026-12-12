import { api } from "./client";

export function loginUser(credentials) {
  return api("/auth/login", { method: "POST", body: credentials });
}

export function logoutUser() {
  return api("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return api("/auth/me");
}

export function updateProfile(payload) {
  return api("/auth/profile", { method: "PUT", body: payload });
}

export function changeAdminPassword(payload) {
  return api("/auth/change-password", { method: "POST", body: payload });
}

export function getSetupStatus() {
  return api("/auth/setup-status");
}

export function setupAdmin(payload) {
  return api("/auth/setup-admin", { method: "POST", body: payload });
}

export function deleteAdminAccount(payload) {
  return api("/auth/account", { method: "DELETE", body: payload });
}
