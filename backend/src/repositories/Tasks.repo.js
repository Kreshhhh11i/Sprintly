import pool from "../config/db.js";
import { escapeLike } from "../utils/escapeLike.js";
import { getSortOrder } from "../utils/sort.js";


export const createTask = async (
    projectId,
    createdBy,
    title,
    description
) => {
    const result = await pool.query(
        `INSERT INTO tasks(project_id, created_by, title, description)
         VALUES($1, $2, $3, $4)
         RETURNING *, to_char(due_date, 'YYYY-MM-DD') AS due_date`,
        [projectId, createdBy, title, description]
    );

    return result.rows[0];
};


export const getTaskById = async (projectId, taskId) => {
    const result = await pool.query(
        `SELECT *, to_char(due_date, 'YYYY-MM-DD') AS due_date
         FROM tasks
         WHERE project_id = $1 AND id = $2`,
        [projectId, taskId]
    );

    return result.rows[0];
};


const taskSorts = {
    "title:asc": "title ASC, id ASC",
    "title:desc": "title DESC, id ASC",
    "created_at:asc": "created_at ASC, id ASC",
    "created_at:desc": "created_at DESC, id ASC"
};




export const listTasksByProject = async ({
    projectId,
    limit,
    offset,
    sort,
    status,
    priority,
    q,
    due_after,
    due_before
}) => {
    const sortOrder = getSortOrder(sort, taskSorts);

    const searchPattern = q
        ? `%${escapeLike(q)}%`
        : null;

    const [taskResult, countResult] = await Promise.all([
        pool.query(
            `SELECT *, to_char(due_date, 'YYYY-MM-DD') AS due_date
             FROM tasks
             WHERE project_id = $1
               AND ($2::text IS NULL OR status = $2)
               AND ($3::text IS NULL OR priority = $3)
               AND (
                   $6::text IS NULL
                   OR title ILIKE $6 ESCAPE CHR(92)
               )
               AND ($7::date IS NULL OR due_date >= $7::date)
               AND ($8::date IS NULL OR due_date < ($8::date + 1))
             ORDER BY ${sortOrder}
             LIMIT $4 OFFSET $5`,
            [
                projectId,
                status ?? null,
                priority ?? null,
                limit,
                offset,
                searchPattern,
                due_after ?? null,
                due_before ?? null
            ]
        ),

        pool.query(
            `SELECT COUNT(*) AS total
             FROM tasks
             WHERE project_id = $1
               AND ($2::text IS NULL OR status = $2)
               AND ($3::text IS NULL OR priority = $3)
               AND (
                   $4::text IS NULL
                   OR title ILIKE $4 ESCAPE CHR(92)
               )
               AND ($5::date IS NULL OR due_date >= $5::date)
               AND ($6::date IS NULL OR due_date < ($6::date + 1))`,
            [
                projectId,
                status ?? null,
                priority ?? null,
                searchPattern,
                due_after ?? null,
                due_before ?? null
            ]
        )
    ]);

    const total = Number(countResult.rows[0].total);

    if (!Number.isSafeInteger(total)) {
        throw new Error("Task count exceeds the safe integer range");
    }

    return {
        tasks: taskResult.rows,
        total
    };
};

const ownerTaskSorts = {
    "title:asc": "t.title ASC, t.id ASC",
    "title:desc": "t.title DESC, t.id ASC",
    "created_at:asc": "t.created_at ASC, t.id ASC",
    "created_at:desc": "t.created_at DESC, t.id ASC"
};
export const listTasksByOwner = async ({
    ownerId,
    limit,
    offset,
    sort,
    status,
    priority,
    q,
    due_after,
    due_before
}) => {
    const sortOrder = getSortOrder(sort, ownerTaskSorts);
    const searchPattern = q
        ? `%${escapeLike(q)}%`
        : null;

    const [taskResult, countResult] = await Promise.all([
        pool.query(
            `SELECT
                 t.*,
                 to_char(t.due_date, 'YYYY-MM-DD') AS due_date
             FROM tasks t
             INNER JOIN projects p
                 ON t.project_id = p.id
             WHERE p.owner_id = $1
               AND p.team_id IS NULL
               AND($4::TEXT IS NULL OR t.status = $4)
               AND($5::TEXT IS NULL OR t.priority = $5)
               AND (
                   $6::text IS NULL
                   OR t.title ILIKE $6 ESCAPE CHR(92))
                   AND ($7::date IS NULL OR t.due_date >= $7::date)
               AND ($8::date IS NULL OR t.due_date < ($8::date + 1))

             ORDER BY ${sortOrder}
             LIMIT $2 OFFSET $3`,
            [ownerId, limit, offset, status ?? null, priority ?? null, searchPattern, due_after ?? null, due_before ?? null]
        ),

        pool.query(
            `SELECT COUNT(*) AS total
             FROM tasks t
             INNER JOIN projects p
                 ON t.project_id = p.id
             WHERE p.owner_id = $1
               AND p.team_id IS NULL
               AND($2::TEXT IS NULL OR t.status = $2)
               AND($3::TEXT IS NULL OR t.priority = $3)
               AND (
                   $4::text IS NULL
                   OR t.title ILIKE $4 ESCAPE CHR(92)
               )
                  AND ($5::date IS NULL OR due_date >= $5::date)
               AND ($6::date IS NULL OR due_date < ($6::date + 1)) `,
            [ownerId, status ?? null, priority ?? null, searchPattern, due_after ?? null, due_before ?? null]
        )
    ]);

    const total = Number(countResult.rows[0].total);

    if (!Number.isSafeInteger(total)) {
        throw new Error("Task count exceeds the safe integer range");
    }

    return {
        tasks: taskResult.rows,
        total
    };
};


export const updateTask = async (
    projectId,
    taskId,
    title,
    description,
    status,
    priority,
    dueDate
) => {
    const result = await pool.query(
        `UPDATE tasks
         SET
             title = COALESCE($1, title),
             description = COALESCE($2, description),
             status = COALESCE($3, status),
             priority = COALESCE($4, priority),

             completed_at = CASE
                 WHEN $3 IS NULL THEN completed_at
                 WHEN $3 = 'done' THEN COALESCE(completed_at, NOW())
                 ELSE NULL
             END,

             due_date = CASE
                 WHEN $8::boolean THEN $5::date
                 ELSE due_date
             END,

             updated_at = NOW()
         WHERE
             id = $6
             AND project_id = $7
         RETURNING *, to_char(due_date, 'YYYY-MM-DD') AS due_date`,
        [
            title,
            description,
            status,
            priority,
            dueDate,
            taskId,
            projectId,
            dueDate !== undefined
        ]
    );

    return result.rows[0];
};


export const deleteTask = async (projectId, taskId) => {
    const result = await pool.query(
        `DELETE FROM tasks
         WHERE project_id = $1 AND id = $2
         RETURNING *, to_char(due_date, 'YYYY-MM-DD') AS due_date`,
        [projectId, taskId]
    );

    return result.rows[0];
};