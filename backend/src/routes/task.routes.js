import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  createTask,
  getProjectTasks,
  updateTasksStatus,
  updateTaskTitle,
  deleteTask,
  updateTaskNotes,
} from "../controllers/task.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTask);
router.get("/project/:projectId", authMiddleware, getProjectTasks);
router.put("/:taskId/status", authMiddleware, updateTasksStatus);
router.delete("/:taskId", authMiddleware, deleteTask);
router.put(
  "/teams/:teamId/projects/:projectId/tasks/:taskId/notes",
  authMiddleware,
  updateTaskNotes,
);

router.put("/:taskId", authMiddleware, updateTaskTitle);

export default router;
