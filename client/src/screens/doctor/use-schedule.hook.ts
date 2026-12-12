import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import type { Appointment, Slot } from '$services/clinic.types';
import { getAvailableSlots } from '$services/doctors.service';
import { appointmentsAtom } from '$store/appointments.store';
import { formatSlotTime, getDays } from '$utils/date.utils';
import { getErrorMessage } from '$utils/validation.utils';

type ScheduleResult = {
    doctorId: number;
    date: string;
    appointments: Appointment[];
    slots: Slot[];
    serviceId?: number;
    attempt: number;
    error: string;
};

export const useSchedule = (
    doctorId: number,
    initialDate = '',
    initialTime = '',
    serviceId?: number,
    initialSlotId?: number,
) => {
    const appointments = useAtomValue(appointmentsAtom);

    const [attempt, setAttempt] = useState(0);
    const [date, setDate] = useState(initialDate || getDays()[0]);
    const [slotId, setSlotId] = useState<number | null>(null);
    const [result, setResult] = useState<ScheduleResult | null>(null);

    const isValidDoctor = Number.isInteger(doctorId) && doctorId > 0;

    const hasSameRequest = result?.doctorId === doctorId && result?.date === date;
    const hasSameData = result?.appointments === appointments && result?.serviceId === serviceId;
    const hasCurrentResult = hasSameRequest && hasSameData && result?.attempt === attempt;
    const isLoading = isValidDoctor && !hasCurrentResult;

    const slots = isLoading || !isValidDoctor ? [] : (result?.slots ?? []);

    let error = '';

    if (!isValidDoctor) {
        error = 'Некорректный идентификатор врача';
    } else if (!isLoading) {
        error = result?.error ?? '';
    }

    const selectedSlot = slots.find((slot) => slot.id === slotId && slot.available);

    const canBook = !isLoading && !error && !!selectedSlot;

    const handleSelectDate = (value: string) => {
        if (value === date) return;

        setSlotId(null);
        setDate(value);
    };

    useEffect(() => {
        if (!isValidDoctor) return;

        let isActive = true;

        const loadSlots = async () => {
            try {
                const data = await getAvailableSlots(doctorId, date, serviceId);

                if (!isActive) return;

                setResult({
                    doctorId,
                    serviceId,
                    attempt,
                    date,
                    appointments,
                    slots: data,
                    error: '',
                });

                let initialSlot: Slot | undefined;

                if (date === initialDate) {
                    initialSlot = data.find((slot) => {
                        if (!slot.available) return false;
                        if (initialSlotId) return slot.id === initialSlotId;

                        return formatSlotTime(slot.startAt) === initialTime;
                    });
                }

                setSlotId((currentId) => {
                    if (data.some((slot) => slot.id === currentId && slot.available))
                        return currentId;

                    return initialSlot?.id ?? null;
                });
            } catch (cause) {
                if (!isActive) return;

                setResult({
                    doctorId,
                    serviceId,
                    attempt,
                    date,
                    appointments,
                    slots: [],
                    error: getErrorMessage(cause),
                });

                setSlotId(null);
            }
        };

        void loadSlots();

        return () => {
            isActive = false;
        };
    }, [
        doctorId,
        date,
        appointments,
        initialDate,
        initialTime,
        isValidDoctor,
        serviceId,
        initialSlotId,
        attempt,
    ]);

    return {
        date,
        slotId,
        setSlotId,
        selectedSlot,
        slots,
        isLoading,
        error,
        canBook,
        handleSelectDate,
        reload: () => setAttempt((value) => value + 1),
    };
};
