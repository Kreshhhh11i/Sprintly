import { getDashboardStats } from "../repositories/Dashboard.repo.js";

export const getDashboardStatsService = async (ownerId) => {
    const result = await getDashboardStats(ownerId);

    return {
        todo: Number(result.todo),
        in_progress: Number(result.in_progress),
        done: Number(result.done)
    };
};