import express from "express";
import { authenticateUser } from "../middleware/AuthenticateUser.js";
import { validate } from "../middleware/validate.js";
import { createTeamSchema } from "../validators/team.schema.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { createTeamController, getTeamByIdController, listTeamsByUserController } from "../controllers/team.controller.js";
import { teamCheck } from "../middleware/teamCheck.js";

const router = express.Router();
router.use(authenticateUser);
router.post("/", validate({ body: createTeamSchema }), asyncHandler(createTeamController));
router.get("/", asyncHandler(listTeamsByUserController));
router.get("/:teamId",validate({ params: teamParamsSchema }),asyncHandler(teamCheck),asyncHandler(getTeamByIdController));
export default router;