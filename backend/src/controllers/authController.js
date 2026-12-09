import { randomBytes, createHash } from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findById,
  findByIdentifier,
  findPasswordHashById,
  updatePassword,
  saveResetToken,
  findUserByResetToken,
} from "../models/userModel.js";
import { logActivity } from "../models/examSystemModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const rawIdentifier = req.body.identifier ?? req.body.username ?? req.body.email;
  const identifier = rawIdentifier.trim().toLowerCase();
  const user = await findByIdentifier(identifier);

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid username or password", 401);
  }

  if (user.status === "inactive") {
    throw new AppError("Your account is inactive. Contact system administrator.", 403);
  }

  if (req.body.adminOnly && user.role !== "admin") {
    throw new AppError("Access denied. Administrator account required.", 403);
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
    await logActivity({
      action: "Admin password updated",
      userName: profile.name,
      entityType: "settings",
    });
  }

  res.json({
    message: "Password changed successfully",
  });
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
