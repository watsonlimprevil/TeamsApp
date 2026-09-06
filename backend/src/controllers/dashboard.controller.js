import { prisma } from "../prisma/client.js";

export const detDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    const teams = await prisma.teamMembership.count({
      where: { userId },
    });

    const progress = await prisma.project.count({
      where: { ownerId: userId },
    });

    const tasks = await prisma.task.count({
      where: { ownerId: userId },
    });

    const tasksCompleted = await prisma.task.count({
      where: { ownerId: userId, status: "Done" },
    });
    return res.json({
      teams,
      projects,
      tasks,
      tasksCompleted,
    });
  } catch (error) {
    console.errror(error);
    return res.status(500).json({ message: "Error fetch stats" });
  }
};
