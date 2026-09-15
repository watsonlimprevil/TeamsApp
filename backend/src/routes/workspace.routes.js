import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { requireTeamOwner } from "../middleware/teamRoles.js";
import {
  getWorkspaceOverview,
  updateWorkspaceSettings,
  getWorkspaceMembers,
  getWorkspaceProjects,
  leaveWorkspace,
  transferWorkspaceOwnership,
  deleteWorkspace,
  deleteAllTasks,
  resetWorkspace,
  deleteAllProjects,
  inviteMember,
  removeWorkspaceMember,
} from "../controllers/workspace.controller.js";

const router = express.Router();
router.post("/:workspaceId/invite", authMiddleware, inviteMember);
router.get("/:teamId/overview", authMiddleware, getWorkspaceOverview);

router.put("/:teamId/settings", authMiddleware, updateWorkspaceSettings);

router.get("/:teamId/members", authMiddleware, getWorkspaceMembers);

router.get("/:teamId/projects", authMiddleware, getWorkspaceProjects);
router.delete("/:teamId/leave", authMiddleware, leaveWorkspace);

router.patch(
  "/:teamId/transfer/:userId",
  authMiddleware,
  requireTeamOwner,
  transferWorkspaceOwnership,
);
router.delete(
  "/:workspaceId/members/:userId",
  authMiddleware,
  requireTeamOwner,
  removeWorkspaceMember,
);

router.delete("/:workspaceId/reset", authMiddleware, resetWorkspace);
router.delete("/projects/all/:workspaceId", authMiddleware, deleteAllProjects);
router.delete("/tasks/all/:workspaceId", authMiddleware, deleteAllTasks);

router.delete("/:teamId", authMiddleware, requireTeamOwner, deleteWorkspace);

export default router;
