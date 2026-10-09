import express from "express";
import {
  registerUser,
  loginUser,
  getMe,
  changePassword,
  sendVerificationCode,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
  seedInitialUser,
  devLoginSeedUser,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
router.post("/createuser", seedInitialUser);
router.post("/send-verification", sendVerificationCode);
router.post("/verify-email", verifyEmail);
router.post("/request-reset", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.get("/login-seed", devLoginSeedUser);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authMiddleware, getMe);
router.put("/change-password", authMiddleware, changePassword);

export default router;
