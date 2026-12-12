import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  setupStatus,
  setupAdmin,
  login,
  me,
  updateProfile,
  changePassword,
  deleteOwnAdminAccount,
  logout,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later." },
});

router.get("/setup-status", setupStatus);
router.post("/setup-admin", authLimiter, setupAdmin);
router.post("/login", loginLimiter, login);
router.get("/me", authenticate, me);
router.put("/profile", authenticate, updateProfile);
router.post("/change-password", authenticate, changePassword);
router.delete(
  "/account",
  authenticate,
  authorizeRoles("admin"),
  deleteOwnAdminAccount,
);
router.post("/logout", logout);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
