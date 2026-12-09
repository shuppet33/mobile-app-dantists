import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Appointment, DemoState, Profile } from './clinic.types';

const STORAGE_KEY = 'dentistry:fictional-demo:v1';

const isProfile = (value: unknown): value is Profile => {
    if (typeof value !== 'object' || value === null) return false;
    if (!('fullName' in value) || !('phone' in value)) return false;

    return typeof value.fullName === 'string' && typeof value.phone === 'string';
};

const isAppointment = (value: unknown): value is Appointment => {
    if (typeof value !== 'object' || value === null) return false;
    const fields = ['id', 'doctorId', 'date', 'time', 'serviceId', 'comment'];
    if (!fields.every((field) => field in value && typeof Reflect.get(value, field) === 'string'))
        return false;
    if (!('status' in value)) return false;

    return value.status === 'booked' || value.status === 'cancelled';
};

export const readDemoState = async (): Promise<DemoState> => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored === null) return { profile: null, appointments: [] };
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== 'object' || parsed === null)
        throw new Error('Не удалось прочитать демоданные');
    if (!('profile' in parsed) || !('appointments' in parsed))
        throw new Error('Неверный формат демоданных');
    if (parsed.profile !== null && !isProfile(parsed.profile))
        throw new Error('Неверный формат профиля');
    if (!Array.isArray(parsed.appointments)) throw new Error('Неверный формат записей');
    if (!parsed.appointments.every(isAppointment)) throw new Error('Неверный формат записи');

    return { profile: parsed.profile, appointments: parsed.appointments };
};

export const writeDemoState = async (state: DemoState): Promise<void> => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
