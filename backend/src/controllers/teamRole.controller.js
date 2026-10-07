import { prisma } from "../prisma/client.js";
import logger from "../utils/logger.js";

/* -------------------------------------------------------
   PROMOTE MEMBER
------------------------------------------------------- */
export const promoteMember = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const userId = Number(req.params.userId);

  logger.info({
    action: "promote_member_start",
    teamId,
    userId,
    message: `Promoting user ${userId} in team ${teamId} to admin`,
  });

  try {
    await prisma.teamMembership.updateMany({
      where: { teamId, userId },
      data: { role: "admin" },
    });

    logger.info({
      action: "promote_member_success",
      teamId,
      userId,
      message: `User ${userId} promoted to admin`,
    });

    return res.json({ message: "Member promoted to admin" });
  } catch (err) {
    logger.error({
      action: "promote_member_error",
      teamId,
      userId,
      error: err.message,
      stack: err.stack,
      message: "Error promoting member",
    });

    return res.status(500).json({ message: "Error promoting member" });
  }
};

/* -------------------------------------------------------
   DEMOTE MEMBER
------------------------------------------------------- */
export const demoteMember = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const userId = Number(req.params.userId);

  logger.info({
    action: "demote_member_start",
    teamId,
    userId,
    message: `Demoting user ${userId} in team ${teamId} to member`,
  });

  try {
    await prisma.teamMembership.updateMany({
      where: { teamId, userId },
      data: { role: "member" },
    });

    logger.info({
      action: "demote_member_success",
      teamId,
      userId,
      message: `User ${userId} demoted to member`,
    });

    return res.json({ message: "Admin demoted to member" });
  } catch (err) {
    logger.error({
      action: "demote_member_error",
      teamId,
      userId,
      error: err.message,
      stack: err.stack,
      message: "Error demoting member",
    });

    return res.status(500).json({ message: "Error demoting member" });
  }
};

/* -------------------------------------------------------
   TRANSFER OWNERSHIP
------------------------------------------------------- */
export const transferOwnership = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const newOwnerId = Number(req.params.userId);
  const currentOwnerId = req.user.userId;

  logger.info({
    action: "transfer_ownership_start",
    teamId,
    currentOwnerId,
    newOwnerId,
    message: `User ${currentOwnerId} attempting to transfer ownership to ${newOwnerId}`,
  });

  try {
    await prisma.teamMembership.updateMany({
      where: { teamId, userId: currentOwnerId },
      data: { role: "admin" },
    });

    await prisma.teamMembership.updateMany({
      where: { teamId, userId: newOwnerId },
      data: { role: "owner" },
    });

    logger.info({
      action: "transfer_ownership_success",
      teamId,
      currentOwnerId,
      newOwnerId,
      message: `Ownership transferred from ${currentOwnerId} to ${newOwnerId}`,
    });

    return res.json({ message: "Ownership transferred" });
  } catch (err) {
    logger.error({
      action: "transfer_ownership_error",
      teamId,
      currentOwnerId,
      newOwnerId,
      error: err.message,
      stack: err.stack,
      message: "Error transferring ownership",
    });

    return res.status(500).json({ message: "Error transfering ownership" });
  }
};

