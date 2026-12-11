import { Router } from "express";
import { getCodingStats } from "../controllers/codingStatsController.js";
import { publicReadLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.get("/", publicReadLimiter, getCodingStats);

export default router;
