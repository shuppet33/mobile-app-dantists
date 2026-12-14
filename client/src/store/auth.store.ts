import { atom } from 'jotai';

import { initializeSession, login, logout, register } from '$services/auth.service';
import type { AuthInput } from '$services/clinic.types';
import { getSessionToken } from '$services/session.service';
import { getErrorMessage } from '$utils/validation.utils';

import { loadAppointmentsAtom, resetAppointmentsAtom } from './appointments.store';
import { loadProfileAtom, resetProfileAtom } from './profile.store';

export const sessionAtom = atom<{ expiresAt: string } | null>(null);
export const isAuthInitializingAtom = atom(true);
export const isAuthBusyAtom = atom(false);
export const authErrorAtom = atom('');
const authRequestAtom = atom<Promise<void> | null>(null);

export const initializeAuthAtom = atom(null, (get, set) => {
    const pending = get(authRequestAtom);
    if (pending) return pending;
    if (get(isAuthBusyAtom)) return Promise.resolve();
    set(isAuthInitializingAtom, true);
    set(authErrorAtom, '');

    const request = (async () => {
        try {
            const session = await initializeSession();
            set(sessionAtom, session);
            await Promise.all([set(loadProfileAtom, true), set(loadAppointmentsAtom, true)]);
        } catch (cause) {
            const error = getErrorMessage(cause);
            set(authErrorAtom, error);
            set(resetProfileAtom, error);
            set(resetAppointmentsAtom, error);
        } finally {
            set(isAuthInitializingAtom, false);
            set(authRequestAtom, null);
        }
    })();
    set(authRequestAtom, request);

    return request;
});

export const expireAuthAtom = atom(null, (get, set) => {
    set(sessionAtom, null);
    set(resetProfileAtom);
    set(resetAppointmentsAtom);
    if (get(isAuthBusyAtom) || get(isAuthInitializingAtom)) {
        set(authErrorAtom, 'Сессия истекла. Повторите загрузку.');

        return;
    }
    void set(initializeAuthAtom);
});

export const authenticateAtom = atom(null, async (get, set, input: AuthInput) => {
    if (get(isAuthBusyAtom) || get(isAuthInitializingAtom))
        throw new Error('Дождитесь завершения загрузки');
    const previousToken = getSessionToken();
    set(isAuthBusyAtom, true);
    set(authErrorAtom, '');
    try {
        let session: { expiresAt: string };
        if (input.mode === 'register') {
            session = await register({
                fullName: input.fullName,
                phone: input.phone,
                password: input.password,
            });
        } else {
            session = await login({ phone: input.phone, password: input.password });
        }
        set(resetProfileAtom);
        set(resetAppointmentsAtom);
        set(sessionAtom, session);
        await Promise.all([set(loadProfileAtom, true), set(loadAppointmentsAtom, true)]);
    } catch (cause) {
        if (getSessionToken() !== previousToken) {
            set(sessionAtom, null);
            set(resetProfileAtom);
            set(resetAppointmentsAtom);
        }
        set(authErrorAtom, getErrorMessage(cause));
        throw cause;
    } finally {
        set(isAuthBusyAtom, false);
        if (!get(sessionAtom)) await set(initializeAuthAtom);
    }
});

export const logoutAtom = atom(null, async (get, set) => {
    if (get(isAuthBusyAtom) || get(isAuthInitializingAtom)) return;
    set(isAuthBusyAtom, true);
    try {
        await logout();
        set(sessionAtom, null);
        set(resetProfileAtom);
        set(resetAppointmentsAtom);
    } catch (cause) {
        if (!getSessionToken()) {
            set(sessionAtom, null);
            set(resetProfileAtom);
            set(resetAppointmentsAtom);
        }
        set(authErrorAtom, getErrorMessage(cause));
        throw cause;
    } finally {
        set(isAuthBusyAtom, false);
        if (!getSessionToken()) await set(initializeAuthAtom);
    }
});
