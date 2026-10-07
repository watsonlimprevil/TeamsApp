import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
import cloudinary from "../utils/cloudinary.js";
import logger from "../utils/logger.js";

/* -------------------------------------------------------
   CREATE TEAM
------------------------------------------------------- */
export const createTeam = async (req, res) => {
  const userId = req.user.userId;
  const { name } = req.body;

  logger.info({
    action: "create_team_start",
    userId,
    teamName: name,
    message: `User ${userId} attempting to create team '${name}'`,
  });

  try {
    if (!name) {
      logger.warn({
        action: "create_team_missing_name",
        userId,
        message: "Team name required",
      });
      return res.status(400).json({ message: "Team name required" });
    }

    const team = await prisma.team.create({
      data: { name },
    });

    await prisma.teamMembership.create({
      data: {
        userId,
        teamId: team.id,
        role: "owner",
      },
    });

    logger.info({
      action: "create_team_success",
      userId,
      teamId: team.id,
      message: `Team '${name}' created successfully`,
    });

    await logActivity(userId, `Created team ${name}`);

    return res.status(201).json({ messgae: "Team created", team });
  } catch (err) {
    logger.error({
      action: "create_team_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Error creating team",
    });

    return res.status(500).json({ message: "Error creating team" });
  }
};

/* -------------------------------------------------------
   GET MY TEAMS
------------------------------------------------------- */
export const getMyTeams = async (req, res) => {
  const userId = req.user.userId;

  logger.info({
    action: "get_my_teams_start",
    userId,
    message: `User ${userId} fetching their teams`,
  });

  try {
    const teams = await prisma.teamMembership.findMany({
      where: { userId },
      include: { team: true },
    });

    logger.info({
      action: "get_my_teams_success",
      userId,
      count: teams.length,
      message: `Fetched ${teams.length} teams for user ${userId}`,
    });

    return res.json(
      teams.map((tm) => ({
        id: tm.team.id,
        name: tm.team.name,
        role: tm.role,
      })),
    );
  } catch (err) {
    logger.error({
      action: "get_my_teams_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Error fetching teams",
    });

    return res.status(500).json({ message: "Error fetching teams" });
  }
};

/* -------------------------------------------------------
   GET TEAM BY ID
------------------------------------------------------- */
export const getTeamById = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);

  logger.info({
    action: "get_team_by_id_start",
    userId,
    teamId,
    message: `User ${userId} fetching team ${teamId}`,
  });

  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
          },
        },
        projects: true,
        Task: true,
      },
    });

    if (!team) {
      logger.warn({
        action: "get_team_by_id_not_found",
        userId,
        teamId,
        message: `Team ${teamId} not found`,
      });
      return res.status(404).json({ message: "Team not found" });
    }

    const userMembership = team.members.find((m) => m.userId === userId);

    logger.info({
      action: "get_team_by_id_success",
      userId,
      teamId,
      message: `Team ${teamId} fetched successfully`,
    });

    return res.json({
      id: team.id,
      name: team.name,
      createdAt: team.createdAt,
      role: userMembership?.role || "member",
      memberCount: team.members.length,
      projectCount: team.projects.length,
      taskCount: team.Task.length,
      owner: team.members.find((m) => m.role === "owner")?.user || null,
    });
  } catch (error) {
    logger.error({
      action: "get_team_by_id_error",
      userId,
      teamId,
      error: error.message,
      stack: error.stack,
      message: "Error fetching team",
    });

    return res.status(500).json({ message: "Error fetching team" });
  }
};

