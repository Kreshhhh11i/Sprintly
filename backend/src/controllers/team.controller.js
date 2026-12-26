import { createTeamService } from "../services/team.service.js";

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