import express from "express";
import AsyncHandler from "../utils/AsyncHandler.js"

import { getCurrentUserController, loginUserController, refreshAccessTokenController, registerUserController, resendVerificationEmailController, verifyEmailController } from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";


const router = express.Router();
router.post("/register", AsyncHandler(registerUserController));
router.post("/email-verify", AsyncHandler(verifyEmailController));
router.post("/resend-email", AsyncHandler(resendVerificationEmailController));
router.post("/login", AsyncHandler(loginUserController));
router.get("/me", authenticateUser, getCurrentUserController);
router.post("/refresh", refreshAccessTokenController);
export default router;