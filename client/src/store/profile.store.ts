import { atom } from 'jotai';

import type { Profile, ProfileInput } from '$services/clinic.types';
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

    const requestVersion = get(profileRequestVersionAtom) + 1;
    set(profileRequestVersionAtom, requestVersion);

    set(isProfileLoadingAtom, true);
    set(profileErrorAtom, '');

    const request: Promise<void> = (async () => {
        try {
            const profile = await getProfile();

            if (get(profileRequestVersionAtom) !== requestVersion) return;

            set(profileAtom, profile);
        } catch (error) {
            if (get(profileRequestVersionAtom) === requestVersion) {
                set(profileErrorAtom, getErrorMessage(error));
            }
        } finally {
            if (get(profileRequestVersionAtom) === requestVersion) {
                set(isProfileLoadingAtom, false);
                set(profileRequestAtom, null);
            }
        }
    })();

    set(profileRequestAtom, request);

    return request;
});

export const updateProfileAtom = atom(null, async (_get, set, profile: ProfileInput) => {
    await updateProfile(profile);
    await set(loadProfileAtom, true);
});
