import { AppError } from "../utils/AppError.js";
import { setAvatar } from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";

export async function updateAvatar(req, res) {
  if (!req.file) {
    throw new AppError("Choose an image to upload", 400);
  }

  const newPath = `avatars/${req.file.filename}`;
  const oldPath = req.user.avatar_path;

  try {
    const user = await setAvatar(req.user.id, newPath);
    await removeUpload(oldPath);
    res.json({ message: "Profile picture updated", user });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}

export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError(
      "Profile picture is mandatory for your role. Upload a new one to replace it.",
      400,
    );
  }

  const oldPath = req.user.avatar_path;
  const user = await setAvatar(req.user.id, null);
  await removeUpload(oldPath);
  res.json({ message: "Profile picture removed", user });
}
