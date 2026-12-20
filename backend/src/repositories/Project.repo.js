import pool from "../config/db.js";
import { getSortOrder } from "../utils/sort.js";
import { escapeLike } from "../../src/utils/escapeLike.js";

export const createProject = async (name, description, ownerId) => {
    const result = await pool.query(`INSERT INTO projects (name,description , owner_id ) VALUES ($1,$2,$3) RETURNING *`, [name, description, ownerId]);
    return result.rows[0];
}

export const findProjectById = async (projectId, ownerId) => {
    const result = await pool.query(`SELECT * FROM projects WHERE id = $1 AND owner_id = $2 AND team_id IS NULL`, [projectId, ownerId]);
    return result.rows[0];
}


const projectSorts = {
    "name:asc": "name ASC, id ASC",
    "name:desc": "name DESC, id ASC",
    "created_at:asc": "created_at ASC, id ASC",
    "created_at:desc": "created_at DESC, id ASC"
};


export const listByOwner = async ({
    ownerId,
    limit,
    offset,
    sort,
    status,
    q
}) => {
    const sortOrder = getSortOrder(sort, projectSorts);
    const searchPattern = q
        ? `%${escapeLike(q)}%`
        : null;

    const [projectsResult, countResult] = await Promise.all([
        pool.query(
            `SELECT *
     FROM projects
     WHERE owner_id = $1
       AND team_id IS NULL
       AND status = $4
       AND (
           $5::text IS NULL
           OR name ILIKE $5 ESCAPE CHR(92)
       )
     ORDER BY ${sortOrder}
     LIMIT $2 OFFSET $3`,
            [ownerId, limit, offset, status, searchPattern]
        ),

        pool.query(
            `SELECT COUNT(*) AS total
     FROM projects
     WHERE owner_id = $1
       AND team_id IS NULL
       AND status = $2 AND ($3::text IS NULL
       OR NAME ILIKE $3 ESCAPE CHR(92))`,
            [ownerId, status, searchPattern]
        )
    ]);

    const total = Number(countResult.rows[0].total);

    if (!Number.isSafeInteger(total)) {
        throw new Error("Project count exceeds the safe integer range");
    }

    return {
        projects: projectsResult.rows,
        total
    };
};

export const updateProject = async (projectId, ownerId, name, description, status) => {
    const result = await pool.query(
        `UPDATE projects SET name = COALESCE($1, name), description = COALESCE($2, description),status =COALESCE($3,status) WHERE id = $4 AND owner_id = $5 AND team_id IS NULL RETURNING *`, [name, description, status, projectId, ownerId]);
    return result.rows[0];
};

export const deleteProject = async (projectId, ownerId) => {
    const result = await pool.query(`DELETE FROM projects WHERE id = $1 AND owner_id = $2 AND team_id IS NULL RETURNING *`, [projectId, ownerId]);
    return result.rows[0];
};




