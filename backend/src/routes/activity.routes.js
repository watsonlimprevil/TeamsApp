import { getMyActivity } from "../controllers/activity.controller";
import { authMiddleware } from "../middleware/auth";
import express from "express";
const router = express.Router();
router.get("/my", authMiddleware, getMyActivity);
export default router;
