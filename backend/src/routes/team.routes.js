import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { createTeam, getMyTeams } from "../controllers/team.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createTeam);
router.get("/my", authMiddleware, getMyTeams);

export default router;
