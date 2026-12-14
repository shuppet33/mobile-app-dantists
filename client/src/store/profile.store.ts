import { atom } from 'jotai';

import type { Profile, ProfileInput } from '$services/clinic.types';
import { getSessionToken } from '$services/session.service';
import { getProfile, updateProfile } from '$services/users.service';
import { getErrorMessage } from '$utils/validation.utils';

export const profileAtom = atom<Profile | null>(null);

export const isProfileLoadingAtom = atom(true);

export const profileErrorAtom = atom('');

const profileRequestAtom = atom<Promise<void> | null>(null);

const profileRequestVersionAtom = atom(0);

export const loadProfileAtom = atom(null, (get, set, shouldReload = false) => {
    const pendingRequest = get(profileRequestAtom);

    if (pendingRequest && !shouldReload) return pendingRequest;

    const token = getSessionToken();
    if (!token) return Promise.resolve();

    const requestVersion = get(profileRequestVersionAtom) + 1;
    set(profileRequestVersionAtom, requestVersion);

    set(isProfileLoadingAtom, true);
    set(profileErrorAtom, '');

    const request: Promise<void> = (async () => {
        try {
            const profile = await getProfile();

            if (get(profileRequestVersionAtom) !== requestVersion || getSessionToken() !== token)
                return;

            set(profileAtom, profile);
        } catch (error) {
            if (get(profileRequestVersionAtom) === requestVersion && getSessionToken() === token) {
                set(profileErrorAtom, getErrorMessage(error));
            }
        } finally {
            if (get(profileRequestVersionAtom) === requestVersion && getSessionToken() === token) {
                set(isProfileLoadingAtom, false);
                set(profileRequestAtom, null);
            }
        }
    })();

    set(profileRequestAtom, request);

    return request;
});

export const updateProfileAtom = atom(null, async (_get, set, profile: ProfileInput) => {
    const token = getSessionToken();
    if (!token) throw new Error('Дождитесь загрузки сессии');
    await updateProfile(profile);
    if (getSessionToken() !== token) throw new Error('Сессия изменилась');
    await set(loadProfileAtom, true);
});

export const resetProfileAtom = atom(null, (get, set, error: string = '') => {
    set(profileRequestVersionAtom, get(profileRequestVersionAtom) + 1);
    set(profileRequestAtom, null);
    set(profileAtom, null);
    set(profileErrorAtom, error);
    set(isProfileLoadingAtom, false);
});
