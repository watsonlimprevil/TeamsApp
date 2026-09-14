import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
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
    console.log("USER ID:", req.user.userId);

    await logActivity(req.user.userId, `Created project: ${name}`);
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

export const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description } = req.body;
    const updated = await prisma.project.update({
      where: { id: Number(projectId) },
      data: { name, description },
    });
    await logActivity(
      req.user.userId,
      `Rename project with id :${projectId} to ${name}`,
    );
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "error uppdating project" });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    await prisma.task.deleteMany({
      where: { projectId: Number(projectId) },
    });
    await prisma.project.delete({
      where: { id: Number(projectId) },
    });
    await logActivity(req.user.userId, `Deleted project:${projectId}`);
    return res.json({ message: "Project deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Error deleting project" });
  }
};

export const getMyProjects = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Projects the user owns
    const owned = await prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    });

    // Teams the user belongs to
    const memberships = await prisma.teamMembership.findMany({
      where: { userId },
      select: { teamId: true },
    });

    const teamIds = memberships.map((m) => m.teamId);

    // Projects from those teams
    const teamProjects = await prisma.project.findMany({
      where: { teamId: { in: teamIds } },
      orderBy: { createdAt: "desc" },
    });

    // Merge + dedupe
    const allProjects = [...owned, ...teamProjects].filter(
      (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx,
    );

    return res.json(allProjects);
  } catch (err) {
    console.error("Error fetching user Projects", err);
    return res.status(500).json({ message: "Error fetching Projects" });
  }
};

export const getProjectSettings = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    let settings = await prisma.projectSettings.findUnique({
      where: { workspaceId: Number(workspaceId) },
    });

    if (!settings) {
      settings = await prisma.projectSettings.create({
        data: {
          workspaceId: Number(workspaceId),
          templates: [],
          permissions: {
            create: "everyone",
            delete: "owner",
            edit: "admins",
          },
        },
      });
    }
    res.json(settings);
  } catch (err) {
    console.error("Failed to load projects settings", err);
    res.status(500).json({ error: "Faile to load project settings" });
  }
};

export const updateProjectSettings = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const updated = await prisma.projectSettings.update({
      where: { workspaceId: Number(workspaceId) },
      data: req.body,
    });
    res.json(updated);
  } catch (err) {
    console.error("Failed to update project settings", err);
    res.status(500).json({ error: "Failed to update project settings" });
  }
};
