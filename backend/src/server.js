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

import logger from "./utils/logger.js";
dotenv.config();
console.log("SERVER BOOTED SUCCESSFULLY");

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

        const allowed = ["localhost", /\.vercel\.app$/, "https://teamsapp.uk"];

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
console.log("blue");

app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/user", userRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/activity", activityRoutes);

console.log(process.env.DATABASE_URL);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`sever runnig on port ${PORT}`));
app.get("/api", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date(),
  });
});

app.use((err, req, res, next) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    route: req.originalUrl,
    user: req.user?.userId || "inauthenticated",
  });
  res.status(500).json({ message: "Internal server error" });
});
