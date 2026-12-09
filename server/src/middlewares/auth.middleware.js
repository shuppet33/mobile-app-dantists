import { createHash } from 'node:crypto';
import { find } from '../repositories/sessions.repository.js';
import { fail } from '../utils/http.js';

export const tokenHash = token => createHash('sha256').update(token).digest('hex');

export async function optionalAuth(request, response, next) {
    const header = request.get('authorization');

    if (header !== undefined) {
        if (!/^Bearer [a-f0-9]{64}$/.test(header)) fail(401, 'INVALID_SESSION', 'Недействительная сессия');

        request.token = header.slice(7);

        request.auth = await find(tokenHash(request.token));

        if (!request.auth) fail(401, 'INVALID_SESSION', 'Недействительная сессия');
    }

    next();
}

export async function auth(request, response, next) {
    await optionalAuth(request, response, () => {});

    if (!request.auth) fail(401, 'INVALID_SESSION', 'Необходима авторизация');

    next();
}

export function registered(request, response, next) {
    if (request.auth.is_guest) fail(403, 'GUEST_ACCESS_DENIED', 'Необходима регистрация');

    next();
}
