import { prisma } from "../../client";

export const createProject = async (req, res) => {
  try {
    const { name, teamId } = req.body;
    if (!name || !teamId)
      return res.status(400).json({ message: "Missing fields" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: Number(teamId),
      },
    });
    if (!membership)
      return res.status(403).json({ message: "Not a number of this team" });

    const project = await prisma.project.create({
      data: {
        name,
        teamId: Number(teamId),
        ownerId: req.user.userId,
      },
    });
    return res.status(201).json({ message: "Project created", project });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error creating project" });
  }
};
