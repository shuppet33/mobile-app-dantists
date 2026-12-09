import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import type { Doctor } from '$services/clinic.types';
import { getNextSlot } from '$services/doctors.service';
import { appointmentsAtom } from '$store/appointments.store';
import { clinicErrorAtom, doctorsAtom, isClinicLoadingAtom } from '$store/clinic.store';
import { getStartsAt } from '$utils/date.utils';
import { getErrorMessage } from '$utils/validation.utils';

type NearestSlot = {
    doctor: Doctor;
    date: string;
    time: string;
};

export const useNearestSlot = () => {
    const appointments = useAtomValue(appointmentsAtom);
    const doctors = useAtomValue(doctorsAtom);
    const isClinicLoading = useAtomValue(isClinicLoadingAtom);
    const clinicError = useAtomValue(clinicErrorAtom);
    const [nearestSlot, setNearestSlot] = useState<NearestSlot | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isClinicLoading) return;

        let isActive = true;

        const loadNearestSlot = async () => {
            try {
                const slots = await Promise.all(
                    doctors.map(async (doctor) => {
                        const slot = await getNextSlot(doctor.id);

                        return slot ? { doctor, ...slot } : null;
                    }),
                );
                const availableSlots = slots.filter((slot) => slot !== null);
                availableSlots.sort(
                    (first, second) =>
                        getStartsAt(first.date, first.time) - getStartsAt(second.date, second.time),
                );

                if (isActive) {
                    setNearestSlot(availableSlots[0] ?? null);
                    setError('');
                }
            } catch (cause) {
                if (isActive) setError(getErrorMessage(cause));
            } finally {
                if (isActive) setIsLoading(false);
            }
        };

        void loadNearestSlot();

        return () => {
            isActive = false;
        };
    }, [appointments, doctors, isClinicLoading]);

    return { nearestSlot, isLoading: isLoading || isClinicLoading, error: error || clinicError };
};
