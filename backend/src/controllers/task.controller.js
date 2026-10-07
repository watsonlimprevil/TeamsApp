import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
import logger from "../utils/logger.js";
export const createTask = async (req, res) => {
  const userId = req.user.userId;
  const { title, projectId } = req.body;

  logger.info({
    action: "create_task_start",
    userId,
    projectId,
    title,
    message: `User ${userId} attempting to create task '${title}' in project ${projectId}`,
  });

  try {
    if (!title || !projectId) {
      logger.warn({
        action: "create_task_missing_fields",
        userId,
        message: "Missing fields for task creation",
      });
      return res.status(400).json({ message: "Missing fields" });
    }

    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
      include: { team: true },
    });

    if (!project) {
      logger.warn({
        action: "create_task_project_not_found",
        userId,
        projectId,
        message: `Project ${projectId} not found`,
      });
      return res.status(404).json({ message: "Projet not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "create_task_not_team_member",
        userId,
        teamId: project.teamId,
        message: `User ${userId} is not a member of team ${project.teamId}`,
      });
      return res.status(403).json({ message: "Not a memeber of this team " });
    }

    const task = await prisma.task.create({
      data: {
        title,
        projectId: Number(projectId),
      },
    });

    logger.info({
      action: "create_task_success",
      userId,
      projectId,
      taskId: task.id,
      message: `Task '${title}' created successfully`,
    });

    await logActivity(userId, `Created task ${title}`);

    return res.status(201).json({ message: "Task created", task });
  } catch (err) {
    logger.error({
      action: "create_task_error",
      userId,
      projectId,
      error: err.message,
      stack: err.stack,
      message: "Error creating task",
    });

    return res.status(500).json({ message: "Error creating task" });
  }
};

export const getProjectTasks = async (req, res) => {
  const userId = req.user.userId;
  const { projectId } = req.params;

  logger.info({
    action: "get_project_tasks_start",
    userId,
    projectId,
    message: `User ${userId} fetching tasks for project ${projectId}`,
  });

  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
    });

    if (!project) {
      logger.warn({
        action: "get_project_tasks_project_not_found",
        userId,
        projectId,
        message: `Project ${projectId} not found`,
      });
      return res.status(404).json({ message: "Project not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "get_project_tasks_not_team_member",
        userId,
        teamId: project.teamId,
        message: `User ${userId} is not a member of team ${project.teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    const tasks = await prisma.task.findMany({
      where: { projectId: Number(projectId) },
    });

    logger.info({
      action: "get_project_tasks_success",
      userId,
      projectId,
      count: tasks.length,
      message: `Fetched ${tasks.length} tasks for project ${projectId}`,
    });

    return res.json(tasks);
  } catch (err) {
    logger.error({
      action: "get_project_tasks_error",
      userId,
      projectId,
      error: err.message,
      stack: err.stack,
      message: "Error fetching tasks",
    });

    return res.status(500).json({ message: "Error fetching tasks" });
  }
};

/* -------------------------------------------------------
   UPDATE TASK STATUS
------------------------------------------------------- */
export const updateTasksStatus = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  const { status } = req.body;

  logger.info({
    action: "update_task_status_start",
    userId,
    taskId,
    status,
    message: `User ${userId} attempting to update task ${taskId} status to '${status}'`,
  });

  try {
    if (!status) {
      logger.warn({
        action: "update_task_status_missing_status",
        userId,
        taskId,
        message: "Status missing",
      });
      return res.status(400).json({ message: "Status required" });
    }

    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) {
      logger.warn({
        action: "update_task_status_not_found",
        userId,
        taskId,
        message: `Task ${taskId} not found`,
      });
      return res.status(404).json({ message: "Task not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: task.project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "update_task_status_not_team_member",
        userId,
        teamId: task.project.teamId,
        message: `User ${userId} is not a member of team ${task.project.teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { status },
    });

    logger.info({
      action: "update_task_status_success",
      userId,
      taskId,
      status,
      message: `Task ${taskId} updated to status '${status}'`,
    });

    await logActivity(userId, `updated tasks ${taskId} to ${status}`);

    return res.json({ message: "Task Updated", updated });
  } catch (err) {
    logger.error({
      action: "update_task_status_error",
      userId,
      taskId,
      error: err.message,
      stack: err.stack,
      message: "Error updating task status",
    });

    return res.status(500).json({ message: "Erro updating task" });
  }
};
export const updateTaskTitle = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  const { title } = req.body;

  logger.info({
    action: "update_task_title_start",
    userId,
    taskId,
    title,
    message: `User ${userId} updating title of task ${taskId}`,
  });

  try {
    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { title },
    });

    logger.info({
      action: "update_task_title_success",
      userId,
      taskId,
      title,
      message: `Task ${taskId} title updated to '${title}'`,
    });

    await logActivity(userId, `updated task with id ${taskId} to ${title}`);

    return res.json(updated);
  } catch (error) {
    logger.error({
      action: "update_task_title_error",
      userId,
      taskId,
      error: error.message,
      stack: error.stack,
      message: "Error updating task title",
    });

    return res.status(500).json({ message: "Error updating task" });
  }
};

