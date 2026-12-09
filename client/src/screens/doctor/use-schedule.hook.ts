import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import type { Appointment, Slot } from '$services/clinic.types';
import { getAvailableSlots } from '$services/doctors.service';
import { appointmentsAtom } from '$store/appointments.store';
import { getDays } from '$utils/date.utils';
import { getErrorMessage } from '$utils/validation.utils';

type ScheduleResult = {
    doctorId: string;
    date: string;
    appointments: Appointment[];
    slots: Slot[];
    error: string;
};

export const useSchedule = (doctorId: string, initialDate: string, initialTime: string) => {
    const appointments = useAtomValue(appointmentsAtom);
    const [date, setDate] = useState(getDays().includes(initialDate) ? initialDate : getDays()[0]);
    const [time, setTime] = useState(initialTime);
    const [result, setResult] = useState<ScheduleResult | null>(null);

    const isMatchingDate = result?.date === date && result?.doctorId === doctorId;
    const isLoading = !isMatchingDate || result?.appointments !== appointments;
    const slots = isLoading ? [] : (result?.slots ?? []);
    const canBook = slots.some((slot) => slot.time === time && slot.isAvailable);

    const handleSelectDate = (nextDate: string) => {
        setDate(nextDate);
        setTime('');
    };

    useEffect(() => {
        let isActive = true;

        const loadSlots = async () => {
            try {
                const slots = await getAvailableSlots(doctorId, date);

                if (isActive) setResult({ doctorId, date, appointments, slots, error: '' });
            } catch (cause) {
                if (isActive) {
                    setResult({
                        doctorId,
                        date,
                        appointments,
                        slots: [],
                        error: getErrorMessage(cause),
                    });
                }
            }
        };

        void loadSlots();

        return () => {
            isActive = false;
        };
    }, [doctorId, date, appointments]);

    return {
        date,
        time,
        slots,
        isLoading,
        error: result?.error ?? '',
        handleSelectDate,
        setTime,
        canBook,
    };
};
