import ApiError from "../utils/ApiError.js";

export const requireRole = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user) {
            throw new ApiError(401, "Authentication required");
        }

        const userRole = req.user.role;

        if (typeof userRole !== "string" || userRole.trim().length === 0) {
            throw new ApiError(403, "Forbidden");
        }

        const roleCheck = allowedRoles.includes(userRole);

        if (!roleCheck) {
            throw new ApiError(403, "Forbidden");
        }

        next();
    };
};