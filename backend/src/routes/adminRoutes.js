import { Router } from "express";
import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  getDashboard,
  getActivityFeed,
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
router.get("/reports", getReports);

router.get("/users", getUsers);
router.post("/users", createUserAccount);
router.put("/users/:id", updateUserAccount);
router.patch("/users/:id/password", resetUserAccountPassword);
router.delete("/users/:id", deleteUserAccount);

router.get("/subjects", getSubjects);
router.post("/subjects", createSubjectRecord);
router.put("/subjects/:id", updateSubjectRecord);
router.delete("/subjects/:id", deleteSubjectRecord);

router.get("/exams", getExams);
router.post("/exams", createExamRecord);
router.put("/exams/:id", updateExamRecord);
router.delete("/exams/:id", deleteExamRecord);

router.get("/exams/:examId/questions", getExamQuestions);
router.post("/exams/:examId/questions", createExamQuestion);
router.put("/questions/:id", updateExamQuestion);
router.delete("/questions/:id", deleteExamQuestion);

export default router;
