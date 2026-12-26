import { createTeam } from "../repositories/Team.repo.js";
export const createTeamService = async (input, ownerId) => {
    const { name, description } = input;

    const result = await createTeam({
        name,
        description,
        ownerId
    });

    return result;
};