import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  getTaskSettings,
  updateTaskSettings,
  deleteCompletedTasks,
} from "../controllers/taskSettings.controller.js";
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
  updateTask,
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

router.get("/settings/:workspaceId", authMiddleware, getTaskSettings);
// Get a single task by ID
router.get("/:taskId", authMiddleware, getTaskById);

// Update task status (pending → in-progress → completed)
router.put("/:taskId/status", authMiddleware, updateTasksStatus);

router.put("/settings/:workspaceId", authMiddleware, updateTaskSettings);
// Update task title
router.put("/:taskId", authMiddleware, updateTaskTitle);

router.put("/:taskId/update", authMiddleware, updateTask);
// Assign a task to a user
router.put("/:taskId/assign", authMiddleware, assignTask);

// Mark a task as completed
router.put("/:taskId/complete", authMiddleware, completeTask);

// Delete a task
router.delete("/:taskId", authMiddleware, deleteTask);

router.delete("/completed/:workspaceId", authMiddleware, deleteCompletedTasks);
// Update task notes (deep nested route)
router.put(
  "/teams/:teamId/projects/:projectId/tasks/:taskId/notes",
  authMiddleware,
  updateTaskNotes,
);

export default router;
