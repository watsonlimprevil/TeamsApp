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
import workspceRoutes from "./routes/workspace.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import assistantRoutes from "./routes/assistant.routes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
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

app.use(cookieParser());
app.use("/auth", authRoutes);
app.use("/assistant", assistantRoutes);
app.use("/teams", teamRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/api/user", userRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/activity", activityRoutes);
app.use("/workspace", workspceRoutes);
app.use("/notify", notificationRoutes);
console.log(process.env.DATABASE_URL);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`sever runnig on port ${PORT}`));
