
import { ApiError } from "../utils/ApiError.js"; // Adjust to your actual export/path
import { verifyAccessToken } from "../utils/jwt.js";
import { findUserForAuthById } from "../repositories/User.repo.js";
import z from "zod";

export const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const match = authHeader?.match(/^Bearer (\S+)$/);
        if (!match) {
            throw new ApiError(401, "Missing or invalid authorization header");
        }
        const token = match[1];
        const decodedJwt = verifyAccessToken(token);
        const userIdCheck = z.uuid().safeParse(decodedJwt.sub);

        if (!userIdCheck.success) {
            throw new ApiError(401, "Invalid access token");
        }

        const user = await findUserForAuthById(userIdCheck.data);
        if (!user) {
            throw new ApiError(401, "Invalid access token");
        }

        if (user.account_status !== "active") {
            throw new ApiError(403, "Account is not active");
        }
        req.user = user;
        next();

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return next(
                new ApiError(401, "Invalid or expired access token")
            );
        }

        return next(error);
    }
};
