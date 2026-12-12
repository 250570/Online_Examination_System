import { randomBytes, createHash } from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateSetupAdmin, validateLogin, validateProfileUpdate } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createFirstAdmin,
  hasAnyAdmin,
  findByEmail,
  findByUsername,
  findById,
  findByIdentifier,
  findPasswordHashById,
  updatePassword,
  updateManagedUser,
  deleteManagedUser,
  saveResetToken,
  findUserByResetToken,
} from "../models/userModel.js";
import { logActivity } from "../models/examSystemModel.js";

const DUMMY_PASSWORD_HASH =
  "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

export async function setupStatus(req, res) {
  const adminExists = await hasAnyAdmin();
  res.json({ setupRequired: !adminExists });
}

export async function setupAdmin(req, res) {
  const error = validateSetupAdmin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const username = req.body.username.trim().toLowerCase();
  const email = req.body.email.trim().toLowerCase();

  const existingEmail = await findByEmail(email);
  if (existingEmail) {
    throw new AppError("Email is already registered", 409);
  }

  const existingUsername = await findByUsername(username);
  if (existingUsername) {
    throw new AppError("Username is already taken", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createFirstAdmin({
    name,
    username,
    email,
    passwordHash,
  });

  if (!user) {
    throw new AppError("Setup is already complete", 403);
  }

  await logActivity({
    action: "First admin account created",
    userName: user.name,
    entityType: "system",
  });

  res.status(201).json({
    message: "Admin account created successfully",
    user,
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawIdentifier = req.body.identifier ?? req.body.username ?? req.body.email;
  const identifier = rawIdentifier.trim().toLowerCase();
  const user = await findByIdentifier(identifier);

  const passwordMatches = await bcrypt.compare(
    req.body.password,
    user ? user.password_hash : DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordMatches) {
    throw new AppError("Invalid username or password", 401);
  }

  if (user.status === "inactive") {
    throw new AppError("Your account is inactive. Contact system administrator.", 403);
  }

  if (req.body.role && user.role !== req.body.role) {
    throw new AppError("Access denied. Please use the correct login page.", 403);
  }

  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      created_at: user.created_at,
    },
  });
}

export async function me(req, res) {
  const user = await findById(req.user.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export async function updateProfile(req, res) {
  const error = validateProfileUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const existing = await findById(req.user.id);
  if (!existing) {
    throw new AppError("User not found", 404);
  }

  const name = req.body.name.trim();
  const username = req.body.username.trim().toLowerCase();
  const email = req.body.email.trim().toLowerCase();

  const emailOwner = await findByEmail(email);
  if (emailOwner && emailOwner.id !== req.user.id) {
    throw new AppError("Email is already registered to another user", 409);
  }

  const usernameOwner = await findByUsername(username);
  if (usernameOwner && usernameOwner.id !== req.user.id) {
    throw new AppError("Username is already taken by another user", 409);
  }

  const user = await updateManagedUser(req.user.id, {
    name,
    username,
    email,
    role: existing.role,
    status: existing.status,
  });

  await logActivity({
    action: "Profile updated",
    userName: user.name,
    entityType: "settings",
  });

  res.json({ message: "Profile updated successfully", user });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new AppError("All password fields are required", 400);
  }

  if (newPassword !== confirmPassword) {
    throw new AppError("New passwords do not match", 400);
  }

  if (newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const user = await findPasswordHashById(req.user.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.password_hash,
  );

  if (!passwordMatches) {
    throw new AppError("Current password is incorrect", 400);
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);
  await updatePassword(req.user.id, newPasswordHash);

  const profile = await findById(req.user.id);
  if (profile) {
    const roleLabel = profile.role.charAt(0).toUpperCase() + profile.role.slice(1);
    await logActivity({
      action: `${roleLabel} password updated`,
      userName: profile.name,
      entityType: "settings",
    });
  }

  res.json({
    message: "Password changed successfully",
  });
}

export async function deleteOwnAdminAccount(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError("Only administrators can delete their account here", 403);
  }

  const { password } = req.body ?? {};
  if (!password || typeof password !== "string") {
    throw new AppError("Current password is required to delete your account", 400);
  }

  const user = await findPasswordHashById(req.user.id);
  const profile = await findById(req.user.id);
  if (!user || !profile) {
    throw new AppError("User not found", 404);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AppError("Current password is incorrect", 400);
  }

  await deleteManagedUser(req.user.id);
  await logActivity({
    action: "Admin account deleted",
    userName: profile.name,
    entityType: "settings",
  });

  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Admin account deleted successfully" });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);

  res.json({
    message: "Logged out successfully",
  });
}

export async function forgotPassword(req, res) {
  const email = req.body.email?.trim().toLowerCase();

  if (!email) {
    throw new AppError("Email is required", 400);
  }

  const user = await findByEmail(email);

  if (user) {
    const resetToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await saveResetToken(user.id, tokenHash, expiresAt);

    if (process.env.NODE_ENV !== "production") {
      console.log("Password reset token:", resetToken);
    }
  }

  res.json({
    message: "If the email is registered, a password reset link will be sent.",
  });
}

export async function resetPassword(req, res) {
  const { token, newPassword, confirmPassword } = req.body;

  if (!token || !newPassword || !confirmPassword) {
    throw new AppError("All fields are required", 400);
  }

  if (newPassword !== confirmPassword) {
    throw new AppError("Passwords do not match", 400);
  }

  if (newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const tokenHash = createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await findUserByResetToken(tokenHash);

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await updatePassword(user.id, passwordHash);

  res.json({
    message: "Password reset successfully",
  });
}
