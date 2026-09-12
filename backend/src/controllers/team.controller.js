import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
export const createTeam = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) return res.status(400).json({ message: "Team name required" });

    const team = await prisma.team.create({
      data: { name },
    });
    await prisma.teamMembership.create({
      data: {
        userId: req.user.userId,
        teamId: team.id,
        role: "owner",
      },
    });
    await logActivity(req.user.userId, `Created team ${name}`);
    return res.status(201).json({ messgae: "Team created", team });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error creating team" });
  }
};

export const getMyTeams = async (req, res) => {
  try {
    const teams = await prisma.teamMembership.findMany({
      where: { userId: req.user.userId },
      include: {
        team: true,
      },
    });

    return res.json(
      teams.map((tm) => ({
        id: tm.team.id,
        name: tm.team.name,
        role: tm.role,
      })),
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching teams" });
  }
};

export const getTeamById = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await prisma.team.findUnique({
      where: { id: Number(teamId) },
      include: {
        members: {
          where: { userId: req.user.userId },
          select: { role: true },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ message: "team not found" });
    }

    // Extract the logged-in user's role in this team
    const userRole = team.members[0]?.role || "member";

    return res.json({
      id: team.id,
      name: team.name,
      createdAt: team.createdAt,
      role: userRole, // ⭐ THIS FIXES YOUR FRONTEND
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "error fetching team" });
  }
};

export const getTeamMembers = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);

    const members = await prisma.teamMembership.findMany({
      where: { teamId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
    return res.json(members);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error fetching team members" });
  }
};

export const addTeamMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "email is required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: "Useer not found" });
    const existing = await prisma.teamMembership.findFirst({
      where: { userId: user.id, teamId },
    });

    if (existing)
      return res.status(400).json({ message: "user already in team" });

    await prisma.teamMembership.create({
      data: {
        userId: user.id,
        teamId,
      },
    });

    return res.status(201).json({ message: "Member added" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "error adding team member" });
  }
};
export const deleteTeam = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);

    // Delete related projects
    await prisma.project.deleteMany({
      where: { teamId },
    });

    // Delete related tasks
    await prisma.task.deleteMany({
      where: { teamId },
    });

    // Delete team memberships
    await prisma.teamMembership.deleteMany({
      where: { teamId },
    });

    // Delete user-team relations (if used)
    await prisma.userTeam.deleteMany({
      where: { teamId },
    });

    // Delete activity logs

    // Finally delete the team
    await prisma.team.delete({
      where: { id: teamId },
    });

    return res.status(200).json({ message: "Team deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error deleting team" });
  }
};

export const removeTeamMember = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const memberId = Number(req.params.memberId);

    const membership = await prisma.teamMembership.findUnique({
      where: { id: memberId },
    });

    if (!membership || membership.teamId !== teamId) {
      return res.status(404).json({ message: "Member not found" });
    }
    await prisma.teamMembership.delete({
      where: { id: memberId },
    });

    return res.json({ message: "Member removed" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error removing team member" });
  }
};

export const updateTeam = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const { name } = req.body;

    if (!name) return res.status(400).json({ message: "Team name required" });

    const updated = await prisma.team.update({
      where: { id: teamId },
      data: { name },
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: " error updating team" });
  }
};
