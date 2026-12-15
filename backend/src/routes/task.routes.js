import express from "express";
import asyncHandler from "../utils/AsyncHandler.js";

import {
  createTaskController,
  getTaskbyIdController,
  listTasksByProjectController,
  updateTaskController,
  deleteTaskController,
} from "../controllers/tasks.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";

const router = express.Router({ mergeParams: true });
router.use(authenticateUser);

router.post("/", asyncHandler(createTaskController));

router.get("/", asyncHandler(listTasksByProjectController));

router.get("/:taskId", asyncHandler(getTaskbyIdController));

router.patch("/:taskId", asyncHandler(updateTaskController));

router.delete("/:taskId", asyncHandler(deleteTaskController));

export default router;