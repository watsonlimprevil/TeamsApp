import { prisma } from "../prisma/client.js";

export const getMyActivity = async (req, res) => {
  try {
    const userId = req.user.userId;

    const activity = await prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return res.json(activity);
  } catch (err) {
    console.error("Error fetching activity:", err);
    return res.status(500).json({ message: "Error fetching activity" });
  }
};
