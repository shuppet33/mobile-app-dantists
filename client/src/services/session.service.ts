import { Platform } from 'react-native';
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';

import type { Session } from './clinic.types';

const SESSION_KEY = 'dentistry.session';
let currentSession: Session | null = null;
let expirationHandler: (() => void) | null = null;

export const getSessionToken = () => currentSession?.token;

export const readSession = async (): Promise<Session | null> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') return null;
    if (currentSession) return currentSession;

    let stored: string | null;
    if (Platform.OS === 'web') {
        stored = window.localStorage.getItem(SESSION_KEY);
    } else {
        stored = await getItemAsync(SESSION_KEY);
    }
    if (!stored) {
        currentSession = null;

        return null;
    }

    let session: unknown;
    try {
        session = JSON.parse(stored);
    } catch {
        throw new Error('Не удалось прочитать сохранённую сессию');
    }
    if (typeof session !== 'object' || session === null)
        throw new Error('Не удалось прочитать сессию');
    if (!('token' in session) || !('expiresAt' in session))
        throw new Error('Не удалось прочитать сессию');
    if (typeof session.token !== 'string' || typeof session.expiresAt !== 'string')
        throw new Error('Не удалось прочитать сессию');

    currentSession = { token: session.token, expiresAt: session.expiresAt };

    return currentSession;
};

export const saveSession = async (session: Session): Promise<void> => {
    currentSession = session;
    const stored = JSON.stringify(session);
    if (Platform.OS === 'web') {
        window.localStorage.setItem(SESSION_KEY, stored);
    } else {
        await setItemAsync(SESSION_KEY, stored);
    }
};

export const clearSession = async (): Promise<void> => {
    currentSession = null;
    if (Platform.OS === 'web') {
        window.localStorage.removeItem(SESSION_KEY);
    } else {
        await deleteItemAsync(SESSION_KEY);
    }
};

export const expireSession = async (token: string): Promise<void> => {
    if (getSessionToken() !== token) return;
    try {
        await clearSession();
    } finally {
        expirationHandler?.();
    }
};

export const subscribeSessionExpiration = (handler: () => void) => {
    expirationHandler = handler;

    return () => {
        expirationHandler = null;
    };
};
