import express from "express";
import {
  getGlobalSettings,
  updateGlobalSettings,
} from "../controllers/settings.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/global", authMiddleware, getGlobalSettings);
router.put("/global", authMiddleware, updateGlobalSettings);

export default router;
