import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTask,
  getProjectTasks,
  updateTasksStatus,
} from "../controllers/task.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTask);
router.get("/project/:projectId", authMiddleware, getProjectTasks);
router.put("/:taskId", authMiddleware, updateTasksStatus);

export default router;
