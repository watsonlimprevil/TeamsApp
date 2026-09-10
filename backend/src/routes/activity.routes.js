import { getMyActivity } from "../controllers/activity.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import express from "express";
const router = express.Router();
router.get("/my", authMiddleware, getMyActivity);
export default router;
