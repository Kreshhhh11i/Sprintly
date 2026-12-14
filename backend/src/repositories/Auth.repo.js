import pool from "../config/db.js";

export const activateUserByVerificationToken = async (tokenHash) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const result = await client.query(`UPDATE auth_tokens SET used_at = NOW() WHERE token_hash = $1 AND token_type = 'email_verification' AND used_at IS NULL AND expires_at >NOW() RETURNING user_id`, [tokenHash]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }
        const userId = result.rows[0].user_id;
        const userResult = await client.query(
            `UPDATE users
            SET account_status = 'active',
            email_verified_at = CURRENT_TIMESTAMP
            WHERE id = $1
            AND account_status = 'pending'
            RETURNING id`,
            [userId]
        );
        if (userResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        await client.query("COMMIT");
        return userId;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};

export const findPendingUserByEmail = async (email) => {
    const result = await pool.query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND account_status = 'pending' `, [email]);
    return result.rows[0];
};


export const findLatestVerificationTokenByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT created_at
         FROM auth_tokens
         WHERE user_id = $1
           AND token_type = 'email_verification'
         ORDER BY created_at DESC
         LIMIT 1`,
        [userId]
    );

    return result.rows[0];
};



export const replaceEmailVerificationToken = async ({
    userId,
    newTokenHash
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // STEP 1: Lock the pending user
        const userResult = await client.query(
            `SELECT id
             FROM users
             WHERE id = $1
               AND account_status = 'pending'
             FOR UPDATE`,
            [userId]
        );

        if (userResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "not_pending" };
        }

        // STEP 2: Check the 60-second cooldown in PostgreSQL
        const latestResult = await client.query(
            `SELECT
                (created_at > LOCALTIMESTAMP - INTERVAL '60 seconds')
                AS cooldown_active
             FROM auth_tokens
             WHERE user_id = $1
               AND token_type = 'email_verification'
             ORDER BY created_at DESC
             LIMIT 1`,
            [userId]
        );

        const latestToken = latestResult.rows[0];

        // STEP 3: Stop if cooldown is active
        if (latestToken?.cooldown_active) {
            await client.query("ROLLBACK");
            return { status: "cooldown" };
        }

        // STEP 4: Invalidate previous unused tokens
        await client.query(
            `UPDATE auth_tokens
             SET used_at = NOW()
             WHERE user_id = $1
               AND token_type = 'email_verification'
               AND used_at IS NULL`,
            [userId]
        );

        // STEP 5: Insert new token with a 2-hour expiry
        await client.query(
            `INSERT INTO auth_tokens
                (user_id, token_hash, token_type, expires_at)
             VALUES
                ($1, $2, 'email_verification',
                 NOW() + INTERVAL '2 hours')`,
            [userId, newTokenHash]
        );

        // STEP 6: Commit the transaction
        await client.query("COMMIT");

        return { status: "replaced" };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


export const replacePasswordResetToken = async ({
    userId,
    tokenHash
}) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await client.query(`SELECT id FROM users WHERE id = $1 AND account_status = 'active' FOR UPDATE`, [userId]);
        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "not_eligible" }
        }

        await client.query(`UPDATE auth_tokens SET used_at = LOCALTIMESTAMP WHERE user_id = $1 AND token_type = 'password_reset' AND used_at IS NULL`, [userId]);
        await client.query(`INSERT INTO auth_tokens (user_id,token_hash,token_type,expires_at) VALUES($1,$2,'password_reset',LOCALTIMESTAMP + INTERVAL '30 MINUTES' )`, [userId, tokenHash])
        await client.query("COMMIT");
        return { status: "created" };


    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release()

    }
};