/* -------------------------------------------------------
   REMOVE TEAM MEMBER
------------------------------------------------------- */
export const removeTeamMember = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const membershipId = Number(req.params.membershipId);

  logger.info({
    action: "remove_team_member_start",
    teamId,
    membershipId,
    message: `Attempting to remove member ${membershipId} from team ${teamId}`,
  });

  try {
    if (!teamId || !membershipId) {
      logger.warn({
        action: "remove_team_member_invalid_ids",
        teamId,
        membershipId,
        message: "Invalid team or member ID",
      });
      return res.status(400).json({ message: "Invalid team or member ID" });
    }

    const membership = await prisma.teamMembership.findUnique({
      where: { id: membershipId },
      include: { user: true },
    });

    if (!membership) {
      logger.warn({
        action: "remove_team_member_not_found",
        teamId,
        membershipId,
        message: "Member not found",
      });
      return res.status(404).json({ message: "Member not found" });
    }

    if (membership.teamId !== teamId) {
      logger.warn({
        action: "remove_team_member_wrong_team",
        teamId,
        membershipId,
        message: "Member does not belong to this team",
      });
      return res
        .status(403)
        .json({ message: "Member does not belong to this team" });
    }

    if (membership.role === "owner") {
      logger.warn({
        action: "remove_team_member_owner_blocked",
        teamId,
        membershipId,
        message: "Cannot remove the team owner",
      });
      return res.status(400).json({ message: "Cannot remove the team owner" });
    }

    await prisma.teamMembership.delete({
      where: { id: membershipId },
    });

    logger.info({
      action: "remove_team_member_success",
      teamId,
      membershipId,
      message: `Removed ${membership.user.name} from team`,
    });

    return res.json({
      message: `Removed ${membership.user.name} from team`,
      removedMemberId: membershipId,
    });
  } catch (err) {
    logger.error({
      action: "remove_team_member_error",
      teamId,
      membershipId,
      error: err.message,
      stack: err.stack,
      message: "Failed to remove member",
    });

    return res.status(500).json({ message: "Failed to remove member" });
  }
};

/* -------------------------------------------------------
   UPDATE MEMBER ROLE
------------------------------------------------------- */
export const updateMemberRole = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const membershipId = Number(req.params.membershipId);
  const { role } = req.body;

  logger.info({
    action: "update_member_role_start",
    teamId,
    membershipId,
    newRole: role,
    message: `Attempting to update role of member ${membershipId} in team ${teamId}`,
  });

  try {
    if (!["owner", "admin", "member"].includes(role)) {
      logger.warn({
        action: "update_member_role_invalid_role",
        teamId,
        membershipId,
        role,
        message: "Invalid role",
      });
      return res.status(400).json({ message: "Invalid role" });
    }

    const membership = await prisma.teamMembership.findUnique({
      where: { id: membershipId },
    });

    if (!membership) {
      logger.warn({
        action: "update_member_role_not_found",
        teamId,
        membershipId,
        message: "Membership not found",
      });
      return res.status(404).json({ message: "Membership not found" });
    }

    if (membership.teamId !== teamId) {
      logger.warn({
        action: "update_member_role_wrong_team",
        teamId,
        membershipId,
        message: "Member does not belong to this team",
      });
      return res
        .status(403)
        .json({ message: "Member does not belong to this team" });
    }

    await prisma.teamMembership.update({
      where: { id: membershipId },
      data: { role },
    });

    logger.info({
      action: "update_member_role_success",
      teamId,
      membershipId,
      newRole: role,
      message: `Role updated to '${role}' for member ${membershipId}`,
    });

    return res.json({ message: "Role updated" });
  } catch (err) {
    logger.error({
      action: "update_member_role_error",
      teamId,
      membershipId,
      error: err.message,
      stack: err.stack,
      message: "Error updating role",
    });

    return res.status(500).json({ message: "Error updating role" });
  }
};

/* -------------------------------------------------------
   UPDATE MEMBER TITLE
------------------------------------------------------- */
export const updateMemberTitle = async (req, res) => {
  const teamId = Number(req.params.teamId);
  const memberId = Number(req.params.memberId);
  const { title } = req.body;

  logger.info({
    action: "update_member_title_start",
    teamId,
    memberId,
    newTitle: title,
    message: `Attempting to update title of member ${memberId} in team ${teamId}`,
  });

  try {
    const membership = await prisma.teamMembership.findUnique({
      where: { id: memberId },
    });

    if (!membership || membership.teamId !== teamId) {
      logger.warn({
        action: "update_member_title_not_found",
        teamId,
        memberId,
        message: "Member not found",
      });
      return res.status(404).json({ message: "Member not found" });
    }

    await prisma.teamMembership.update({
      where: { id: memberId },
      data: { title },
    });

    logger.info({
      action: "update_member_title_success",
      teamId,
      memberId,
      newTitle: title,
      message: `Title updated for member ${memberId}`,
    });

    return res.json({ message: "Title updated" });
  } catch (err) {
    logger.error({
      action: "update_member_title_error",
      teamId,
      memberId,
      error: err.message,
      stack: err.stack,
      message: "Error updating member title",
    });

    return res.status(500).json({ message: "error updated member title" });
  }
};
