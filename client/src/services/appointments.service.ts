import { apiRequest } from './api.service';
import type { Appointment, CreateAppointmentData } from './clinic.types';

export const getAppointments = async (): Promise<Appointment[]> =>
    apiRequest<Appointment[]>('/appointments?type=all');

export const createAppointment = async (input: CreateAppointmentData): Promise<Appointment> =>
    apiRequest<Appointment>('/appointments', {
        method: 'POST',
        body: JSON.stringify(input),
    });

export const cancelAppointment = (id: number) =>
    apiRequest<{
        id: number;
        status: 'cancelled';
        cancelledAt: string;
    }>(`/appointments/${id}/cancel`, { method: 'PATCH' });
