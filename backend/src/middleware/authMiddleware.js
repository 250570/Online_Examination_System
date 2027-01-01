
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findAuthStateById } from "../models/userModel.js";

// Authentication middleware
export async function authenticate(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  let decoded;

  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  if (!decoded?.id || !decoded?.sessionId) {
    throw new AppError("Invalid token", 401);
  }

  const user = await findAuthStateById(decoded.id);

  if (!user || user.status !== "active") {
    throw new AppError("Account is inactive or not found", 401);
  }

  if (!user.active_session_id || user.active_session_id !== decoded.sessionId) {
    throw new AppError(
      "Logged out because your account was signed in on another device",
      401,
    );
  }

  req.user = {
    id: user.id,
    role: user.role,
    avatar_path: user.avatar_path || null,
  };

  next();
}

// Authorization middleware
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission", 403);
    }

    next();
  };
}
