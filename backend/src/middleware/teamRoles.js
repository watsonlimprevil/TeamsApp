import { prisma } from "../prisma/client.js";
export const requireTeamOwner = async (req, res, next) => {
  try {
    const teamId = Number(req.params.teamId || req.params.workspaceId);
    const membership = await prisma.teamMembership.findFirst({
      where: {
        userId: req.user.userId,
        teamId,
        role: "owner",
      },
    });
    if (!membership) {
      return res
        .status(403)
        .json({ message: "Only team owner can perform this action" });
    }
    next();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Authrization failed" });
  }
};
