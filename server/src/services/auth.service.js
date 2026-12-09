import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { usersRepository } from '../repositories/users.repository.js';
import { sessionsRepository } from '../repositories/sessions.repository.js';
import { appointmentsRepository } from '../repositories/appointments.repository.js';
import { transaction } from '../repositories/database.repository.js';
import { tokenHash } from '../middlewares/auth.middleware.js';
import { fail } from '../utils/http.js';
import { user, iso } from '../utils/format.js';

async function newSession(row, connection) {
    const token = randomBytes(32).toString('hex');

    await sessionsRepository.create(row.id, tokenHash(token), connection);

    const session = await sessionsRepository.find(tokenHash(token), connection);

    return {
        token,
        expiresAt: iso(session.expires_at),
        user: user(row)
    };
}

async function current(request, connection) {
    if (!request.token) return null;

    const session = await sessionsRepository.find(tokenHash(request.token), connection, true);

    if (!session) fail(401, 'INVALID_SESSION', 'Недействительная сессия');

    return session;
}

export async function guest(request) {
    if (request.auth) return { token: request.token, expiresAt: iso(request.auth.expires_at), user: user(request.auth) };

    return transaction(async connection =>
        newSession(await usersRepository.create({}, connection), connection)
    );
}

export async function register(request, data) {
    const hash = await bcrypt.hash(data.password, 10);

    return transaction(async connection => {
        if (request.auth) await usersRepository.byId(request.auth.id, connection, true);

        const previous = await current(request, connection);

        if (previous && !previous.is_guest) fail(409, 'ALREADY_REGISTERED', 'Вы уже зарегистрированы');

        if (await usersRepository.byPhone(data.phone, connection)) fail(409, 'PHONE_ALREADY_EXISTS', 'Телефон уже используется');

        let row;

        if (previous) {
            await usersRepository.registerGuest(
                previous.id,
                {
                    ...data,
                    hash
                },
                connection
            );

            await sessionsRepository.revokeOthers(previous.id, 0, connection);

            row = await usersRepository.byId(previous.id, connection);
        } else
            row = await usersRepository.create(
                {
                    ...data,
                    hash
                },
                connection
            );

        return newSession(row, connection);
    });
}

export async function login(request, data) {
    const found = await usersRepository.byPhone(data.phone);

    if (!found || !(await bcrypt.compare(data.password, found.password_hash))) fail(401, 'INVALID_CREDENTIALS', 'Неверный телефон или пароль');

    return transaction(async connection => {
        const ids = [...new Set([found.id, ...(request.auth ? [request.auth.id] : [])])].sort(
            (a, b) => a - b
        );

        for (const id of ids) await usersRepository.byId(id, connection, true);

        const row = await usersRepository.byId(found.id, connection);

        if (row.password_hash !== found.password_hash || row.phone !== data.phone) fail(401, 'INVALID_CREDENTIALS', 'Неверный телефон или пароль');

        const previous = await current(request, connection);

        if (previous?.is_guest) {
            if ((await appointmentsRepository.transferConflicts(previous.id, row.id, connection)).length) fail(409, 'APPOINTMENT_CONFLICT', 'Записи гостя пересекаются с записями аккаунта');

            await appointmentsRepository.transfer(previous.id, row.id, connection);

            await sessionsRepository.revokeOthers(previous.id, 0, connection);
        }

        return newSession(row, connection);
    });
}

export const session = request => ({
    expiresAt: iso(request.auth.expires_at),
    user: user(request.auth)
});

export async function logout(request) {
    await sessionsRepository.revoke(request.auth.session_id);

    return {
        message: 'Выход выполнен'
    };
}

export const changePassword = (request, data) =>
    transaction(async connection => {
        const row = await usersRepository.byId(request.auth.id, connection, true);

        await current(request, connection);

        if (row.is_guest) fail(403, 'GUEST_ACCESS_DENIED', 'Необходима регистрация');

        if (!(await bcrypt.compare(data.currentPassword, row.password_hash))) fail(403, 'INCORRECT_PASSWORD', 'Неверный пароль');

        await usersRepository.updatePassword(row.id, await bcrypt.hash(data.newPassword, 10), connection);

        await sessionsRepository.revokeOthers(row.id, request.auth.session_id, connection);

        return {
            message: 'Пароль успешно изменён'
        };
    });

export const authService = {
    guest,
    register,
    login,
    session,
    logout,
    changePassword
};
