import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTeam,
  getMyTeams,
  getTeamById,
} from "../controllers/team.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTeam);
router.get("/my", authMiddleware, getMyTeams);
router.get("/:teamId", authMiddleware, getTeamById);

export default router;
