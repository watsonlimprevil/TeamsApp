import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running...");
});

import { prisma } from "../client.js";

app.get("/test-db", async (req, res) => {
  try {
    const users = await prisma.user.findUnique();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "DB error" });
  }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`sever runnig on port ${PORT}`));
