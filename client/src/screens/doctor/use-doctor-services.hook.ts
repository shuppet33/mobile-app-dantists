import { useEffect, useState } from 'react';

import type { Doctor, DoctorService } from '$services/clinic.types';
import { getDoctorById, getDoctorServices } from '$services/doctors.service';
import { getErrorMessage } from '$utils/validation.utils';

type DoctorData = {
    doctor: Doctor | null;
    services: DoctorService[];
    error: string;
};

type DoctorResult = DoctorData & {
    doctorId: number;
};

type UseDoctorResult = DoctorData & {
    isLoading: boolean;
};

export const useDoctor = (doctorId: number): UseDoctorResult => {
    const [result, setResult] = useState<DoctorResult | null>(null);

    const isValid = Number.isInteger(doctorId) && doctorId > 0;
    const isLoading = isValid && result?.doctorId !== doctorId;
    const isReady = isValid && !isLoading;

    let error = '';

    if (!isValid) {
        error = 'Некорректный идентификатор врача';
    } else if (isReady) {
        error = result?.error ?? '';
    }

    useEffect(() => {
        if (!isValid) return;

        let isActive = true;

        const loadDoctor = async () => {
            try {
                const [doctor, services] = await Promise.all([
                    getDoctorById(doctorId),
                    getDoctorServices(doctorId),
                ]);

                if (isActive) {
                    setResult({
                        doctorId,
                        doctor,
                        services,
                        error: '',
                    });
                }
            } catch (cause) {
                if (isActive) {
                    setResult({
                        doctorId,
                        doctor: null,
                        services: [],
                        error: getErrorMessage(cause),
                    });
                }
            }
        };

        void loadDoctor();

        return () => {
            isActive = false;
        };
    }, [doctorId, isValid]);

    return {
        doctor: isReady ? (result?.doctor ?? null) : null,
        services: isReady ? (result?.services ?? []) : [],
        isLoading,
        error,
    };
};
