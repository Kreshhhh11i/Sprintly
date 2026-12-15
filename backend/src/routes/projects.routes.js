import express from "express";
import asyncHandler from "../utils/AsyncHandler.js";
import { createProjectController, deleteProjectController, getProjectByIdController, listProjectsController, updateProjectController } from "../controllers/projects.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";

const router = express.Router();
router.use(authenticateUser);

router.post("/", asyncHandler(createProjectController));
router.get("/", asyncHandler(listProjectsController));
router.get("/:id", asyncHandler(getProjectByIdController));
router.patch("/:id", asyncHandler(updateProjectController));
router.delete("/:id", asyncHandler(deleteProjectController));
export default router;