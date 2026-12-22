import express from "express";
import { authenticateUser } from "../middleware/AuthenticateUser.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { getDashboardStatsController } from "../controllers/dashboard.controller.js";
const router = express.Router();
router.get("/", authenticateUser, asyncHandler(getDashboardStatsController));
export default router;