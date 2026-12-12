import { apiRequest } from './api.service';
import type { Profile, ProfileInput } from './clinic.types';

export const getProfile = () => apiRequest<Profile>('/users/me');

export const updateProfile = (input: ProfileInput) =>
    apiRequest<Profile>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(input),
    });
