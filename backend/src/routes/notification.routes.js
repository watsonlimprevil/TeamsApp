import express from "express";
import { prisma } from "../prisma/client.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/notifications", authMiddleware, async (req, res) => {
  try {
    const notifications = prisma.notification.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(notifications);
  } catch (err) {
    console.error("Failed to load notifications:", err);
    res.status(500).json({ error: "Failed to load notificatins" });
  }
});

router.post("/notifications/:id/read", authMiddleware, async (req, res) => {
  try {
    await prisma.notification.update({
      where: { id: Number(req.params.id) },
      data: { read: true },
    });
    res.json({ success: true });
  } catch (err) {
    console.error("Failed ti mark notifications as read:", err);
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
});

export default router;
