import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createProject,
  getTeamProjects,
} from "../controllers/project.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createProject);
router.get("/team/:teamId", authMiddleware, getTeamProjects);

export default router;
