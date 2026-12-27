import { createTeam, findTeamById, listTeamsByUser } from "../repositories/Team.repo.js";
import ApiError from "../utils/ApiError.js";
export const createTeamService = async (input, ownerId) => {
    const { name, description } = input;

    const result = await createTeam({
        name,
        description,
        ownerId
    });

    return result;
};

export const listTeamsByUserService = async (userId) => {
    const result = await listTeamsByUser(userId);
    return result;
};

export const getTeamByIdService = async (teamId) => {
    const result = await findTeamById(teamId);
    if (!result) {
        throw new ApiError(404, "Team not found")
    }
    return result;
};