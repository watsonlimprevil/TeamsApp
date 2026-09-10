import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTeam,
  getMyTeams,
  getTeamById,
  addTeamMember,
  getTeamMembers,
  deleteTeam,
} from "../controllers/team.controller.js";
import { requireTeamAdmin } from "../middleware/requireTeamAdmin.js";

const router = express.Router();

router.post("/", authMiddleware, createTeam);
router.get("/my", authMiddleware, getMyTeams);
router.get("/:teamId", authMiddleware, getTeamById);
router.get("/:teamId/members", authMiddleware, getTeamMembers);
router.post(
  "/:teamId/members",
  authMiddleware,
  requireTeamAdmin,
  addTeamMember,
);
router.delete("/:teamId", authMiddleware, requireTeamAdmin, deleteTeam);
export default router;
