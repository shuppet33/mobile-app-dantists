import { atom } from 'jotai';

import {
    cancelAppointment,
    createAppointment,
    getAppointments,
} from '$services/appointments.service';
import type { Appointment, CreateAppointmentData } from '$services/clinic.types';
import { getSessionToken } from '$services/session.service';
import { getErrorMessage } from '$utils/validation.utils';

import { loadProfileAtom } from './profile.store';

export const appointmentsAtom = atom<Appointment[]>([]);

export const isAppointmentsLoadingAtom = atom(true);

export const appointmentsErrorAtom = atom('');

const appointmentsRequestAtom = atom<Promise<void> | null>(null);

const appointmentsRequestVersionAtom = atom(0);

export const loadAppointmentsAtom = atom(null, (get, set, shouldReload = false) => {
    const pendingRequest = get(appointmentsRequestAtom);

    if (pendingRequest && !shouldReload) return pendingRequest;

    const token = getSessionToken();
    if (!token) return Promise.resolve();

    const requestVersion = get(appointmentsRequestVersionAtom) + 1;
    set(appointmentsRequestVersionAtom, requestVersion);

    set(isAppointmentsLoadingAtom, true);
    set(appointmentsErrorAtom, '');

    const request: Promise<void> = (async () => {
        try {
            const appointments = await getAppointments();

            if (
                get(appointmentsRequestVersionAtom) !== requestVersion ||
                getSessionToken() !== token
            )
                return;

            set(appointmentsAtom, appointments);
        } catch (error) {
            if (
                get(appointmentsRequestVersionAtom) === requestVersion &&
                getSessionToken() === token
            ) {
                set(appointmentsErrorAtom, getErrorMessage(error));
            }
        } finally {
            if (
                get(appointmentsRequestVersionAtom) === requestVersion &&
                getSessionToken() === token
            ) {
                set(isAppointmentsLoadingAtom, false);
                set(appointmentsRequestAtom, null);
            }
        }
    })();

    set(appointmentsRequestAtom, request);

    return request;
});

export const createAppointmentAtom = atom(null, async (get, set, input: CreateAppointmentData) => {
    const token = getSessionToken();
    if (!token) throw new Error('Дождитесь загрузки сессии');
    const appointment = await createAppointment(input);
    if (getSessionToken() !== token) throw new Error('Сессия изменилась. Проверьте список записей');
    set(appointmentsAtom, [...get(appointmentsAtom), appointment]);

    await Promise.all([set(loadProfileAtom, true), set(loadAppointmentsAtom, true)]);

    return appointment;
});

export const cancelAppointmentAtom = atom(null, async (_get, set, id: number) => {
    const token = getSessionToken();
    if (!token) throw new Error('Дождитесь загрузки сессии');
    await cancelAppointment(id);
    if (getSessionToken() !== token) return;
    await set(loadAppointmentsAtom, true);
});

export const resetAppointmentsAtom = atom(null, (get, set, error: string = '') => {
    set(appointmentsRequestVersionAtom, get(appointmentsRequestVersionAtom) + 1);
    set(appointmentsRequestAtom, null);
    set(appointmentsAtom, []);
    set(appointmentsErrorAtom, error);
    set(isAppointmentsLoadingAtom, false);
});
