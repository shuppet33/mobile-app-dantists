import type { ApiResponse } from './api.types';
import { expireSession, getSessionToken } from './session.service';

export const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
    constructor(
        public status: number,
        public code: string,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const apiRequest = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    if (!API_URL) throw new Error('Не задан адрес сервера EXPO_PUBLIC_API_URL');
    const token = getSessionToken();
    const headers = new Headers(options?.headers);
    if (options?.body) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', 'Bearer ' + token);

    let response: Response;
    try {
        response = await fetch(API_URL + endpoint, { ...options, headers });
    } catch {
        throw new Error('Сервер недоступен. Проверьте подключение и попробуйте снова.');
    }

    let result: ApiResponse<T>;
    try {
        result = await response.json();
    } catch {
        throw new ApiError(response.status, 'INVALID_RESPONSE', 'Сервер вернул некорректный ответ');
    }

    if (!result || typeof result.success !== 'boolean') {
        throw new ApiError(response.status, 'INVALID_RESPONSE', 'Сервер вернул некорректный ответ');
    }

    if (!result.success) {
        const isExpired = response.status === 401 && result.error.code === 'INVALID_SESSION';
        if (isExpired && token && endpoint !== '/auth/session') await expireSession(token);
        throw new ApiError(response.status, result.error.code, result.error.message);
    }
    if (!response.ok) throw new ApiError(response.status, 'HTTP_ERROR', 'Ошибка запроса к серверу');

    return result.data;
};
