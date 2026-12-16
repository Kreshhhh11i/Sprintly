import {
    findUserByEmail,
    createUserRegistration,
    findUserForLoginByEmail,
    findUserCredentialsById
} from "../repositories/User.repo.js";

import ApiError from "../utils/ApiError.js";
import { comparePassword, hashPassword } from "../utils/hash.js";
import { generateRandomToken, hashToken } from "./Token.Service.js";
import {
    sendVerificationEmail,
    sendPasswordResetEmail
} from "./Email.Service.js";

import {
    activateUserByVerificationToken,
    changePasswordByUserId,
    findPendingUserByEmail,
    findUserByPasswordResetToken,
    replaceEmailVerificationToken,
    replacePasswordResetToken,
    resetPasswordByToken
} from "../repositories/Auth.repo.js";

import { generateAccessToken } from "../utils/jwt.js";

import {
    createRefreshSession,
    logoutCurrentSession,
    rotateRefreshSession,
    logoutAllSessions
} from "../repositories/Sessions.repo.js";


export const registerUserService = async (input) => {
    const { name, email, password } = input;

    const userCheck = await findUserByEmail(email);

    if (userCheck) {
        throw new ApiError(409, "Email already registered");
    }

    const passwordHash = await hashPassword(password);
    const rawToken = generateRandomToken();
    const verificationTokenHash = hashToken(rawToken);

    let newUser;

    try {
        newUser = await createUserRegistration({
            name,
            email,
            passwordHash,
            verificationTokenHash
        });

    } catch (error) {
        if (
            error.code === "23505" &&
            error.constraint === "users_email_lower_unique"
        ) {
            throw new ApiError(409, "Email already registered");
        }

        throw error;
    }

    let emailSent = false;

    try {
        await sendVerificationEmail(email, rawToken);
        emailSent = true;

    } catch (error) {
        console.log("Account created but failed to send email verification link");
    }

    return {
        id: newUser.id,
        emailSent,
        message: emailSent
            ? "Registration successful. Please verify your email."
            : "Account created, but verification email could not be sent."
    };
};


export const verifyEmailService = async (input) => {
    const { token } = input;

    const tokenHash = hashToken(token);
    const dbResult = await activateUserByVerificationToken(tokenHash);

    if (!dbResult) {
        throw new ApiError(400, "Invalid or expired verification token");
    }

    return {
        message: "Email verified successfully"
    };
};


export const resendVerificationEmailService = async (input) => {
    const { email } = input;

    const message =
        "If your account requires verification, we'll send you an email.";

    const pendingUser = await findPendingUserByEmail(email);

    if (!pendingUser) {
        return { message };
    }

    const rawToken = generateRandomToken();
    const tokenHash = hashToken(rawToken);

    const replaceResult = await replaceEmailVerificationToken({
        userId: pendingUser.id,
        newTokenHash: tokenHash
    });

    console.log("Resend repository status:", replaceResult.status);

    if (replaceResult.status !== "replaced") {
        return { message };
    }

    try {
        const info = await sendVerificationEmail(email, rawToken);
        console.log("SMTP message accepted:", info.messageId);

    } catch (error) {
        console.error("SMTP error:", error.message);
    }

    return { message };
};


export const loginUserService = async (input) => {
    const { email, password } = input;

    const existingUser = await findUserForLoginByEmail(email);

    if (!existingUser) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await comparePassword(
        password,
        existingUser.password_hash
    );

    if (!isMatch) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (existingUser.account_status === "pending") {
        throw new ApiError(
            403,
            "Please verify your email before logging in"
        );
    }

    if (existingUser.account_status === "suspended") {
        throw new ApiError(403, "Your account has been suspended");
    }

    const jwtAccess = generateAccessToken(existingUser.id);
    const refreshToken = generateRandomToken();
    const refreshTokenHash = hashToken(refreshToken);

    await createRefreshSession({
        userId: existingUser.id,
        refreshTokenHash
    });

    return {
        user: {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email
        },
        accessToken: jwtAccess,
        refreshToken
    };
};


