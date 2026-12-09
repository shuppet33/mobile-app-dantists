import { CLINIC_ADDRESS, DOCTORS, SERVICES } from '$mocks/clinic.mock';
import { getDays, getStartsAt } from '$utils/date.utils';

import type { Doctor, Service, Slot } from './clinic.types';
import { readDemoState } from './storage.service';

export const getDoctors = async (): Promise<Doctor[]> => DOCTORS;

export const getDoctorById = async (id: string): Promise<Doctor | null> =>
    DOCTORS.find((doctor) => doctor.id === id) ?? null;

export const getServices = async (): Promise<Service[]> => SERVICES;

export const getClinicAddress = async (): Promise<string> => CLINIC_ADDRESS;

export const getAvailableSlots = async (doctorId: string, date: string): Promise<Slot[]> => {
    const doctor = await getDoctorById(doctorId);
    if (!doctor || !getDays().includes(date)) return [];
    const day = new Date(date + 'T12:00:00').getDay();
    if (day === 0 || (day + Number(doctorId)) % 6 === 0) return [];
    const state = await readDemoState();

    return ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'].map((time, index) => {
        const isMockBusy =
            (index + Number(doctorId) + new Date(date + 'T12:00:00').getDate()) % 5 === 0;
        const isBooked = state.appointments.some((appointment) => {
            const isSameSlot = appointment.doctorId === doctorId && appointment.date === date;

            return isSameSlot && appointment.time === time && appointment.status === 'booked';
        });
        const isFuture = getStartsAt(date, time) > Date.now();

        return { time, isAvailable: isFuture && !isMockBusy && !isBooked };
    });
};

export const getNextSlot = async (
    doctorId: string,
): Promise<{ date: string; time: string } | null> => {
    for (const date of getDays()) {
        const slots = await getAvailableSlots(doctorId, date);
        const slot = slots.find((item) => item.isAvailable);
        if (slot) return { date, time: slot.time };
    }

    return null;
};
