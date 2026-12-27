import { createTeamService, getTeamByIdService, listTeamsByUserService } from "../services/team.service.js";

export const createTeamController = async (req, res) => {
    const input = req.validated.body;
    const ownerId = req.user.id;

    const result = await createTeamService(input, ownerId);

    return res.status(201).json({
        success: true,
        message: "Team created successfully",
        data: result
    });
};


export const listTeamsByUserController = async (req, res) => {
    const userId = req.user.id;

    const teams = await listTeamsByUserService(userId);

    return res.status(200).json({
        success: true,
        data: teams
    });
};
export const getTeamByIdController = async (req, res) => {
    const teamId = req.validated.params.teamId;
    const team = await getTeamByIdService(teamId);
    return res.status(200).json({
        success: true,
        data: team
    });
};