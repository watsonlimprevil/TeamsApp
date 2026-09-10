import { prisma } from "../prisma/client.js";

export const requireTeamAdmin = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const teamId = Number(req.params.teamId);

    const membership = await prisma.teamMembership.findFirst({
      where: { userId, teamId },
    });

    if (!membership) {
      return res.status(403).json({ message: "Not a member of this team" });
    }

    if (membership.role === "owner" || membership.role === "admin") {
      return next();
    }

    return res.status(403).json({ message: "Admin or owner role required" });
  } catch (err) {
    console.error("RBAC error", err);
    return res.status(500).json({ message: "RBAC check failed" });
  }
};
