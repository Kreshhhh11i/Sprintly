
import pool from "../config/db.js";

export const createRefreshSession = async ({
    userId,
    refreshTokenHash
}) => {
    const result = await pool.query(`INSERT INTO sessions (user_id,refresh_token_hash,expires_at) VALUES($1,$2,NOW()+ INTERVAL '7 days') RETURNING id`, [userId, refreshTokenHash])
    return result.rows[0];
};





export const rotateRefreshSession = async ({
    oldTokenHash,
    newTokenHash
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // STEP 1: Find and lock the old session
        const result = await client.query(
            `SELECT id, user_id, revoked_at,
                    expires_at > LOCALTIMESTAMP AS not_expired
             FROM sessions
             WHERE refresh_token_hash = $1
             FOR UPDATE`,
            [oldTokenHash]
        );

        const oldSession = result.rows[0];

        // STEP 2: Check session validity
        if (
            !oldSession ||
            oldSession.revoked_at !== null ||
            !oldSession.not_expired
        ) {
            await client.query("ROLLBACK");
            return { status: "invalid" };
        }

        // STEP 3: Check the user's account status
        const userResult = await client.query(
            `SELECT account_status
             FROM users
             WHERE id = $1`,
            [oldSession.user_id]
        );

        if (userResult.rows[0]?.account_status !== "active") {
            await client.query("ROLLBACK");
            return { status: "inactive" };
        }

        // STEP 4: Revoke the old session
        await client.query(
            `UPDATE sessions
             SET revoked_at = LOCALTIMESTAMP
             WHERE id = $1`,
            [oldSession.id]
        );

        // STEP 5: Create the new session
        const newSession = await client.query(
            `INSERT INTO sessions
             (user_id, refresh_token_hash, expires_at)
             VALUES
             ($1, $2, LOCALTIMESTAMP + INTERVAL '7 days')
             RETURNING id`,
            [oldSession.user_id, newTokenHash]
        );

        // STEP 6: Commit
        await client.query("COMMIT");

        return {
            status: "rotated",
            userId: oldSession.user_id,
            sessionId: newSession.rows[0].id
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};
