import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';

import type { Appointment, Slot } from '$services/clinic.types';
import { getNextSlot } from '$services/doctors.service';
import { appointmentsAtom } from '$store/appointments.store';
import { getErrorMessage } from '$utils/validation.utils';

type SlotResult = {
    doctorId: number;
    appointments: Appointment[];
    slot: Slot | null;
    error: string;
};

export const useNextSlot = (doctorId: number) => {
    const appointments = useAtomValue(appointmentsAtom);
    const [result, setResult] = useState<SlotResult | null>(null);

    const isLoading = result?.doctorId !== doctorId || result?.appointments !== appointments;

    useEffect(() => {
        let isActive = true;

        const loadNextSlot = async () => {
            try {
                const slot = await getNextSlot(doctorId);

                if (isActive) {
                    setResult({
                        doctorId,
                        appointments,
                        slot,
                        error: '',
                    });
                }
            } catch (cause) {
                if (isActive) {
                    setResult({
                        doctorId,
                        appointments,
                        slot: null,
                        error: getErrorMessage(cause),
                    });
                }
            }
        };

        void loadNextSlot();

        return () => {
            isActive = false;
        };
    }, [doctorId, appointments]);

    return {
        slot: isLoading ? null : (result?.slot ?? null),
        isLoading,
        error: isLoading ? '' : (result?.error ?? ''),
    };
};
