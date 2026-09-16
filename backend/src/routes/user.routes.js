import express from "express";
import {
  getProfile,
  updateProfile,
  deleteAccount,
  getUploaded,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import multer from "multer";
import cloudinary from "../utils/cloudinary.js";
import { prisma } from "../prisma/client.js";
const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post(
  "/avatar",
  authMiddleware,
  upload.single("avatar"),
  async (req, res) => {
    try {
      const result = await cloudinary.v2.uploader.upload(req.file.path);

      await prisma.user.update({
        where: { id: req.user.userId },
        data: { avatarUrl: result.secure_url },
      });
      res.json({ url: result.secure_url });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Upload failed" });
    }
  },
);
router.get("/avatar", authMiddleware, getUploaded);
router.get("/me", authMiddleware, getProfile);
router.put("/update", authMiddleware, updateProfile);
router.delete("/account", authMiddleware, deleteAccount);
export default router;
