import express from "express";
import asyncHandler from "../utils/AsyncHandler.js";
import { createProjectController, deleteProjectController, getProjectByIdController, listProjectsController, updateProjectController } from "../controllers/projects.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";
import { validate } from "../middleware/validate.js";
import { createProjectSchema, projectPaginationQuerySchema, projectParamsSchema, updateProjectSchema } from "../validators/projects.schema.js";

const router = express.Router();
router.use(authenticateUser);

router.post("/", validate({ body: createProjectSchema }), asyncHandler(createProjectController));
router.get("/", validate({ query: projectPaginationQuerySchema }), asyncHandler(listProjectsController));
router.get("/:id", validate({ params: projectParamsSchema }), asyncHandler(getProjectByIdController));
router.patch("/:id", validate({ body: updateProjectSchema, params: projectParamsSchema }), asyncHandler(updateProjectController));
router.delete("/:id", validate({ params: projectParamsSchema }), asyncHandler(deleteProjectController));
export default router;