import { prisma } from "../prisma/client.js";
import logger from "../utils/logger.js";

/* -------------------------------------------------------
   GET PROFILE
------------------------------------------------------- */
export async function getProfile(req, res) {
  const userId = req.user.userId;

  logger.info({
    action: "get_profile_start",
    userId,
    message: `User ${userId} fetching profile`,
  });

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        role: true,
      },
    });

    logger.info({
      action: "get_profile_success",
      userId,
      message: `Profile loaded for user ${userId}`,
    });

    res.json(user);
  } catch (err) {
    logger.error({
      action: "get_profile_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Failed to load profile",
    });

    res.status(500).json({ error: "Failed to load profile" });
  }
}

/* -------------------------------------------------------
   UPDATE PROFILE
------------------------------------------------------- */
export async function updateProfile(req, res) {
  const userId = req.user.userId;
  const { name, email, avatarUrl } = req.body;

  logger.info({
    action: "update_profile_start",
    userId,
    name,
    email,
    avatarUrl,
    message: `User ${userId} attempting to update profile`,
  });

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { name, email, avatarUrl },
    });

    logger.info({
      action: "update_profile_success",
      userId,
      message: `Profile updated for user ${userId}`,
    });

    res.json(updated);
  } catch (err) {
    logger.error({
      action: "update_profile_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Failed to update profile",
    });

    res.status(500).json({ error: "Failed to update profile" });
  }
}

/* -------------------------------------------------------
   DELETE ACCOUNT
------------------------------------------------------- */
export async function deleteAccount(req, res) {
  const userId = req.user.userId;

  logger.info({
    action: "delete_account_start",
    userId,
    message: `User ${userId} attempting to delete account`,
  });

  try {
    await prisma.task.deleteMany({ where: { assignedTo: userId } });
    await prisma.project.deleteMany({ where: { ownerId: userId } });
    await prisma.teamMembership.deleteMany({ where: { userId } });

    await prisma.user.delete({
      where: { id: userId },
    });

    logger.info({
      action: "delete_account_success",
      userId,
      message: `Account deleted for user ${userId}`,
    });

    res.json({ message: "Account deleted succesfully" });
  } catch (err) {
    logger.error({
      action: "delete_account_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Failed to delete account",
    });

    res.status(500).json({ error: "Failed to delete account" });
  }
}

/* -------------------------------------------------------
   GET UPLOADED AVATAR
------------------------------------------------------- */
export async function getUploaded(req, res) {
  const userId = req.user.userId;

  logger.info({
    action: "get_uploaded_avatar_start",
    userId,
    message: `User ${userId} fetching avatar`,
  });

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    logger.info({
      action: "get_uploaded_avatar_success",
      userId,
      message: `Avatar loaded for user ${userId}`,
    });

    res.json({ avatarUrl: user.avatarUrl });
  } catch (err) {
    logger.error({
      action: "get_uploaded_avatar_error",
      userId,
      error: err.message,
      stack: err.stack,
      message: "Failed to load avatar",
    });

    res.status(500).json({ error: "Failed to load avatar" });
  }
}
