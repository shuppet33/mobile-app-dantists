import { CLINIC_ADDRESS } from '$constants/clinic.constants';
import { apiRequest } from '$services/api.service';
import { getDays } from '$utils/date.utils';

import type {
    Doctor,
    DoctorAvailability,
    DoctorFilters,
    DoctorService,
    Service,
    Slot,
    Specialization,
} from './clinic.types';

export const getDoctors = ({ search, specializationId, serviceId }: DoctorFilters = {}) => {
    const params = new URLSearchParams();

    if (search) {
        params.set('search', search);
    }

    if (specializationId !== undefined) {
        params.set('specializationId', String(specializationId));
    }

    if (serviceId !== undefined) {
        params.set('serviceId', String(serviceId));
    }

    const query = params.toString();

    return apiRequest<Doctor[]>(query ? `/doctors?${query}` : '/doctors');
};

export const getDoctorById = (id: number) => apiRequest<Doctor>(`/doctors/${id}`);

export const getServices = () => apiRequest<Service[]>('/services');

export const getDoctorServices = (doctorId: number): Promise<DoctorService[]> =>
    apiRequest(`/doctors/${doctorId}/services`);

export const getDoctorAvailability = (
    doctorId: number,
    from: string,
    to: string,
    serviceId?: number,
): Promise<DoctorAvailability[]> => {
    const params = new URLSearchParams({ from, to });

    if (serviceId !== undefined) {
        params.set('serviceId', String(serviceId));
    }

    return apiRequest(`/doctors/${doctorId}/availability?${params.toString()}`);
};

export const getClinicAddress = async (): Promise<string> => CLINIC_ADDRESS;

export const getAvailableSlots = (
    doctorId: number,
    date: string,
    serviceId?: number,
): Promise<Slot[]> => {
    const params = new URLSearchParams({ date });

    if (serviceId !== undefined) {
        params.set('serviceId', String(serviceId));
    }

    return apiRequest(`/doctors/${doctorId}/slots?${params.toString()}`);
};

export const getSpecializations = () => apiRequest<Specialization[]>('/specializations');

export const getNextSlot = async (doctorId: number): Promise<Slot | null> => {
    const days = getDays();

    if (!days.length) return null;

    const from = days[0];
    const to = days[days.length - 1];

    const availability = await getDoctorAvailability(doctorId, from, to);

    const nearDay = availability
        .sort((a, b) => a.date.localeCompare(b.date))
        .find((day) => day.available);

    if (!nearDay) return null;

    const slots = await getAvailableSlots(doctorId, nearDay.date);

    return (
        slots
            .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))
            .find((slot) => slot.available) ?? null
    );
};
