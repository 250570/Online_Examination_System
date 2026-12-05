
import { Router } from "express";

import {
  getStudents,
  getStudentsById,
  createStudent,
  updateStudent,
  deleteStudent
} from "../controllers/studentController.js";

import {
  authenticate,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = Router();

// First check whether the user is logged in
router.use(authenticate);

// Admin and teacher can view students
router.get("/", authorizeRoles("admin", "teacher"), getStudents);

router.get("/:id", authorizeRoles("admin", "teacher"), getStudentsById);

// Only admin can manage student records
router.post("/", authorizeRoles("admin"), createStudent);

router.put("/:id", authorizeRoles("admin"), updateStudent);

router.delete("/:id", authorizeRoles("admin"), deleteStudent);

export default router;
