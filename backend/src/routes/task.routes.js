import express from "express";
import asyncHandler from "../utils/AsyncHandler.js";

import { createTaskController, getTaskbyIdController, listTasksByProjectController, updateTaskController, deleteTaskController, listTasksByOwnerController } from "../controllers/tasks.controller.js";

import { authenticateUser } from "../middleware/AuthenticateUser.js";
import { validate } from "../middleware/validate.js";

import { createTaskSchema, projectTaskParamsSchema, taskPaginationQuerySchema, taskParamsSchema, updateTaskSchema } from "../validators/tasks.schema.js";

const router = express.Router({ mergeParams: true });

router.use(authenticateUser);


router.post("/", validate({ params: projectTaskParamsSchema, body: createTaskSchema }), asyncHandler(createTaskController));


router.get("/", validate({ params: projectTaskParamsSchema, query: taskPaginationQuerySchema }), asyncHandler(listTasksByProjectController));

router.get("/tasks", validate({ query: taskPaginationQuerySchema }), asyncHandler(listTasksByOwnerController))

router.get("/:taskId", validate({ params: taskParamsSchema }), asyncHandler(getTaskbyIdController));


router.patch("/:taskId", validate({ params: taskParamsSchema, body: updateTaskSchema }), asyncHandler(updateTaskController));


router.delete("/:taskId", validate({ params: taskParamsSchema }), asyncHandler(deleteTaskController));


export default router;