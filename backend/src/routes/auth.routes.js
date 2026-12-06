import express from "express";
import AsyncHandler from "../utils/AsyncHandler.js"

import { loginUserController, registerUserController, resendVerificationEmailController, verifyEmailController } from "../controllers/auth.controller.js";


const router = express.Router();
router.post("/register", AsyncHandler(registerUserController));
router.post("/email-verify", AsyncHandler(verifyEmailController));
router.post("/resend-email",AsyncHandler(resendVerificationEmailController));
router.post("/login",AsyncHandler(loginUserController));
export default router;