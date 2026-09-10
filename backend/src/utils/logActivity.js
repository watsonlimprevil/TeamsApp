import { prisma } from "../prisma/client.js";

export const logActivity = async (userId, message) => {
  try {
    await prisma.activity.create({
      data: { userId, message },
    });
  } catch (err) {
    console.error("Error logging activity:", err);
  }
};
