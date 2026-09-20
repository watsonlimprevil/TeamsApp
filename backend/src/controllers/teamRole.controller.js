import { prisma } from "../prisma/client.js";

export const promoteMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const userId = Number(req.params.userId);
    await prisma.teamMembership.updateMany({
      where: { teamId, userId },
      data: { role: "admin" },
    });

    return res.json({ message: "Member promoted to admin" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error promoting member" });
  }
};

export const demoteMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const userId = Number(req.params.userId);

    await prisma.teamMembership.updateMany({
      where: { teamId, userId },
      data: { role: "member" },
    });
    return res.json({ message: "Admin demoted to member" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error demoting member" });
  }
};

export const transferOwnership = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const newOwnerId = Number(req.params.userId);
    const currentOwnerId = req.user.userId;

    await prisma.teamMembership.updateMany({
      where: { teamId, userId: currentOwnerId },
      data: { role: "admin" },
    });

    await prisma.teamMembership.updateMany({
      where: { teamId, userId: newOwnerId },
      data: { role: "owner" },
    });
    return res.json({ message: "Ownership transferred" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error transfering ownership" });
  }
};

export const removeTeamMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const membershipId = Number(req.params.membershipId);

    if (!teamId || !membershipId) {
      return res.status(400).json({ message: "Invalid team or member ID" });
    }

    // Find membership entry
    const membership = await prisma.teamMembership.findUnique({
      where: { id: membershipId },
      include: { user: true },
    });

    if (!membership) {
      return res.status(404).json({ message: "Member not found" });
    }

    if (membership.teamId !== teamId) {
      return res
        .status(403)
        .json({ message: "Member does not belong to this team" });
    }

    // Prevent removing owner
    if (membership.role === "owner") {
      return res.status(400).json({ message: "Cannot remove the team owner" });
    }

    // Delete membership
    await prisma.teamMembership.delete({
      where: { id: membershipId },
    });

    return res.json({
      message: `Removed ${membership.user.name} from team`,
      removedMemberId: membershipId,
    });
  } catch (err) {
    console.error("Failed to remove member:", err);
    return res.status(500).json({ message: "Failed to remove member" });
  }
};

// PUT /teams/:teamId/members/:memberId
export const updateMemberRole = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const membershipId = Number(req.params.membershipId);
    const { role } = req.body;

    if (!["owner", "admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Find membership entry
    const membership = await prisma.teamMembership.findUnique({
      where: { id: membershipId },
    });

    if (!membership) {
      return res.status(404).json({ message: "Membership not found" });
    }

    if (membership.teamId !== teamId) {
      return res
        .status(403)
        .json({ message: "Member does not belong to this team" });
    }

    // Update role
    await prisma.teamMembership.update({
      where: { id: membershipId },
      data: { role },
    });

    return res.json({ message: "Role updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error updating role" });
  }
};

export const updateMemberTitle = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const memberId = Number(req.params.memberId);
    const { title } = req.body;
    const membership = await prisma.teamMembership.findUnique({
      where: { id: memberId },
    });
    if (!membership || membership.teamId !== teamId) {
      return res.status(404).json({ message: "Member not found" });
    }

    await prisma.teamMembership.update({
      where: { id: memberId },
      data: { title },
    });
    return res.json({ message: "Title updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "error updated member title" });
  }
};
