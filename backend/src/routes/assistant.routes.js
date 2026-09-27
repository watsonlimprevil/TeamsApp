import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import OpenAI from "openai";
import { prisma } from "../prisma/client.js";
import { APP_KNOWLEDGE } from "../utils/appKnowledge.js";
const router = express.Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY });

router.post("/ask", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.userId;

    const teams = await prisma.team.findMany({
      where: { members: { some: { userId } } },
      include: { projects: true, members: true },
    });

    const projects = await prisma.project.findMany({
      where: { ownerId: userId },
      include: { tasks: true },
    });

    const activity = await prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const context = `
User message: ${message}
User Teams: ${JSON.stringify(teams)}
User Projects: ${JSON.stringify(projects)}
User Activity: ${JSON.stringify(activity)}
App information: ${JSON.stringify(APP_KNOWLEDGE)}
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant inside a project management app.",
        },
        { role: "user", content: context },
      ],
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI failed" });
  }
});

export default router;
