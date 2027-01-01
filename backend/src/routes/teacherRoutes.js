import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { uploadPdf } from "../middleware/upload.js";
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
  clearTeacherActivities,
  getTeacherResults,
  updateTeacherResultRemarks,
  deleteTeacherResult,
} from "../controllers/adminController.js";

const router = Router();

router.use(authenticate, authorizeRoles("teacher", "admin"));

router.get("/subjects", getSubjects);

router.get("/exams", getExams);
router.post("/exams", uploadPdf, checkFileSignature, createExamRecord);
router.put("/exams/:id", uploadPdf, checkFileSignature, updateExamRecord);
router.delete("/exams/:id", deleteExamRecord);

router.get("/exams/:examId/questions", getExamQuestions);
router.post("/exams/:examId/questions", createExamQuestion);
router.put("/questions/:id", updateExamQuestion);
router.delete("/questions/:id", deleteExamQuestion);

router.get("/results", getTeacherResults);
router.put("/results/:id", updateTeacherResultRemarks);
router.delete("/results/:id", deleteTeacherResult);

router.get("/reports", getReports);
router.delete("/activities", clearTeacherActivities);

export default router;
