import { rows } from './database.repository.js';

export async function find(hash, connection, lock = false) {
    return (
        await rows(
            `
                SELECT
                    sessions.id AS session_id,
                    sessions.expires_at,
                    users.*
                FROM sessions
                    JOIN users ON users.id = sessions.user_id
                WHERE sessions.token_hash = ?
                    AND sessions.revoked_at IS NULL
                    AND sessions.expires_at > NOW()
            ` + (lock ? ' FOR UPDATE' : ''),
            [hash],
            connection
        )
    )[0];
}

export const create = (userId, hash, connection) =>
    rows(
        `
            INSERT INTO sessions (user_id, token_hash, expires_at)
            VALUES
                (?, ?, NOW() + INTERVAL 30 DAY)
        `,
        [userId, hash],
        connection
    );

export const revoke = (id, connection) =>
    rows(
        `
            UPDATE sessions
            SET
                revoked_at = NOW()
            WHERE id = ?
        `,
        [id],
        connection
    );

export const revokeOthers = (id, keep, connection) =>
    rows(
        `
            UPDATE sessions
            SET
                revoked_at = NOW()
            WHERE user_id = ?
                AND id <> ?
                AND revoked_at IS NULL
        `,
        [id, keep],
        connection
    );

export const sessionsRepository = {
    find,
    create,
    revoke,
    revokeOthers
};
