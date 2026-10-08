import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import teamRoutes from "./routes/team.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import userRoutes from "./routes/user.routes.js";
import assistantRoutes from "./routes/assistant.routes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import logger from "./utils/logger.js";
dotenv.config();
console.log("SERVER BOOTED SUCCESSFULLY");
const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      try {
        const hostname = new URL(origin).hostname;

        const allowed = ["localhost", /\.vercel\.app$/];

        const isAllowed = allowed.some((rule) => {
          if (rule instanceof RegExp) return rule.test(hostname);
          return hostname === rule;
        });

        callback(null, isAllowed);
      } catch (err) {
        callback(null, false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;

    logger.info({
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      user: req.user?.userId || "unauthenticated",
    });
  });
  next();
});
async function seedInitialUser() {
  try {
    const email = "limprevil35@gmail.com";

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log("Seed user already exists, skipping...");
      return;
    }

    // Create hashed password
    const hashed = await bcrypt.hash("23Leomessi#23", 10);

    // Create the user
    await prisma.user.create({
      data: {
        email,
        password: hashed,
        name: "Admin",
        verified: true,
      },
    });

    console.log("Seed user created successfully");
  } catch (err) {
    console.error("Error seeding initial user:", err);
  }
}

app.use(cookieParser());
app.use("/auth", authRoutes);
app.use("/assistant", assistantRoutes);
app.use("/teams", teamRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/user", userRoutes);
app.use("/settings", settingsRoutes);
app.use("/activity", activityRoutes);
seedInitialUser();

console.log(process.env.DATABASE_URL);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`sever runnig on port ${PORT}`));

app.use((err, req, res, next) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    route: req.originalUrl,
    user: req.user?.userId || "inauthenticated",
  });
  res.status(500).json({ message: "Internal server error" });
});
