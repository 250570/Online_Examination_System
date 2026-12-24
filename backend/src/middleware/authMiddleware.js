
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

// Authentication middleware
export async function authenticate(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  let decoded;

  try {
    decoded = verifyToken(token);
  } catch (error) {
    throw new AppError("Invalid or expired token", 401);
  }

  if (!decoded?.id) {
    throw new AppError("Invalid token", 401);
  }

  const user = await findById(decoded.id);

  if (!user || user.status !== "active") {
    throw new AppError("Account is inactive or not found", 401);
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
