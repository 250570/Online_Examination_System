import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { getPublishedExams } from "../controllers/adminController.js";
import {
  createOrSubmitAttempt,
  deleteMyAttempt,
  getExamForTaking,
  getMyAttempts,
  updateMyAttempt,
} from "../controllers/studentPortalController.js";

const router = Router();

router.use(authenticate, authorizeRoles("student", "admin"));

router.get("/exams", getPublishedExams);
router.get("/exams/:examId/take", getExamForTaking);
router.post("/exams/:examId/attempts", createOrSubmitAttempt);

router.get("/attempts", getMyAttempts);
router.put("/attempts/:id", updateMyAttempt);
router.delete("/attempts/:id", deleteMyAttempt);

export default router;
