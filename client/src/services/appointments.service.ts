import { getStartsAt } from '$utils/date.utils';
import { normalizePhone, validateName, validatePhone } from '$utils/validation.utils';

import type { Appointment, CreateAppointmentData, Profile } from './clinic.types';
import { getAvailableSlots, getDoctorById } from './doctors.service';
import { readDemoState, writeDemoState } from './storage.service';

let isMutating = false;

export const getProfile = async (): Promise<Profile | null> => (await readDemoState()).profile;

export const getAppointments = async (): Promise<Appointment[]> =>
    (await readDemoState()).appointments;

export const updateProfile = async (profile: Profile): Promise<void> => {
    if (isMutating) throw new Error('Дождитесь завершения сохранения');
    isMutating = true;

    try {
        const error = validateName(profile.fullName) || validatePhone(profile.phone);
        if (error) throw new Error(error);
        const state = await readDemoState();
        await writeDemoState({
            ...state,
            profile: { fullName: profile.fullName.trim(), phone: normalizePhone(profile.phone) },
        });
    } finally {
        isMutating = false;
    }
};

export const createAppointment = async (input: CreateAppointmentData): Promise<Appointment> => {
    if (isMutating) throw new Error('Дождитесь завершения сохранения');
    isMutating = true;

    try {
        const error = validateName(input.fullName) || validatePhone(input.phone);
        if (error) throw new Error(error);
        if (!input.hasConsent) throw new Error('Подтвердите согласие на обработку данных');
        const doctor = await getDoctorById(input.doctorId);
        if (!doctor?.serviceIds.includes(input.serviceId)) throw new Error('Выберите услугу врача');
        const slots = await getAvailableSlots(input.doctorId, input.date);
        if (!slots.some((slot) => slot.time === input.time && slot.isAvailable)) {
            throw new Error('Это время уже недоступно. Вернитесь и выберите другой интервал.');
        }
        const state = await readDemoState();
        const appointment: Appointment = {
            id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12),
            doctorId: input.doctorId,
            date: input.date,
            time: input.time,
            serviceId: input.serviceId,
            comment: input.comment.trim(),
            status: 'booked',
        };
        await writeDemoState({
            profile: { fullName: input.fullName.trim(), phone: normalizePhone(input.phone) },
            appointments: [...state.appointments, appointment],
        });

        return appointment;
    } finally {
        isMutating = false;
    }
};

export const cancelAppointment = async (id: string): Promise<void> => {
    if (isMutating) throw new Error('Дождитесь завершения сохранения');
    isMutating = true;

    try {
        const state = await readDemoState();
        const appointment = state.appointments.find((item) => item.id === id);
        if (!appointment) throw new Error('Запись не найдена');
        if (getStartsAt(appointment.date, appointment.time) <= Date.now())
            throw new Error('Время приёма уже наступило');
        const appointments = state.appointments.map((item) =>
            item.id === id
                ? {
                      ...item,
                      status: 'cancelled' as const,
                  }
                : item,
        );
        await writeDemoState({ ...state, appointments });
    } finally {
        isMutating = false;
    }
};
