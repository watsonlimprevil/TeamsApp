import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
import cloudinary from "../utils/cloudinary.js";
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
    const teamId = Number(req.params.teamId);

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
      return res.status(404).json({ message: "Team not found" });
    }

    const userMembership = team.members.find(
      (m) => m.userId === req.user.userId,
    );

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
    console.error(error);
    return res.status(500).json({ message: "Error fetching team" });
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
    const { email, name } = req.body;
    if (!email || !name)
      return res
        .status(400)
        .json({ message: "email and name must be provied" });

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
        name,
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

    // 1. Delete tasks FIRST (they reference projects)
    await prisma.task.deleteMany({
      where: { teamId },
    });

    // 2. Delete projects (now safe)
    await prisma.project.deleteMany({
      where: { teamId },
    });

    // 3. Delete team memberships
    await prisma.teamMembership.deleteMany({
      where: { teamId },
    });

    // 4. Delete user-team relations
    await prisma.userTeam.deleteMany({
      where: { teamId },
    });

    // 5. Delete the team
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

export const transferTeamOwner = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const { newOwnerUserId } = req.body;
    const currentUserId = req.user.userId;
    const currentOwner = await prisma.teamMembership.first({
      where: { teamId, userId: currentUserId, role: "owner" },
    });
    if (!currentOwner) {
      return res
        .status(403)
        .json({ message: "Only owner can transfer new ownership" });
    }

    const newOwner = await prisma.teamMembership.findFirst({
      where: { teamId, userId: newOwnerUserId },
    });

    if (!newOwner) {
      return res.status(404).json({ message: "Nw Owener required" });
    }

    await prisma.teamMembership.update({
      where: { id: currentOwner.id },
      data: { role: "owner" },
    });
    await prisma.teamMembership.update({
      where: { id: newOwner.id },
      data: { role: "owner" },
    });
    return res.json({ message: "Ownership transferred" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error transferring ownership" });
  }
};

export const updateTeamBackground = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await cloudinary.v2.uploader.upload(req.file.path, {
      folder: "team-background",
    });

    const updatedTeam = await prisma.team.update({
      where: { id: teamId },
      data: { backgroundUrl: result.secure_url },
    });

    return res.json({
      message: "Background updated",
      backgroundUrl: updatedTeam.backgroundUrl,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Background upload failed" });
  }
};
