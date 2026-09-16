import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
export const createTask = async (req, res) => {
  try {
    const { title, projectId } = req.body;

    if (!title || !projectId)
      return res.status(400).json({ message: "Missing fields" });

    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
      include: { team: true },
    });

    if (!project) return res.status(404).json({ message: "Projet not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: project.teamId,
      },
    });

    if (!membership)
      return res.status(403).json({ message: "Not a memeber of this team " });

    const task = await prisma.task.create({
      data: {
        title,
        projectId: Number(projectId),
      },
    });
    await logActivity(req.user.userId, `Created task ${title}`);

    return res.status(201).json({ message: "Task created", task });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error creating task" });
  }
};

export const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
    });
    if (!project) return res.status(404).json({ message: "Project not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: project.teamId,
      },
    });

    if (!membership)
      return res.status(403).json({ message: "Not a member of this team" });

    const tasks = await prisma.task.findMany({
      where: { projectId: Number(projectId) },
    });
    return res.json(tasks);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching tasks" });
  }
};

export const updateTasksStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!status) return res.status(400).json({ message: "Status required" });

    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) return res.status(404).json({ message: "Task not found" });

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
      data: { status },
    });

    await logActivity(req.user.userId, `updated tasks ${taskId} to ${status}`);

    return res.json({ message: "Task Updated", updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Erro updating task" });
  }
};

export const updateTaskTitle = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title } = req.body;
    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { title },
    });
    await logActivity(
      req.user.userId,
      `updated task with id ${taskId} to ${title}`,
    );
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Error updating task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    await prisma.task.delete({
      where: { id: Number(taskId) },
    });
    await logActivity(req.user.userId, `Deleted task ${taskId}`);
    return res.json({ message: "Task delete" });
  } catch (error) {
    return res.status(500).json({ message: "Error deleting task" });
  }
};

export const updateTaskNotes = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { notes } = req.body;
    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      data: { notes },
    });

    res.json(updated);
  } catch (err) {
    console.error("Failed to update tasks notes", err);
    res.status(500).json({ message: "Faile to update task notes" });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const { taskId } = req.params;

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
    if (!task) return res.status(404).json({ message: "Task not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: task.project.teamId,
      },
    });
    if (!membership)
      return res.status(403).json({ message: "Not a member of this team" });
    return res.json(task);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching task" });
  }
};

export const assignTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { userId } = req.body;

    const task = await prisma.task.findUnique({
      where: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) return res.status(404).json({ message: "Task not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId,
        teamId: task.project.teamId,
      },
    });

    if (!membership)
      return res.status(403).json({ message: "User Not in this team" });

    const updated = await prisma.task.update({
      where: { id: Number(taskId) },
      date: { assignedTo: userId },
    });

    await logActivity(
      req.user.userId,
      `Assigned task ${taskId} to user ${userId}`,
    );
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error assigning task" });
  }
};

export const completeTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.task.findUnique({
      wher: { id: Number(taskId) },
      include: { project: true },
    });

    if (!task) return res.status(404).json({ message: "task not found" });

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
      data: { completed: true, status: "completed" },
    });

    await logActivity(req.user.userId, `Complted task ${taskId}`);
  } catch (err) {
    console.error(err);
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
