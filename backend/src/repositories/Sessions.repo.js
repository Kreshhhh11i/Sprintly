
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

        // STEP 1: Find the session family
        const familyResult = await client.query(
            `SELECT family_id
             FROM sessions
             WHERE refresh_token_hash = $1`,
            [oldTokenHash]
        );

        if (familyResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return { status: "invalid" };
        }

        const familyId = familyResult.rows[0].family_id;

        // STEP 2: Acquire family-level advisory lock
        await client.query(
            `SELECT pg_advisory_xact_lock(
                hashtextextended($1::text, 0)
            )`,
            [familyId]
        );

        // STEP 3: Find and lock the old session
        const result = await client.query(
            `SELECT
                id,
                user_id,
                family_id,
                revoked_at,
                revocation_reason,
                expires_at > LOCALTIMESTAMP AS not_expired,
                revoked_at > LOCALTIMESTAMP
                    - INTERVAL '10 seconds' AS recently_revoked
             FROM sessions
             WHERE refresh_token_hash = $1
             FOR UPDATE`,
            [oldTokenHash]
        );

        const oldSession = result.rows[0];

        // STEP 4: Check session validity
        if (!oldSession) {
            await client.query("ROLLBACK");
            return { status: "invalid" };
        }


        if (oldSession.revoked_at !== null) {

            if (
                oldSession.revocation_reason === "rotated" &&
                oldSession.recently_revoked === false
            ) {
                // Revoke the active sessions in this family
                const revokedCount = await revokeSessionFamily(
                    client,
                    oldSession.family_id
                );

                // Save changes and end the transaction
                await client.query("COMMIT");

                return {
                    status: "suspected_reuse",
                    familyId: oldSession.family_id,
                    revokedCount
                };
            }

            // Other revoked tokens: reject without changes
            await client.query("ROLLBACK");

            return {
                status: "revoked",
                userId: oldSession.user_id,
                familyId: oldSession.family_id,
                reason: oldSession.revocation_reason
            };
        }


        if (!oldSession.not_expired) {
            await client.query("ROLLBACK");
            return { status: "expired" };
        }

        // STEP 5: Check user's account status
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

        // STEP 6: Revoke the old session
        await client.query(
            `UPDATE sessions
             SET revoked_at = LOCALTIMESTAMP,
                 revocation_reason = 'rotated'
             WHERE id = $1`,
            [oldSession.id]
        );

        // STEP 7: Create a replacement session
        const newSession = await client.query(
            `INSERT INTO sessions (
                user_id,
                family_id,
                refresh_token_hash,
                expires_at
             )
             VALUES (
                $1,
                $2,
                $3,
                LOCALTIMESTAMP + INTERVAL '7 days'
             )
             RETURNING id`,
            [
                oldSession.user_id,
                oldSession.family_id,
                newTokenHash
            ]
        );

        // STEP 8: Commit transaction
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





export const revokeSessionFamily = async (client, familyId) => {
    const result = await client.query(
        `UPDATE sessions
         SET revoked_at = LOCALTIMESTAMP,
             revocation_reason = 'reuse_detected'
         WHERE family_id = $1
           AND revoked_at IS NULL
         RETURNING id`,
        [familyId]
    );

    return result.rowCount;
};




export const logoutCurrentSession = async (refreshTokenHash) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        console.log("Repository reached");
        const familyResult = await client.query(
            `SELECT family_id
             FROM sessions
             WHERE refresh_token_hash = $1`,
            [refreshTokenHash]
        );

        if (familyResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return { status: "not_found" };
        }

        const familyId = familyResult.rows[0].family_id;
        await client.query(
            `SELECT pg_advisory_xact_lock(
                hashtextextended($1::text, 0)
            )`,
            [familyId]
        );
        const sessionResult = await client.query(
            `SELECT id, revoked_at,
                    expires_at > LOCALTIMESTAMP AS not_expired
             FROM sessions
             WHERE refresh_token_hash = $1
             FOR UPDATE`,
            [refreshTokenHash]
        );

        const session = sessionResult.rows[0];

        if (
            !session ||
            session.revoked_at !== null ||
            !session.not_expired
        ) {
            await client.query("ROLLBACK");
            return { status: "invalid" };
        }

        await client.query(`UPDATE sessions SET revoked_at = LOCALTIMESTAMP,revocation_reason = 'logout'
            WHERE family_id = $1 AND revoked_at IS NULL`, [familyId]);
        await client.query("COMMIT");
        return {
            status: "logged_out",
            revokedCount: sessionResult.rowCount,

        }


    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

export const logoutAllSessions = async (userId) => {
    const result = await pool.query(`UPDATE sessions SET revoked_at = LOCALTIMESTAMP , revocation_reason = 'logout_all' WHERE user_id = $1 AND revoked_at IS NULL`, [userId]);
    return result.rowCount;

};
