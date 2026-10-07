import { prisma } from "../prisma/client.js";
import logger from "../utils/logger.js";
import { logActivity } from "../utils/logActivity.js";

/* -------------------------------------------------------
   CREATE PROJECT
------------------------------------------------------- */
export const createProject = async (req, res) => {
  const userId = req.user.userId;
  const { name, teamId } = req.body;

  logger.info({
    action: "create_project_start",
    userId,
    teamId,
    projectName: name,
    message: `User ${userId} attempting to create project '${name}' in team ${teamId}`,
  });

  try {
    if (!name || !teamId) {
      logger.warn({
        action: "create_project_missing_fields",
        userId,
        teamId,
        message: "Missing fields for project creation",
      });
      return res.status(400).json({ message: "Missing fields" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: { userId, teamId: Number(teamId) },
    });

    if (!membership) {
      logger.warn({
        action: "create_project_not_team_member",
        userId,
        teamId,
        message: `User ${userId} is not a member of team ${teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    const project = await prisma.project.create({
      data: {
        name,
        teamId: Number(teamId),
        ownerId: userId,
      },
    });

    logger.info({
      action: "create_project_success",
      userId,
      teamId,
      projectId: project.id,
      message: `Project '${name}' created successfully by user ${userId}`,
    });

    await logActivity(userId, `Created project: ${name}`);

    return res.status(201).json({ message: "Project created", project });
  } catch (err) {
    logger.error({
      action: "create_project_error",
      userId,
      teamId,
      error: err.message,
      stack: err.stack,
      message: `Error creating project for user ${userId}`,
    });

    return res.status(500).json({ message: "Error creating project" });
  }
};

/* -------------------------------------------------------
   GET TEAM PROJECTS
------------------------------------------------------- */
export const getTeamProjects = async (req, res) => {
  const userId = req.user.userId;
  const { teamId } = req.params;

  logger.info({
    action: "get_projects_start",
    userId,
    teamId,
    message: `User ${userId} attempting to get projects for team '${teamId}'`,
  });

  try {
    const membership = await prisma.teamMembership.findFirst({
      where: { userId, teamId: Number(teamId) },
    });

    if (!membership) {
      logger.warn({
        action: "get_projects_not_team_member",
        userId,
        teamId,
        message: `User ${userId} is not a member of team ${teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    const projects = await prisma.project.findMany({
      where: { teamId: Number(teamId) },
    });

    logger.info({
      action: "get_projects_success",
      userId,
      teamId,
      count: projects.length,
      message: `Fetched ${projects.length} projects for team ${teamId}`,
    });

    return res.json(projects);
  } catch (err) {
    logger.error({
      action: "get_projects_error",
      userId,
      teamId,
      error: err.message,
      stack: err.stack,
      message: `Error fetching projects for team ${teamId}`,
    });

    return res.status(500).json({ message: "Error fetching projects" });
  }
};

/* -------------------------------------------------------
   GET PROJECT BY ID
------------------------------------------------------- */
export const getProjectById = async (req, res) => {
  const userId = req.user.userId;
  const { projectId } = req.params;

  logger.info({
    action: "get_project_by_id_start",
    userId,
    projectId,
    message: `User ${userId} attempting to fetch project ${projectId}`,
  });

  try {
    const project = await prisma.project.findUnique({
      where: { id: Number(projectId) },
    });

    if (!project) {
      logger.warn({
        action: "get_project_by_id_not_found",
        userId,
        projectId,
        message: `Project ${projectId} not found`,
      });
      return res.status(404).json({ message: "Project not found" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: { userId, teamId: project.teamId },
    });

    if (!membership) {
      logger.warn({
        action: "get_project_by_id_not_team_member",
        userId,
        projectId,
        teamId: project.teamId,
        message: `User ${userId} is not a member of team ${project.teamId}`,
      });
      return res.status(403).json({ message: "Not a member of this team" });
    }

    logger.info({
      action: "get_project_by_id_success",
      userId,
      projectId,
      message: `Project ${projectId} fetched successfully`,
    });

    return res.json(project);
  } catch (error) {
    logger.error({
      action: "get_project_by_id_error",
      userId,
      projectId,
      error: error.message,
      stack: error.stack,
      message: `Error fetching project ${projectId}`,
    });

    return res.status(500).json({ message: "Error fetching project" });
  }
};

/* -------------------------------------------------------
   UPDATE PROJECT
------------------------------------------------------- */
export const updateProject = async (req, res) => {
  const userId = req.user.userId;
  const { projectId } = req.params;
  const { name, description } = req.body;

  logger.info({
    action: "update_project_start",
    userId,
    projectId,
    message: `User ${userId} attempting to update project ${projectId}`,
  });

  try {
    const updated = await prisma.project.update({
      where: { id: Number(projectId) },
      data: { name, description },
    });

    logger.info({
      action: "update_project_success",
      userId,
      projectId,
      message: `Project ${projectId} updated successfully`,
    });

    await logActivity(userId, `Renamed project ${projectId} to ${name}`);

    return res.json(updated);
  } catch (error) {
    logger.error({
      action: "update_project_error",
      userId,
      projectId,
      error: error.message,
      stack: error.stack,
      message: `Error updating project ${projectId}`,
    });

    return res.status(500).json({ message: "Error updating project" });
  }
};

/* -------------------------------------------------------
   DELETE PROJECT
------------------------------------------------------- */
export const deleteProject = async (req, res) => {
  const userId = req.user.userId;
  const { projectId } = req.params;

  logger.info({
    action: "delete_project_start",
    userId,
    projectId,
    message: `User ${userId} attempting to delete project ${projectId}`,
  });

  try {
    await prisma.task.deleteMany({
      where: { projectId: Number(projectId) },
    });

    await prisma.project.delete({
      where: { id: Number(projectId) },
    });

    logger.info({
      action: "delete_project_success",
      userId,
      projectId,
      message: `Project ${projectId} deleted successfully`,
    });

    await logActivity(userId, `Deleted project ${projectId}`);

    return res.json({ message: "Project deleted" });
  } catch (err) {
    logger.error({
      action: "delete_project_error",
      userId,
      projectId,
      error: err.message,
      stack: err.stack,
      message: `Error deleting project ${projectId}`,
    });

    return res.status(500).json({ message: "Error deleting project" });
  }
};

/* -------------------------------------------------------
   GET MY PROJECTS
------------------------------------------------------- */
export const getMyProjects = async (req, res) => {
  const userId = req.user.userId;

  logger.info({
    action: "get_my_projects_start",
    userId,
    message: `User ${userId} fetching all owned + team projects`,
  });

  try {
    const owned = await prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    });

    const memberships = await prisma.teamMembership.findMany({
      where: { userId },
      select: { teamId: true },
    });

    const teamIds = memberships.map((m) => m.teamId);

    const teamProjects = await prisma.project.findMany({
      where: { teamId: { in: teamIds } },
      orderBy: { createdAt: "desc" },
    });

    const allProjects = [...owned, ...teamProjects].filter(
      (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx,
    );

    logger.info({
      action: "get_my_projects_success",
      userId,
      count: allProjects.length,
      message: `Fetched ${allProjects.length} total projects for user ${userId}`,
    });

    return res.json(allProjects);
  } catch (err) {
    logger.error({
      action: "get_my_projects_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: `Error fetching projects for user ${userId}`,
    });

    return res.status(500).json({ message: "Error fetching Projects" });
  }
};

/* -------------------------------------------------------
   GET PROJECT SETTINGS
------------------------------------------------------- */
export const getProjectSettings = async (req, res) => {
  const userId = req.user.userId;
  const { workspaceId } = req.params;

  logger.info({
    action: "get_project_settings_start",
    userId,
    workspaceId,
    message: `User ${userId} fetching settings for workspace ${workspaceId}`,
  });

  try {
    let settings = await prisma.projectSettings.findUnique({
      where: { workspaceId: Number(workspaceId) },
    });

    if (!settings) {
      logger.warn({
        action: "get_project_settings_not_found",
        userId,
        workspaceId,
        message: `Settings not found for workspace ${workspaceId}, creating default`,
      });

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

    logger.info({
      action: "get_project_settings_success",
      userId,
      workspaceId,
      message: `Loaded settings for workspace ${workspaceId}`,
    });

    res.json(settings);
  } catch (err) {
    logger.error({
      action: "get_project_settings_error",
      userId,
      workspaceId,
      error: err.message,
      stack: err.stack,
      message: `Failed to load project settings for workspace ${workspaceId}`,
    });

    res.status(500).json({ error: "Failed to load project settings" });
  }
};

/* -------------------------------------------------------
   UPDATE PROJECT SETTINGS
------------------------------------------------------- */
export const updateProjectSettings = async (req, res) => {
  const userId = req.user.userId;
  const { workspaceId } = req.params;

  logger.info({
    action: "update_project_settings_start",
    userId,
    workspaceId,
    message: `User ${userId} updating settings for workspace ${workspaceId}`,
  });

  try {
    const updated = await prisma.projectSettings.update({
      where: { workspaceId: Number(workspaceId) },
      data: req.body,
    });

    logger.info({
      action: "update_project_settings_success",
      userId,
      workspaceId,
      message: `Updated settings for workspace ${workspaceId}`,
    });

    res.json(updated);
  } catch (err) {
    logger.error({
      action: "update_project_settings_error",
      userId,
      workspaceId,
      error: err.message,
      stack: err.stack,
      message: `Failed to update project settings for workspace ${workspaceId}`,
    });

    res.status(500).json({ error: "Failed to update project settings" });
  }
};
