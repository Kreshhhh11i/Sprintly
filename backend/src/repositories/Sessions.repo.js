
import pool from "../config/db.js";

export const createRefreshSession = async ({
    userId,
    refreshTokenHash
}) => {
    const result = await pool.query(`INSERT INTO sessions (user_id,refresh_token_hash,expires_at) VALUES($1,$2,NOW()+ INTERVAL '7 days') RETURNING id`,[userId,refreshTokenHash])
    return result.rows[0];
};
