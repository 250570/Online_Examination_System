import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { uploadAvatar } from "../middleware/upload.js";
import { updateAvatar, deleteAvatar } from "../controllers/profileController.js";

const router = Router();

router.use(authenticate);
router.put("/avatar", uploadAvatar, checkFileSignature, updateAvatar);
router.delete("/avatar", deleteAvatar);

export default router;
