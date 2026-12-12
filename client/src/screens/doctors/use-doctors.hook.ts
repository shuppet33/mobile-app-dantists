import { useEffect, useState } from 'react';

import type { Doctor, DoctorFilters } from '$services/clinic.types';
import { getDoctors } from '$services/doctors.service';
import { getErrorMessage } from '$utils/validation.utils';

type DoctorsResult = {
    search: string;
    specializationId?: number;
    serviceId?: number;
    doctors: Doctor[];
    error: string;
    attempt: number;
};

export const useDoctors = ({ search = '', specializationId, serviceId }: DoctorFilters) => {
    const [result, setResult] = useState<DoctorsResult | null>(null);
    const [attempt, setAttempt] = useState(0);
    const hasSameFilters =
        result?.specializationId === specializationId && result?.serviceId === serviceId;
    const isLoading = !hasSameFilters || result?.search !== search || result?.attempt !== attempt;

    useEffect(() => {
        let isActive = true;
        const timer = setTimeout(async () => {
            try {
                const doctors = await getDoctors({ search, specializationId, serviceId });
                if (isActive)
                    setResult({ search, specializationId, serviceId, attempt, doctors, error: '' });
            } catch (cause) {
                if (isActive)
                    setResult({
                        search,
                        specializationId,
                        serviceId,
                        attempt,
                        doctors: [],
                        error: getErrorMessage(cause),
                    });
            }
        }, 250);

        return () => {
            isActive = false;
            clearTimeout(timer);
        };
    }, [search, specializationId, serviceId, attempt]);

    return {
        doctors: isLoading ? [] : (result?.doctors ?? []),
        error: isLoading ? '' : (result?.error ?? ''),
        isLoading,
        retry: () => setAttempt((value) => value + 1),
    };
};
