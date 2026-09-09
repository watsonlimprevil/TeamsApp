import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import teamRoutes from "./routes/team.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
dotenv.config();

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log("INCOMING REQUEST:", req.method, req.url);
  next();
});
app.use(
  cors({
    origin: ["http://localhost", "http://localhost:5173"],
    credentials: true,
  }),
);

console.log("environment", process.env.DATABASE_URL);
console.log("JWT:", process.env.JWT_ACCESS_SECRET);
console.log("DB:", process.env.JWT_REFRESH_SECRET);

app.use(express.json());
app.use(cookieParser());
app.use("/auth", authRoutes);
app.use("/teams", teamRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use("/dashboard", dashboardRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`sever runnig on port ${PORT}`));
