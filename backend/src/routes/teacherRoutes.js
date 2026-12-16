import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  getSubjects,
  getExams,
  createExamRecord,
  updateExamRecord,
  deleteExamRecord,
  getExamQuestions,
  createExamQuestion,
  updateExamQuestion,
  deleteExamQuestion,
  getReports,
} from "../controllers/adminController.js";

const router = Router();

router.use(authenticate, authorizeRoles("teacher", "admin"));

router.get("/subjects", getSubjects);

router.get("/exams", getExams);
router.post("/exams", createExamRecord);
router.put("/exams/:id", updateExamRecord);
router.delete("/exams/:id", deleteExamRecord);

router.get("/exams/:examId/questions", getExamQuestions);
router.post("/exams/:examId/questions", createExamQuestion);
router.put("/questions/:id", updateExamQuestion);
router.delete("/questions/:id", deleteExamQuestion);

router.get("/reports", getReports);

export default router;
