import { prisma } from "../prisma/client.js";
import { logActivity } from "../utils/logActivity.js";
import { loginUser } from "./auth.controller.js";
import { createNotification } from "../services/notification.service.js";
// -------------------------------------------------------------
// 1. Workspace Overview
// -------------------------------------------------------------
export const getWorkspaceOverview = async (req, res) => {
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

    if (!team) return res.status(404).json({ message: "Workspace not found" });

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
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Error loading workspace overview" });
  }
};

// -------------------------------------------------------------
// 2. Workspace Settings (rename, description, etc.)
// -------------------------------------------------------------
export const updateWorkspaceSettings = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const { name, description } = req.body;

    const updated = await prisma.team.update({
      where: { id: teamId },
      data: { name, description },
    });

    await logActivity(
      req.user.userId,
      `Updated workspace settings for team ${teamId}`,
    );

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error updating workspace" });
  }
};

// -------------------------------------------------------------
// 3. Workspace Members
// -------------------------------------------------------------
export const getWorkspaceMembers = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);

    const members = await prisma.teamMembership.findMany({
      where: { teamId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
    });

    return res.json(members);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Error fetching workspace members" });
  }
};

// -------------------------------------------------------------
// 4. Workspace Projects
// -------------------------------------------------------------
export const getWorkspaceProjects = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);

    const projects = await prisma.project.findMany({
      where: { teamId },
      orderBy: { createdAt: "desc" },
    });

    return res.json(projects);
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Error fetching workspace projects" });
  }
};

// -------------------------------------------------------------
// 5. Leave Workspace
// -------------------------------------------------------------
export const leaveWorkspace = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const userId = req.user.userId;

    const membership = await prisma.teamMembership.findFirst({
      where: { teamId, userId },
    });

    if (!membership)
      return res.status(404).json({ message: "You are not in this workspace" });

    await prisma.teamMembership.delete({
      where: { id: membership.id },
    });

    await logActivity(userId, `Left workspace ${teamId}`);

    return res.json({ message: "Left workspace" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error leaving workspace" });
  }
};

// -------------------------------------------------------------
// 6. Transfer Workspace Ownership
// -------------------------------------------------------------
export const transferWorkspaceOwnership = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const newOwnerId = Number(req.params.userId);
    const currentUserId = req.user.userId;

    const currentOwner = await prisma.teamMembership.findFirst({
      where: { teamId, userId: currentUserId, role: "owner" },
    });

    if (!currentOwner)
      return res
        .status(403)
        .json({ message: "Only owner can transfer ownership" });

    const newOwner = await prisma.teamMembership.findFirst({
      where: { teamId, userId: newOwnerId },
    });

    if (!newOwner)
      return res.status(404).json({ message: "New owner must be a member" });

    await prisma.teamMembership.update({
      where: { id: currentOwner.id },
      data: { role: "admin" },
    });

    await prisma.teamMembership.update({
      where: { id: newOwner.id },
      data: { role: "owner" },
    });

    await logActivity(
      currentUserId,
      `Transferred workspace ownership to user ${newOwnerId}`,
    );

    return res.json({ message: "Ownership transferred" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error transferring ownership" });
  }
};

// -------------------------------------------------------------
// 7. Delete Workspace
// -------------------------------------------------------------
export const deleteWorkspace = async (req, res) => {
  try {
    const teamId = Number(req.params.teamId);
    const userId = req.user.userId;

    const owner = await prisma.teamMembership.findFirst({
      where: { teamId, userId, role: "owner" },
    });

    if (!owner)
      return res
        .status(403)
        .json({ message: "Only owner can delete workspace" });

    await prisma.task.deleteMany({ where: { teamId } });
    await prisma.project.deleteMany({ where: { teamId } });
    await prisma.teamMembership.deleteMany({ where: { teamId } });
    await prisma.userTeam.deleteMany({ where: { teamId } });

    await prisma.team.delete({ where: { id: teamId } });

    await logActivity(userId, `Deleted workspace ${teamId}`);

    return res.json({ message: "Workspace deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error deleting workspace" });
  }
};

export const resetWorkspace = async (req, res) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    await prisma.task.deleteMany({
      where: { teamId: workspaceId },
    });

    await prisma.project.deleteMany({
      where: { teamId: workspaceId },
    });

    return res.json({ message: "Workspace reset succesful" });
  } catch (err) {
    console.error("Failed to reset workspacce", err);
    return res.status(500).json({ message: "Failed to reset workspace" });
  }
};

export const deleteAllProjects = async (req, res) => {
  try {
    const workspaceId = Number(req.params.workspaceId);
    await prisma.task.deleteMany({
      where: { teamId: workspaceId },
    });
    await prisma.project.deleteMany({
      where: { teamId: workspaceId },
    });

    return res.json({ message: "All Projects deleted" });
  } catch (err) {
    console.error("Failed to delete all projects", err);
    return res.status(500).json({ message: "Failed to delete all projects" });
  }
};

export const deleteAllTasks = async (req, res) => {
  try {
    const workspaceId = Number(req.params.workspaceId);

    await prisma.task.deleteMany({
      where: { teamId: workspaceId },
    });
    return res.json({ message: "All tasks deleted" });
  } catch (err) {
    console.error("Failed to delete all tasks", err);
    return res.status(500).json({ message: "Failed to delete all tasks" });
  }
};

export const inviteMember = async (req, res) => {
  try {
    const teamId = Number(req.params.workspaceId);
    const { email } = req.body;
    const inviterId = req.user.userId;
    if (!email || !email.trim() === "") {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingMembership = await prisma.teamMembership.findFirst({
      where: { teamId, userId: user.id },
    });
    if (existingMembership) {
      return res.status(400).json({ message: "User is already a member" });
    }

    const membership = await prisma.teamMembership.create({
      data: {
        teamId,
        userId: user.id,
        role: "member",
      },
    });

    await logActivity(inviterId, `Invited ${email} to workspace ${teamId}`);

    return res.json({
      message: "User invited successfully",
      member: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: "member",
      },
    });
  } catch (err) {
    console.error("Failed to invite member", err);
    return res.status(500).json({ message: "Failed to invite member" });
  }
};

export const removeWorkspaceMember = async (req, res) => {
  try {
    const teamId = Number(req.params.workspaceId);
    const userId = Number(req.user.userId);
    const currentUserId = req.user.userId;

    const currentMembership = await prisma.teamMembership.findFirst({
      where: { teamId, userId: currentUserId },
    });
    if (
      !currentMembership ||
      (currentMembership.role !== "owner" && currentMembership.role !== "admin")
    ) {
      return res
        .status(403)
        .json({ message: "Only owners and admins can remove members" });
    }

    const membership = await prisma.teamMembership.findFirst({
      where: { teamId, userId },
    });
    if (!membership) {
      return res
        .status(404)
        .json({ message: "User is not a member of this workspace" });
    }
    if (membership.role === "owner") {
      return res.status(400).json({ message: "Cannot remove owner" });
    }

    await prisma.teamMembership.delete({
      where: { id: membership.id },
    });
    await logActivity(
      currentUserId,
      `Removed user ${userId} from workspace ${teamId}`,
    );
    return res.json({ message: "Member removed succefully" });
  } catch (err) {
    console.error("Failed to remove member:", err);
    return res.status(500).json({ message: "Failed to remove member" });
  }
};
