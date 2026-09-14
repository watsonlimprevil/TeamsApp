import express from "express";
import { authMiddleware } from "../middleware/auth.js";

import {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTasksStatus,
  updateTaskTitle,
  assignTask,
  completeTask,
  deleteTask,
  updateTaskNotes,
} from "../controllers/task.controller.js";

const router = express.Router();

/**
 * Base endpoint: /task
 * Example: POST /task/
 */

// Create a task
router.post("/", authMiddleware, createTask);

// Get all tasks for a project
router.get("/project/:projectId", authMiddleware, getProjectTasks);

// Get a single task by ID
router.get("/:taskId", authMiddleware, getTaskById);

// Update task status (pending → in-progress → completed)
router.put("/:taskId/status", authMiddleware, updateTasksStatus);

// Update task title
router.put("/:taskId", authMiddleware, updateTaskTitle);

// Assign a task to a user
router.put("/:taskId/assign", authMiddleware, assignTask);

// Mark a task as completed
router.put("/:taskId/complete", authMiddleware, completeTask);

// Delete a task
router.delete("/:taskId", authMiddleware, deleteTask);

// Update task notes (deep nested route)
router.put(
  "/teams/:teamId/projects/:projectId/tasks/:taskId/notes",
  authMiddleware,
  updateTaskNotes,
);

export default router;
