import express from "express";
import { getProfile, updateProfile } from "../controllers/user.controller";
import { authMiddleware } from "../middleware/auth";

const router = express.Router();

router.get("/me", authMiddleware, getProfile);
router.put("/update", authMiddleware, updateProfile);
export default router;
