import { getDashboardStats, getRecentTasks } from "../repositories/Dashboard.repo.js";

export const getDashboardStatsService = async (ownerId) => {
    const result = await getDashboardStats(ownerId);
    const recentTask = await getRecentTasks(ownerId);

    return {
        todo: Number(result.todo),
        in_progress: Number(result.in_progress),
        done: Number(result.done),
        overdue: Number(result.overdue),
        due_soon: Number(result.due_soon),
        recentTask

    };
};