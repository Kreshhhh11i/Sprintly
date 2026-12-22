import pool from "../config/db.js";

export const getDashboardStats = async (ownerId) => {
    const result = await pool.query(
        `SELECT
            COUNT(*) FILTER (WHERE t.status = 'todo') AS todo,
            COUNT(*) FILTER (WHERE t.status = 'in_progress') AS in_progress,
            COUNT(*) FILTER (WHERE t.status = 'done') AS done
         FROM tasks t
         INNER JOIN projects p ON t.project_id = p.id
         WHERE p.owner_id = $1
           AND p.team_id IS NULL`,
        [ownerId]
    );

    return result.rows[0];
};