import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { uploadAvatar, uploadPdf } from "../middleware/upload.js";
import {
  getDashboard,
  getActivityFeed,
  clearAdminActivities,
  getUsers,
  createUserAccount,
  updateUserAccount,
  resetUserAccountPassword,
  deleteUserAccount,
  getSubjects,
  createSubjectRecord,
  updateSubjectRecord,
  deleteSubjectRecord,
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

router.use(authenticate, authorizeRoles("admin"));

router.get("/dashboard", getDashboard);
router.get("/activities", getActivityFeed);
router.delete("/activities", clearAdminActivities);
router.get("/reports", getReports);

router.get("/users", getUsers);
router.post("/users", uploadAvatar, checkFileSignature, createUserAccount);
router.put("/users/:id", uploadAvatar, checkFileSignature, updateUserAccount);
router.patch("/users/:id/password", resetUserAccountPassword);
router.delete("/users/:id", deleteUserAccount);

router.get("/subjects", getSubjects);
router.post("/subjects", createSubjectRecord);
router.put("/subjects/:id", updateSubjectRecord);
router.delete("/subjects/:id", deleteSubjectRecord);

router.get("/exams", getExams);
router.post("/exams", uploadPdf, checkFileSignature, createExamRecord);
router.put("/exams/:id", uploadPdf, checkFileSignature, updateExamRecord);
router.delete("/exams/:id", deleteExamRecord);

router.get("/exams/:examId/questions", getExamQuestions);
router.post("/exams/:examId/questions", createExamQuestion);
router.put("/questions/:id", updateExamQuestion);
router.delete("/questions/:id", deleteExamQuestion);

export default router;