/* -------------------------------------------------------
   GET TEAM MEMBERS
------------------------------------------------------- */
export const getTeamMembers = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);

  logger.info({
    action: "get_team_members_start",
    userId,
    teamId,
    message: `User ${userId} fetching members for team ${teamId}`,
  });

  try {
    const members = await prisma.teamMembership.findMany({
      where: { teamId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    logger.info({
      action: "get_team_members_success",
      userId,
      teamId,
      count: members.length,
      message: `Fetched ${members.length} members for team ${teamId}`,
    });

    return res.json(members);
  } catch (error) {
    logger.error({
      action: "get_team_members_error",
      userId,
      teamId,
      error: error.message,
      stack: error.stack,
      message: "Error fetching team members",
    });

    return res.status(500).json({ message: "Error fetching team members" });
  }
};

/* -------------------------------------------------------
   ADD TEAM MEMBER
------------------------------------------------------- */
export const addTeamMember = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);
  const { email, name } = req.body;

  logger.info({
    action: "add_team_member_start",
    userId,
    teamId,
    email,
    name,
    message: `User ${userId} attempting to add member '${email}' to team ${teamId}`,
  });

  try {
    if (!email || !name) {
      logger.warn({
        action: "add_team_member_missing_fields",
        userId,
        teamId,
        message: "Email and name must be provided",
      });
      return res
        .status(400)
        .json({ message: "email and name must be provied" });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      logger.warn({
        action: "add_team_member_user_not_found",
        userId,
        teamId,
        email,
        message: `User with email ${email} not found`,
      });
      return res.status(404).json({ message: "Useer not found" });
    }

    const existing = await prisma.teamMembership.findFirst({
      where: { userId: user.id, teamId },
    });

    if (existing) {
      logger.warn({
        action: "add_team_member_already_exists",
        userId,
        teamId,
        email,
        message: `User ${email} already in team ${teamId}`,
      });
      return res.status(400).json({ message: "user already in team" });
    }

    await prisma.teamMembership.create({
      data: {
        userId: user.id,
        teamId,
        name,
      },
    });

    logger.info({
      action: "add_team_member_success",
      userId,
      teamId,
      newMemberId: user.id,
      message: `User ${email} added to team ${teamId}`,
    });

    return res.status(201).json({ message: "Member added" });
  } catch (error) {
    logger.error({
      action: "add_team_member_error",
      userId,
      teamId,
      error: error.message,
      stack: error.stack,
      message: "Error adding team member",
    });

    return res.status(500).json({ message: "error adding team member" });
  }
};

/* -------------------------------------------------------
   DELETE TEAM
------------------------------------------------------- */
export const deleteTeam = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);

  logger.info({
    action: "delete_team_start",
    userId,
    teamId,
    message: `User ${userId} attempting to delete team ${teamId}`,
  });

  try {
    await prisma.task.deleteMany({ where: { teamId } });
    await prisma.project.deleteMany({ where: { teamId } });
    await prisma.teamMembership.deleteMany({ where: { teamId } });
    await prisma.userTeam.deleteMany({ where: { teamId } });

    await prisma.team.delete({ where: { id: teamId } });

    logger.info({
      action: "delete_team_success",
      userId,
      teamId,
      message: `Team ${teamId} deleted successfully`,
    });

    return res.status(200).json({ message: "Team deleted" });
  } catch (err) {
    logger.error({
      action: "delete_team_error",
      userId,
      teamId,
      error: err.message,
      stack: err.stack,
      message: "Error deleting team",
    });

    return res.status(500).json({ message: "Error deleting team" });
  }
};

/* -------------------------------------------------------
   REMOVE TEAM MEMBER
------------------------------------------------------- */
export const removeTeamMember = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);
  const memberId = Number(req.params.memberId);

  logger.info({
    action: "remove_team_member_start",
    userId,
    teamId,
    memberId,
    message: `User ${userId} attempting to remove member ${memberId} from team ${teamId}`,
  });

  try {
    const membership = await prisma.teamMembership.findUnique({
      where: { id: memberId },
    });

    if (!membership || membership.teamId !== teamId) {
      logger.warn({
        action: "remove_team_member_not_found",
        userId,
        teamId,
        memberId,
        message: `Member ${memberId} not found in team ${teamId}`,
      });
      return res.status(404).json({ message: "Member not found" });
    }

    await prisma.teamMembership.delete({
      where: { id: memberId },
    });

    logger.info({
      action: "remove_team_member_success",
      userId,
      teamId,
      memberId,
      message: `Member ${memberId} removed from team ${teamId}`,
    });

    return res.json({ message: "Member removed" });
  } catch (err) {
    logger.error({
      action: "remove_team_member_error",
      userId,
      teamId,
      memberId,
      error: err.message,
      stack: err.stack,
      message: "Error removing team member",
    });

    return res.status(500).json({ message: "Error removing team member" });
  }
};

