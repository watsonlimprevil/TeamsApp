import { prisma } from "../prisma/client.js";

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

export const getTeamProjects = async (req, res) => {
  try {
    const { teamId } = req.params;

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: Number(teamId),
      },
    });
    if (!membership)
      return res.status(403).json({ message: "Not a member of this team" });

    const projects = await prisma.project.findMany({
      where: { teamId: Number(teamId) },
    });
    return res.json(projects);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching projects" });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
    });

    if (!project) return res.status(404).json({ message: "Project not found" });

    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId: project.teamId,
      },
    });
    if (!membership)
      return res.status(403).json({ message: "Not a member of this team" });

    return res.json(project);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error fetching projects" });
  }
};
