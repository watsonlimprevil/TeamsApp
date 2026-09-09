import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTeam,
  getMyTeams,
  getTeamById,
  addTeamMember,
  getTeamMembers,
} from "../controllers/team.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTeam);
router.get("/my", authMiddleware, getMyTeams);
router.get("/:teamId", authMiddleware, getTeamById);
router.get("/:teamId/members", authMiddleware, getTeamMembers);
router.post("/:teamId/members", authMiddleware, addTeamMember);
export default router;