/* -------------------------------------------------------
   DELETE TASK
------------------------------------------------------- */
export const deleteTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;

  logger.info({
    action: "delete_task_start",
    userId,
    taskId,
    message: `User ${userId} attempting to delete task ${taskId}`,
  });

  try {
    await prisma.task.delete({
      where: { id: Number(taskId) },
    });

    logger.info({
      action: "delete_task_success",
      userId,
      taskId,
      message: `Task ${taskId} deleted successfully`,
    });

    await logActivity(userId, `Deleted task ${taskId}`);

    return res.json({ message: "Task delete" });
  } catch (error) {
    logger.error({
      action: "delete_task_error",
      userId,
      taskId,
      error: error.message,
      stack: error.stack,
      message: "Error deleting task",
    });

    return res.status(500).json({ message: "Error deleting task" });
  }
};

export const updateTaskNotes = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  const { notes } = req.body;

  logger.info({
    action: "update_task_notes_start",
    userId,
    taskId,
    message: `User ${userId} updating notes for task ${taskId}`,
  });

  try {
    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { notes },
    });

    logger.info({
      action: "update_task_notes_success",
      userId,
      taskId,
      message: `Notes updated for task ${taskId}`,
    });

    res.json(updated);
  } catch (err) {
    logger.error({
      action: "update_task_notes_error",
      userId,
      taskId,
      error: err.message,
      stack: err.stack,
      message: "Failed to update task notes",
    });

    res.status(500).json({ message: "Faile to update task notes" });
  }
};

/* -------------------------------------------------------
   GET TASK BY ID
------------------------------------------------------- */
export const getTaskById = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;

  logger.info({
    action: "get_task_by_id_start",
    userId,
    taskId,
    message: `User ${userId} fetching task ${taskId}`,
  });

  try {
    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: {
        assigned: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        project: true,
      },
    });

    if (!task) {
      logger.warn({
        action: "get_task_by_id_not_found",
        userId,
        taskId,
        message: `Task ${taskId} not found`,
      });
      return res.status(404).json({ message: "Task not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: task.project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "get_task_by_id_not_team_member",
        userId,
        taskId,
        teamId: task.project.teamId,
        message: `User ${userId} is not a member of team ${task.project.teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    logger.info({
      action: "get_task_by_id_success",
      userId,
      taskId,
      message: `Task ${taskId} fetched successfully`,
    });

    return res.json(task);
  } catch (err) {
    logger.error({
      action: "get_task_by_id_error",
      userId,
      taskId,
      error: err.message,
      stack: err.stack,
      message: "Error fetching task",
    });

    return res.status(500).json({ message: "Error fetching task" });
  }
};

export const assignTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  const { userId: assignedUserId } = req.body;

  logger.info({
    action: "assign_task_start",
    userId,
    taskId,
    assignedUserId,
    message: `User ${userId} attempting to assign task ${taskId} to user ${assignedUserId}`,
  });

  try {
    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) {
      logger.warn({
        action: "assign_task_not_found",
        userId,
        taskId,
        message: `Task ${taskId} not found`,
      });
      return res.status(404).json({ message: "Task not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: assignedUserId,
        teamId: task.project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "assign_task_not_team_member",
        userId,
        assignedUserId,
        teamId: task.project.teamId,
        message: `User ${assignedUserId} is not a member of team ${task.project.teamId}`,
      });
      return res.status(403).json({ message: "User Not in this team" });
    }

    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { assignedTo: assignedUserId },
    });

    logger.info({
      action: "assign_task_success",
      userId,
      taskId,
      assignedUserId,
      message: `Task ${taskId} assigned to user ${assignedUserId}`,
    });

    await logActivity(
      userId,
      `Assigned task ${taskId} to user ${assignedUserId}`,
    );

    return res.json(updated);
  } catch (err) {
    logger.error({
      action: "assign_task_error",
      userId,
      taskId,
      assignedUserId,
      error: err.message,
      stack: err.stack,
      message: "Error assigning task",
    });

    return res.status(500).json({ message: "Error assigning task" });
  }
};

/* -------------------------------------------------------
   COMPLETE TASK
------------------------------------------------------- */
export const completeTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;

  logger.info({
    action: "complete_task_start",
    userId,
    taskId,
    message: `User ${userId} attempting to complete task ${taskId}`,
  });

  try {
    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) {
      logger.warn({
        action: "complete_task_not_found",
        userId,
        taskId,
        message: `Task ${taskId} not found`,
      });
      return res.status(404).json({ message: "task not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: task.project.teamId,
      },
    });

    if (!membership) {
      logger.warn({
        action: "complete_task_not_team_member",
        userId,
        taskId,
        teamId: task.project.teamId,
        message: `User ${userId} is not a member of team ${task.project.teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { completed: true, status: "completed" },
    });

    logger.info({
      action: "complete_task_success",
      userId,
      taskId,
      message: `Task ${taskId} marked as completed`,
    });

    await logActivity(userId, `Complted task ${taskId}`);

    return res.json(updated);
  } catch (err) {
    logger.error({
      action: "complete_task_error",
      userId,
      taskId,
      error: err.message,
      stack: err.stack,
      message: "Error completing task",
    });

    return res.status(500).json({ message: "Error completing tasks" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, dueDate } = req.body;
    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });
    if (!task) return req.status(404).json({ message: "Task not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: task.project.teamId,
      },
    });
    if (!membership)
      return res.status(403).json({ message: "Not a member of this team" });

    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    await logActivity(
      req.user.userId,
      `Updated task ${taskId} (title/description/dueDate)`,
    );
    return res.json(updated);
  } catch (err) {
    console.error("Failed to update  task:", err);
    return res.status(500).json({ message: "Error updating tasks" });
  }
};
