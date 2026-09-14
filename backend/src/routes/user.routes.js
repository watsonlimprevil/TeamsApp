import express from "express";
import {
  getProfile,
  updateProfile,
  deleteAccount,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/me", authMiddleware, getProfile);
router.put("/update", authMiddleware, updateProfile);
router.delete("/account", authMiddleware, deleteAccount);
export default router;
