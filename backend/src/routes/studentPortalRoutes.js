import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { getPublishedExams } from "../controllers/adminController.js";

const router = Router();

router.use(authenticate, authorizeRoles("student", "admin"));

router.get("/exams", getPublishedExams);

export default router;
