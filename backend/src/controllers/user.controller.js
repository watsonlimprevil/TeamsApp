import { prisma } from "../prisma/client.js";

export async function getProfile(req, res) {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
      },
    });

    res.json(user);
  } catch (err) {
    console.error("Failed to load profile:", err);
    res.status(500).json({ error: "Failed to load profile" });
  }
}

export async function updateProfile(req, res) {
  try {
    const userId = req.user.userId; // FIXED
    const { name, email, avatarUrl } = req.body;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { name, email, avatarUrl },
    });

    res.json(updated);
  } catch (err) {
    console.error("Failed to update profile:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
}
