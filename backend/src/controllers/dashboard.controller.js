import { getDashboardStatsService } from "../services/Dashboard.Service.js";

export const getDashboardStatsController = async (req, res) => {
    const user = req.user.id;
    const result = await getDashboardStatsService(user);
    return res.status(200).json({
        success: true,
        data: result,
    });
}