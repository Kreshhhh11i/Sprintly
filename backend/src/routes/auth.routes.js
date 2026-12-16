import express from "express";
import AsyncHandler from "../utils/AsyncHandler.js"

import { changePasswordController, forgotPasswordController, getCurrentUserController, loginUserController, logoutAllSessionsController, logoutCurrentSessionController, refreshAccessTokenController, registerUserController, resendVerificationEmailController, resetPasswordController, verifyEmailController } from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/AuthenticateUser.js";
import { validate } from "../middleware/validate.js";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema, resendVerificationSchema, resetPasswordSchema, verifyEmailSchema } from "../validators/auth.schema.js";



const router = express.Router();
router.post("/register", validate({ body: registerSchema }), AsyncHandler(registerUserController));
router.post("/verify-email", validate({ body: verifyEmailSchema }), AsyncHandler(verifyEmailController));
router.post("/resend-email", validate({ body: resendVerificationSchema }), AsyncHandler(resendVerificationEmailController));
router.post("/login", validate({ body: loginSchema }), AsyncHandler(loginUserController));
router.get("/me", authenticateUser, getCurrentUserController);
router.post("/refresh", refreshAccessTokenController);
router.post("/logout", logoutCurrentSessionController);
router.post("/logout-all", authenticateUser, logoutAllSessionsController);
router.post("/forgot-password", validate({ body: forgotPasswordSchema }), AsyncHandler(forgotPasswordController));
router.post("/reset-password", validate({ body: resetPasswordSchema }), AsyncHandler(resetPasswordController));
router.patch("/change-password", validate({ body: changePasswordSchema }), authenticateUser, AsyncHandler(changePasswordController));
export default router;