import express from "express";
import AsyncHandler from "../utils/AsyncHandler.js"

import { changePasswordController, forgotPasswordController, getCurrentUserController, loginUserController, logoutAllSessionsController, logoutCurrentSessionController, refreshAccessTokenController, registerUserController, resendVerificationEmailController, resetPasswordController, verifyEmailController } from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";



const router = express.Router();
router.post("/register", AsyncHandler(registerUserController));
router.post("/verify-email", AsyncHandler(verifyEmailController));
router.post("/resend-email", AsyncHandler(resendVerificationEmailController));
router.post("/login", AsyncHandler(loginUserController));
router.get("/me", authenticateUser, getCurrentUserController);
router.post("/refresh", refreshAccessTokenController);
router.post("/logout", logoutCurrentSessionController);
router.post("/logout-all", authenticateUser, logoutAllSessionsController);
router.post("/forgot-password", AsyncHandler(forgotPasswordController));
router.post("/reset-password", AsyncHandler(resetPasswordController));
router.patch("/change-password",authenticateUser, AsyncHandler(changePasswordController));
export default router;