export const resetPasswordByToken = async ({
    tokenHash,
    newPasswordHash
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const tokenOwner = await client.query(
            `SELECT user_id FROM auth_tokens
             WHERE token_hash = $1
             AND token_type = 'password_reset'`,
            [tokenHash]
        );

        if (tokenOwner.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "invalid_token" };
        }

        const userId = tokenOwner.rows[0].user_id;

        const userResult = await client.query(
            `SELECT id FROM users
             WHERE id = $1
             AND account_status = 'active'
             FOR UPDATE`,
            [userId]
        );

        if (userResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "invalid_token" };
        }

        const tokenResult = await client.query(
            `UPDATE auth_tokens
             SET used_at = clock_timestamp()::timestamp
             WHERE token_hash = $1
             AND user_id = $2
             AND token_type = 'password_reset'
             AND used_at IS NULL
             AND expires_at > clock_timestamp()::timestamp
             RETURNING user_id`,
            [tokenHash, userId]
        );

        if (tokenResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "invalid_token" };
        }
        await client.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [newPasswordHash, userId]);
        await client.query(
            `UPDATE sessions
     SET revoked_at = clock_timestamp()::timestamp,
         revocation_reason = 'password_reset'
     WHERE user_id = $1
     AND revoked_at IS NULL`,
            [userId]
        );
        await client.query("COMMIT");
        return { status: "reset" };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();

    }
};

export const findUserByPasswordResetToken = async (tokenHash) => {

    // Find the valid password reset token
    const tokenResult = await pool.query(
        `SELECT user_id FROM auth_tokens
         WHERE token_hash = $1
         AND token_type = 'password_reset'
         AND used_at IS NULL
         AND expires_at > clock_timestamp()::timestamp`,
        [tokenHash]
    );

    if (tokenResult.rowCount === 0) {
        return null;
    }

    const userId = tokenResult.rows[0].user_id;

    // Retrieve the associated active user
    const userResult = await pool.query(
        `SELECT id, email FROM users
         WHERE id = $1
         AND account_status = 'active'`,
        [userId]
    );

    if (userResult.rowCount === 0) {
        return null;
    }

    return userResult.rows[0];
};

export const changePasswordByUserId = async ({
    userId,
    expectedPasswordHash,
    newPasswordHash,
    currentRefreshTokenHash
}) => {
    const client = await pool.connect();

    try {
        // TODO 1 & 2: Begin transaction
        await client.query("BEGIN");

        // TODO 3: Retrieve and lock the active user
        const userResult = await client.query(
            `SELECT id, password_hash FROM users
             WHERE id = $1
             AND account_status = 'active'
             FOR UPDATE`,
            [userId]
        );

        if (userResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "not_eligible" };
        }

        // TODO 4: Check whether credentials have changed
        if (userResult.rows[0].password_hash !== expectedPasswordHash) {
            await client.query("ROLLBACK");
            return { status: "credentials_changed" };
        }

        // TODO 5: Retrieve and lock the current session
        const sessionResult = await client.query(
            `SELECT id FROM sessions
             WHERE refresh_token_hash = $1
             AND user_id = $2
             AND revoked_at IS NULL
             AND expires_at > clock_timestamp()::timestamp
             FOR UPDATE`,
            [currentRefreshTokenHash, userId]
        );

        if (sessionResult.rowCount === 0) {
            await client.query("ROLLBACK");
            return { status: "invalid_session" };
        }

        const currentSessionId = sessionResult.rows[0].id;

        // TODO 6: Update the password hash
        await client.query(
            `UPDATE users
             SET password_hash = $1
             WHERE id = $2`,
            [newPasswordHash, userId]
        );

        // TODO 7: Revoke all other sessions
        await client.query(
            `UPDATE sessions
             SET revoked_at = clock_timestamp()::timestamp,
                 revocation_reason = 'password_change'
             WHERE user_id = $1
             AND revoked_at IS NULL
             AND id <> $2`,
            [userId, currentSessionId]
        );

        // TODO 8: Invalidate outstanding password reset tokens
        await client.query(
            `UPDATE auth_tokens
             SET used_at = clock_timestamp()::timestamp
             WHERE user_id = $1
             AND token_type = 'password_reset'
             AND used_at IS NULL`,
            [userId]
        );

        // TODO 9: Commit transaction
        await client.query("COMMIT");

        return { status: "changed" };

    } catch (error) {
        // TODO 10: Rollback and propagate error
        await client.query("ROLLBACK");
        throw error;

    } finally {
        // TODO 11: Release database client
        client.release();
    }
};


