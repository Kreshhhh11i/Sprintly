import pool from "../config/db.js";

export const createTeam = async ({ name, description, ownerId }) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const result = await client.query(
            `INSERT INTO teams (name, description, owner_id)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name, description, ownerId]
        );

        const team = result.rows[0];

        await client.query(
            `INSERT INTO team_members (team_id, user_id, role)
             VALUES ($1, $2, $3)`,
            [team.id, ownerId, "admin"]
        );

        await client.query("COMMIT");

        return team;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const listTeamsByUser = async (userId) => {
    const result = await pool.query(
        `SELECT t.*, tm.role
         FROM team_members tm
         JOIN teams t ON tm.team_id = t.id
         WHERE tm.user_id = $1`
        ,
        [userId]
    );

    return result.rows;
};

export const teamMemberCheck = async (teamId, userId) => {
    const result = await pool.query(`SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2`, [teamId, userId])
    return result.rows[0];
};

export const findTeamById = async (teamId) => {
    const result = await pool.query(`SELECT * FROM teams WHERE id = $1`, [teamId]);
    return result.rows[0];
};