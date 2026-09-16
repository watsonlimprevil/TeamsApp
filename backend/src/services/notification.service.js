import { prisma } from "../prisma/client.js";

export async function createNotification(userId, message) {
  return prisma.notification.create({
    data: { userId, message },
  });
}
