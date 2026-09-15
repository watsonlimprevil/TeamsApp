import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createProject,
  getTeamProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getMyProjects,
  getProjectSettings,
  updateProjectSettings,
} from "../controllers/project.controller.js";

const router = express.Router();
router.get("/my", authMiddleware, getMyProjects);
router.post("/", authMiddleware, createProject);
router.get("/team/:teamId", authMiddleware, getTeamProjects);
router.get("/:projectId", authMiddleware, getProjectById);
router.put("/:projectId", authMiddleware, updateProject);
router.delete("/:projectId", authMiddleware, deleteProject);
router.get("/settings/:workspaceId", authMiddleware, getProjectSettings);
router.put("/settings/:workspaceId", authMiddleware, updateProjectSettings);

export default router;