/* -------------------------------------------------------
   UPDATE TEAM
------------------------------------------------------- */
export const updateTeam = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);
  const { name } = req.body;

  logger.info({
    action: "update_team_start",
    userId,
    teamId,
    newName: name,
    message: `User ${userId} attempting to update team ${teamId}`,
  });

  try {
    if (!name) {
      logger.warn({
        action: "update_team_missing_name",
        userId,
        teamId,
        message: "Team name required",
      });
      return res.status(400).json({ message: "Team name required" });
    }

    const updated = await prisma.team.update({
      where: { id: teamId },
      data: { name },
    });

    logger.info({
      action: "update_team_success",
      userId,
      teamId,
      message: `Team ${teamId} updated successfully`,
    });

    return res.json(updated);
  } catch (err) {
    logger.error({
      action: "update_team_error",
      userId,
      teamId,
      error: err.message,
      stack: err.stack,
      message: "Error updating team",
    });

    return res.status(500).json({ message: " error updating team" });
  }
};

/* -------------------------------------------------------
   TRANSFER TEAM OWNER
------------------------------------------------------- */
export const transferTeamOwner = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);
  const { newOwnerUserId } = req.body;

  logger.info({
    action: "transfer_team_owner_start",
    userId,
    teamId,
    newOwnerUserId,
    message: `User ${userId} attempting to transfer ownership of team ${teamId}`,
  });

  try {
    const currentOwner = await prisma.teamMembership.findFirst({
      where: { teamId, userId, role: "owner" },
    });

    if (!currentOwner) {
      logger.warn({
        action: "transfer_team_owner_not_owner",
        userId,
        teamId,
        message: "Only owner can transfer ownership",
      });
      return res
        .status(403)
        .json({ message: "Only owner can transfer new ownership" });
    }

    const newOwner = await prisma.teamMembership.findFirst({
      where: { teamId, userId: newOwnerUserId },
    });

    if (!newOwner) {
      logger.warn({
        action: "transfer_team_owner_new_owner_not_found",
        userId,
        teamId,
        newOwnerUserId,
        message: "New owner required",
      });
      return res.status(404).json({ message: "Nw Owener required" });
    }

    await prisma.teamMembership.update({
      where: { id: currentOwner.id },
      data: { role: "member" },
    });

    await prisma.teamMembership.update({
      where: { id: newOwner.id },
      data: { role: "owner" },
    });

    logger.info({
      action: "transfer_team_owner_success",
      userId,
      teamId,
      newOwnerUserId,
      message: `Ownership of team ${teamId} transferred to user ${newOwnerUserId}`,
    });

    return res.json({ message: "Ownership transferred" });
  } catch (err) {
    logger.error({
      action: "transfer_team_owner_error",
      userId,
      teamId,
      newOwnerUserId,
      error: err.message,
      stack: err.stack,
      message: "Error transferring ownership",
    });

    return res.status(500).json({ message: "Error transferring ownership" });
  }
};

/* -------------------------------------------------------
   UPDATE TEAM BACKGROUND
------------------------------------------------------- */
export const updateTeamBackground = async (req, res) => {
  const userId = req.user.userId;
  const teamId = Number(req.params.teamId);

  logger.info({
    action: "update_team_background_start",
    userId,
    teamId,
    message: `User ${userId} attempting to update background for team ${teamId}`,
  });

  try {
    if (!req.file) {
      logger.warn({
        action: "update_team_background_no_file",
        userId,
        teamId,
        message: "No file uploaded",
      });
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await cloudinary.v2.uploader.upload(req.file.path, {
      folder: "team-background",
    });

    const updatedTeam = await prisma.team.update({
      where: { id: teamId },
      data: { backgroundUrl: result.secure_url },
    });

    logger.info({
      action: "update_team_background_success",
      userId,
      teamId,
      backgroundUrl: updatedTeam.backgroundUrl,
      message: `Background updated for team ${teamId}`,
    });

    return res.json({
      message: "Background updated",
      backgroundUrl: updatedTeam.backgroundUrl,
    });
  } catch (err) {
    logger.error({
      action: "update_team_background_error",
      userId,
      teamId,
      error: err.message,
      stack: err.stack,
      message: "Background upload failed",
    });

    return res.status(500).json({ message: "Background upload failed" });
  }
};
