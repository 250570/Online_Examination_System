import {Router} from "express";
import {getStudents, getStudentsById, createStudent, updateStudent, deleteStudent} from "../controllers/studentController.js";

const router = Router();

router.get("/", getStudents);
router.get("/", getStudentsById);

router.post("/", createStudent);
router.put("/:id", updateStudent);
router.delete(":id", deleteStudent);

export default router;