import express from "express";
import { authMiddleware } from "../middleware/auth";
import OpenAI from "openai";
import { prisma } from "../prisma/client.js";

const router = express.Router();

const openai = new OpenAI({ apikey: process.env.OPENAI_KEY });

router.post("/ask", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.userId;

    const teams = await prisma.team.findMany({
      where: { members: { some: { userId } } },
      include: { projects: true, members: true },
    });

    const projects = await prisma.project.findMany({
      where: { userId },
      include: { tasks: true },
    });

    const activity = prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    const context = `
        User message : ${message}  
        User Teams : ${JSON.stringify(teams)} 
        User Projects : ${JSON.stringify(projects)} 
        User Activity: ${JSON.stringify(activity)}`;

    const completion = await openai.chat.completion.create({
      model: "gpt-40-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant inside a project management app",
        },
        { role: "user", content: context },
      ],
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    req.statusCode(500).json({ message: "AI failed" });
  }
});

export default router;
