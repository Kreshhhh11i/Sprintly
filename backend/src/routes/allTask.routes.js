import express from "express";
import { authenticateUser } from "../middleware/AuthenticateUser.js";
import { validate } from "../middleware/validate.js";
import { taskPaginationQuerySchema } from "../validators/tasks.schema.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { listTasksByOwnerController } from "../controllers/tasks.controller.js";

const router = express.Router();

router.get(
    "/",
    authenticateUser,
    validate({ query: taskPaginationQuerySchema }),
    asyncHandler(listTasksByOwnerController)
);

export default router;