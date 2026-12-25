import pool from "../config/db.js";

export const getDashboardStats = async (ownerId) => {
    const result = await pool.query(
        `SELECT
            COUNT(*) FILTER (WHERE t.status = 'todo') AS todo,
            COUNT(*) FILTER (WHERE t.status = 'in_progress') AS in_progress,
            COUNT(*) FILTER (WHERE t.status = 'done') AS done,
            COUNT(*) FILTER (WHERE t.due_date< CURRENT_DATE AND t.status <> 'done'  ) AS overdue,
            COUNT(*) FILTER (WHERE t.due_date >= CURRENT_DATE AND t.due_date < CURRENT_DATE + 8 AND t.status <> 'done' ) AS due_soon
         FROM tasks t
         INNER JOIN projects p ON t.project_id = p.id
         WHERE p.owner_id = $1
           AND p.team_id IS NULL`,
        [ownerId]
    );

    return result.rows[0];
};


export const getRecentTasks = async (ownerId) => {
    const limit = 5;

    const result = await pool.query(
        `SELECT
            t.*,
            to_char(t.due_date, 'YYYY-MM-DD') AS due_date
         FROM tasks t
         INNER JOIN projects p ON t.project_id = p.id
         WHERE p.owner_id = $1
           AND p.team_id IS NULL
         ORDER BY t.created_at DESC, t.id ASC
         LIMIT $2`,
        [ownerId, limit]
    );

    return result.rows;
};