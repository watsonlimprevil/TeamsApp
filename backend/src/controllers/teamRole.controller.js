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

export const removeMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const userId = Number(req.user.userId);

    await prisma.teamMembership.deleteMany({
      where: { teamId, userId },
    });

    return res.json({ message: "Member removed from team" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error removing team member" });
  }
};

// PUT /teams/:teamId/members/:memberId
export const updateMemberRole = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const memberId = Number(req.params.memberId);
    const { role } = req.body;

    if (!["owner", "admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const membership = await prisma.teamMembership.findUnique({
      where: { id: memberId },
    });

    if (!membership || membership.teamId !== teamId) {
      return res.status(404).json({ message: "Member not found" });
    }

    await prisma.teamMembership.update({
      where: { id: memberId },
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
