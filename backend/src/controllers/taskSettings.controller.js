import { prisma } from "../prisma/client.js";

export const getTaskSettings = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    let settings = await prisma.taskSettings.findUnique({
      where: { workspaceId: Number(workspaceId) },
    });

    if (!settings) {
      settings = await prisma.taskSettings.create({
        data: {
          workspaceId: Number(workspaceId),
        },
      });
    }
    res.json(settings);
  } catch (err) {
    console.error("Ailed to load task settings", err);
    res.status(500).json({ error: "Failed to load task settings" });
  }
};

export const updateTaskSettings = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const updated = await prisma.taskSettings.update({
      where: { workspaceId: Number(workspaceId) },
      data: req.body,
    });

    res.json(updated);
  } catch (err) {
    console.error("Failed to update task settings", err);
    res.status(500).json({ error: "Failed to update task settings" });
  }
};

export const deleteCompletedTasks = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    await prisma.task.deleteMany({
      where: {
        teamId: Number(workspaceId),
        completed: true,
      },
    });
    res.json({ message: "Completed tasks deleted" });
  } catch (err) {
    console.error("Failed to delete completed tasks:", err);
    res.status(500).json({ error: "Failed to delete completed tasks" });
  }
};
