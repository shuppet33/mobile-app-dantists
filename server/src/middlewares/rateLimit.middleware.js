import { fail } from '../utils/http.js';

const attempts = new Map();

const windowMs = 15 * 60 * 1000;

const timer = setInterval(() => {
    for (const [key, value] of attempts) if (value.until <= Date.now()) attempts.delete(key);
}, windowMs);

timer.unref();

export function rateLimit(request, response, next) {
    const key = request.ip + request.path;

    let entry = attempts.get(key);

    if (!entry || entry.until <= Date.now()) {
        entry = {
            count: 0,
            until: Date.now() + windowMs
        };

        attempts.set(key, entry);
    }

    if (++entry.count > 20) {
        response.set('Retry-After', String(Math.ceil((entry.until - Date.now()) / 1000)));

        fail(429, 'TOO_MANY_REQUESTS', 'Слишком много запросов, попробуйте позже');
    }

    next();
}
