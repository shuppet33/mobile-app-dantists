import { ApiError, apiRequest } from './api.service';
import type {
    AuthResponse,
    Credentials,
    PasswordInput,
    Registration,
    SessionInfo,
} from './clinic.types';
import { clearSession, readSession, saveSession } from './session.service';

let initialization: Promise<{ expiresAt: string }> | null = null;

const saveAuthSession = async (response: AuthResponse) => {
    await saveSession({
        token: response.token,
        expiresAt: response.expiresAt,
    });

    return { expiresAt: response.expiresAt };
};

export const createGuestSession = async () => {
    const response = await apiRequest<AuthResponse>('/auth/guest', { method: 'POST' });

    return saveAuthSession(response);
};

export const getSession = () => apiRequest<SessionInfo>('/auth/session');

export const initializeSession = () => {
    if (initialization) return initialization;

    initialization = (async () => {
        try {
            const stored = await readSession();
            if (stored) {
                try {
                    const session = await getSession();

                    await saveSession({ token: stored.token, expiresAt: session.expiresAt });

                    return { expiresAt: session.expiresAt };
                } catch (error) {
                    if (
                        !(error instanceof ApiError) ||
                        error.status !== 401 ||
                        error.code !== 'INVALID_SESSION'
                    )
                        throw error;
                    await clearSession();
                }
            }

            return await createGuestSession();
        } finally {
            initialization = null;
        }
    })();

    return initialization;
};

export const register = async (input: Registration) => {
    const response = await apiRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(input),
    });

    return saveAuthSession(response);
};

export const login = async (input: Credentials) => {
    const response = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(input),
    });

    return saveAuthSession(response);
};

export const logout = async (): Promise<void> => {
    await apiRequest('/auth/logout', { method: 'POST' });
    await clearSession();
};

export const changePassword = (input: PasswordInput) =>
    apiRequest<{ message: string }>('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify(input),
    });
