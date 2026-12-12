import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import type { Appointment, Doctor, Slot } from '$services/clinic.types';
import { getNextSlot } from '$services/doctors.service';
import { appointmentsAtom } from '$store/appointments.store';
import { clinicErrorAtom, doctorsAtom, isClinicLoadingAtom } from '$store/clinic.store';
import { getErrorMessage } from '$utils/validation.utils';

type NearestSlot = {
    doctor: Doctor;
    slot: Slot;
};

type NearestResult = {
    doctors: Doctor[];
    appointments: Appointment[];
    nearestSlot: NearestSlot | null;
    error: string;
};

export const useNearestSlot = () => {
    const doctors = useAtomValue(doctorsAtom);
    const appointments = useAtomValue(appointmentsAtom);
    const isClinicLoading = useAtomValue(isClinicLoadingAtom);
    const clinicError = useAtomValue(clinicErrorAtom);
    const [result, setResult] = useState<NearestResult | null>(null);
    const isLoading =
        isClinicLoading || result?.doctors !== doctors || result?.appointments !== appointments;

    useEffect(() => {
        if (isClinicLoading) return;
        let isActive = true;
        const loadNearestSlot = async () => {
            try {
                const slots = await Promise.all(
                    doctors.map(async (doctor) => {
                        const slot = await getNextSlot(doctor.id);

                        return slot ? { doctor, slot } : null;
                    }),
                );
                const availableSlots = slots.filter((slot) => slot !== null);
                availableSlots.sort(
                    (first, second) =>
                        Date.parse(first.slot.startAt) - Date.parse(second.slot.startAt),
                );
                if (isActive)
                    setResult({
                        doctors,
                        appointments,
                        nearestSlot: availableSlots[0] ?? null,
                        error: '',
                    });
            } catch (cause) {
                if (isActive)
                    setResult({
                        doctors,
                        appointments,
                        nearestSlot: null,
                        error: getErrorMessage(cause),
                    });
            }
        };
        void loadNearestSlot();

        return () => {
            isActive = false;
        };
    }, [doctors, appointments, isClinicLoading]);

    return {
        nearestSlot: isLoading ? null : result?.nearestSlot,
        isLoading: !clinicError && isLoading,
        error: clinicError || result?.error || '',
    };
};
