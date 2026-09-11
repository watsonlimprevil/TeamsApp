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
    const userId = Number(req.params.userId);

    await prisma.teamMembership.deleteMany({
      where: { teamId, userId },
    });

    return res.json({ message: "Member removed from team" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error removing team member" });
  }
};
