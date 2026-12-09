import { rows } from './database.repository.js';

export async function byId(id, connection, lock = false) {
    return (
        await rows(
            `
                SELECT
                    *
                FROM users
                WHERE id = ?
            ` + (lock ? ' FOR UPDATE' : ''),
            [id],
            connection
        )
    )[0];
}

export async function byPhone(phone, connection) {
    return (
        await rows(
            `
                SELECT
                    *
                FROM users
                WHERE phone = ?
                    AND is_guest = false
            `,
            [phone],
            connection
        )
    )[0];
}

export async function create(data, connection) {
    const insertResult = await rows(
        `
            INSERT INTO users (full_name, phone, password_hash, is_guest)
            VALUES
                (?, ?, ?, ?)
        `,
        [data.fullName ?? null, data.phone ?? null, data.hash ?? null, !data.hash],
        connection
    );

    return byId(insertResult.insertId, connection);
}

export const registerGuest = (id, data, connection) =>
    rows(
        `
            UPDATE users
            SET
                full_name = ?,
                phone = ?,
                password_hash = ?,
                is_guest = false
            WHERE id = ?
        `,
        [data.fullName, data.phone, data.hash, id],
        connection
    );

export const updateProfile = (id, name, phone, connection) =>
    rows(
        `
            UPDATE users
            SET
                full_name = ?,
                phone = ?
            WHERE id = ?
        `,
        [name, phone, id],
        connection
    );

export const updatePassword = (id, hash, connection) =>
    rows(
        `
            UPDATE users
            SET
                password_hash = ?
            WHERE id = ?
        `,
        [hash, id],
        connection
    );

export const usersRepository = {
    byId,
    byPhone,
    create,
    registerGuest,
    updateProfile,
    updatePassword
};
