import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createProject,
  getTeamProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createProject);
router.get("/team/:teamId", authMiddleware, getTeamProjects);
router.get("/:projectId", authMiddleware, getProjectById);
router.put("/:projectId", authMiddleware, updateProject);
router.delete("/:projectId", authMiddleware, deleteProject);

export default router;
