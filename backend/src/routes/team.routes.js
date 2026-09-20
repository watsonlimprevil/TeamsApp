import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTeam,
  getMyTeams,
  getTeamById,
  addTeamMember,
  getTeamMembers,
  deleteTeam,
  updateTeamBackground,
} from "../controllers/team.controller.js";
import { updateTaskNotes } from "../controllers/task.controller.js";
import { requireTeamAdmin } from "../middleware/requireTeamAdmin.js";
import { requireTeamOwner } from "../middleware/teamRoles.js";
import {
  promoteMember,
  demoteMember,
  transferOwnership,
  updateMemberRole,
  updateMemberTitle,
  removeTeamMember,
} from "../controllers/teamRole.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTeam);
router.get("/my", authMiddleware, getMyTeams);
router.get("/:teamId", authMiddleware, getTeamById);
router.delete("/:teamId", authMiddleware, deleteTeam);
router.post("/:teamId/members", authMiddleware, addTeamMember);
router.put("/:teamId/members/:membershipId", authMiddleware, updateMemberRole);
router.put(
  "/:teamId/members/:memberId/title",
  authMiddleware,
  updateMemberTitle,
);
router.get("/:teamId/members", authMiddleware, getTeamMembers);

router.patch(
  "/:teamId/members/:userId/promote",
  authMiddleware,
  requireTeamOwner,
  promoteMember,
);

router.patch(
  "/:teamId/members/:userId/demote",
  authMiddleware,
  requireTeamOwner,
  demoteMember,
);

router.patch(
  "/:teamId/transfer/:userId",
  authMiddleware,
  requireTeamOwner,
  transferOwnership,
);

router.delete(
  "/:teamId/members/:membershipId",
  authMiddleware,
  removeTeamMember,
);
router.put(
  "/:teamId/projects/:projectId/tasks/:taskId/notes",
  authMiddleware,
  updateTaskNotes,
);
import upload from "../middleware/upload.js";

router.post(
  "/:teamId/background",
  upload.single("background"),
  updateTeamBackground,
);
export default router;
