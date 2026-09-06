import { prisma } from "../prisma/client.js";

export const createTeam = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) return res.status(400).json({ message: "Team name required" });

    const team = await prisma.team.create({
      data: { name },
    });
    await prisma.teamMembership.create({
      data: {
        userId: req.user.userId,
        teamId: team.id,
      },
    });
    return res.status(201).json({ messgae: "Team created", team });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error creating team" });
  }
};

export const getMyTeams = async (req, res) => {
  try {
    const teams = await prisma.teamMembership.findMany({
      where: { userId: req.user.userId },
      include: {
        team: true,
      },
    });

    return res.json(teams.map((t) => t.team));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching teams" });
  }
};
