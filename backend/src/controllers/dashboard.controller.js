import { prisma } from "../prisma/client.js";

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const team = await prisma.teamMembership.count({
      where: { userId },
    });

    const projects = await prisma.project.count({
      where: { ownerId: userId },
    });

    const tasks = await prisma.task.count({
      where: {
        project: {
          ownerId: userId,
        },
      },
    });

    const tasksCompleted = await prisma.task.count({
      where: {
        project: {
          ownerId: userId,
        },
        status: "done", // 👈 THIS FIXES YOUR DASHBOARD
      },
    });

    return res.json({
      team,
      projects,
      tasks,
      tasksCompleted,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error fetch stats" });
  }
};
