import type { ApiResponse } from '$services/api.types';

export const API_URL = process.env.EXPO_PUBLIC_API_URL;

export const apiRequest = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const result: ApiResponse<T> = await response.json();

    if (!result.success) {
        throw new Error(result.error.message);
    }

    if (!response.ok) {
        throw Error(`Failed to fetch ${endpoint}`);
    }

    return result.data;
};
