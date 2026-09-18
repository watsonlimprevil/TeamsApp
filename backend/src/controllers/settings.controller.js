import { prisma } from "../prisma/client.js";

export const getGlobalSettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { preferences: true },
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      profile: {
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
      preferences: user.preferences || {},
      notification: user.preferences?.notifications || {},
      aiSettings: user.preferences?.aiSettings || {},
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch settings" });
  }
};

export const updateGlobalSettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { profile, preferences, notifications, aiSettings } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: {
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
      },
    });

    await prisma.userPreferences.upsert({
      where: { userId },
      update: { preferences, notifications, aiSettings },
      create: { userId, preferences, notifications, aiSettings },
    });
    res.json({ message: "Setting updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update settings" });
  }
};