export const refreshAccessTokenService = async (rawRefreshToken) => {
    if (
        typeof rawRefreshToken !== "string" ||
        rawRefreshToken.trim().length === 0
    ) {
        throw new ApiError(401, "Invalid refresh token");
    }

    const oldTokenHash = hashToken(rawRefreshToken);
    const newRefreshToken = generateRandomToken();
    const newTokenHash = hashToken(newRefreshToken);

    const result = await rotateRefreshSession({
        oldTokenHash,
        newTokenHash
    });

    if (result.status !== "rotated") {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    const newAccessToken = generateAccessToken(result.userId);

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};


export const logoutCurrentSessionService = async (rawRefreshToken) => {
    if (
        typeof rawRefreshToken !== "string" ||
        rawRefreshToken.trim().length === 0
    ) {
        return {
            status: "logged_out",
            revokedCount: 0
        };
    }

    const refreshTokenHash = hashToken(rawRefreshToken);
    const result = await logoutCurrentSession(refreshTokenHash);

    if (result.status === "logged_out") {
        return result;
    }

    if (
        result.status === "not_found" ||
        result.status === "invalid"
    ) {
        return {
            status: "logged_out",
            revokedCount: 0
        };
    }

    throw new ApiError(500, "Unable to complete logout");
};


export const logoutAllSessionsService = async (userId) => {
    if (!userId) {
        throw new ApiError(401, "Authentication required");
    }

    const revokedCount = await logoutAllSessions(userId);

    return {
        status: "logged_out_all",
        revokedCount
    };
};


export const forgotPasswordService = async (data) => {
    const { email } = data;

    const genericMessage =
        "If an account exists with this email, we'll send you a password reset link.";

    const user = await findUserByEmail(email);

    if (!user) {
        return genericMessage;
    }

    const rawToken = generateRandomToken();
    const rawTokenHash = hashToken(rawToken);

    const dbcall = await replacePasswordResetToken({
        userId: user.id,
        tokenHash: rawTokenHash
    });

    if (dbcall.status !== "created") {
        console.log("Skipping password reset email");
        return genericMessage;
    }

    try {
        console.log("Attempting to send password reset email");

        const info = await sendPasswordResetEmail(email, rawToken);

        console.log("SMTP message ID:", info.messageId);
        console.log("Accepted recipients count:", info.accepted?.length);

    } catch (error) {
        console.error("Password reset email submission failed");
        console.error("Error type:", error.name);
        console.error("Error code:", error.code);
    }

    return genericMessage;
};


export const resetPasswordService = async (data) => {
    const { token, newPassword } = data;

    const tokenHash = hashToken(token);
    const resetUser = await findUserByPasswordResetToken(tokenHash);

    if (!resetUser) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    if (newPassword.toLowerCase() === resetUser.email.toLowerCase()) {
        throw new ApiError(400, "Email and password cannot be the same");
    }

    const newPasswordHash = await hashPassword(newPassword);

    const resetDbCall = await resetPasswordByToken({
        tokenHash,
        newPasswordHash
    });

    if (resetDbCall.status !== "reset") {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    return "Password reset successfully";
};


export const changePasswordService = async ({
    data,
    userId,
    refreshToken
}) => {
    const { currentPassword, newPassword } = data;

    if (
        typeof refreshToken !== "string" ||
        refreshToken.trim().length === 0
    ) {
        throw new ApiError(401, "Invalid refresh token");
    }

    const user = await findUserCredentialsById(userId);

    if (!user) {
        throw new ApiError(401, "User not found");
    }

    const passwordCheck = await comparePassword(
        currentPassword,
        user.password_hash
    );

    if (!passwordCheck) {
        throw new ApiError(401, "Current password is incorrect");
    }

    if (newPassword.toLowerCase() === user.email.toLowerCase()) {
        throw new ApiError(400, "Password cannot be same as email");
    }

    const newPasswordHash = await hashPassword(newPassword);
    const refreshTokenHash = hashToken(refreshToken);

    const dbCall = await changePasswordByUserId({
        userId: user.id,
        expectedPasswordHash: user.password_hash,
        newPasswordHash,
        currentRefreshTokenHash: refreshTokenHash
    });

    if (dbCall.status === "not_eligible") {
        throw new ApiError(401, "User not eligible");
    }

    if (dbCall.status === "invalid_session") {
        throw new ApiError(401, "Invalid refresh session");
    }

    if (dbCall.status === "credentials_changed") {
        throw new ApiError(409, "Credentials changed. Please try again");
    }

    if (dbCall.status !== "changed") {
        throw new ApiError(500, "Unable to change password");
    }

    return "Password changed successfully";
};