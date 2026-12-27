
import { teamMemberCheck } from "../repositories/Team.repo.js";
import ApiError from "../utils/ApiError.js";

export const teamCheck = async (req, res, next) => {
    const teamId = req.validated.params.teamId;
    const userId = req.user.id;
    const checkMember = await teamMemberCheck(teamId, userId);
    if (!checkMember) {
        throw new ApiError(404, "Team not found");

    }
    req.membership = checkMember;
    next();
};