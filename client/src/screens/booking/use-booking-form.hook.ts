import { useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import type { DoctorService } from '$services/clinic.types';
import { createAppointmentAtom } from '$store/appointments.store';
import { profileAtom } from '$store/profile.store';
import {
    getErrorMessage,
    normalizePhone,
    validateName,
    validatePhone,
} from '$utils/validation.utils';

import { useSchedule } from '../doctor/use-schedule.hook';

export const useBookingForm = (
    doctorId: number,
    date: string,
    time: string,
    slotId: number | null,
    services: DoctorService[],
) => {
    const profile = useAtomValue(profileAtom);
    const createAppointment = useSetAtom(createAppointmentAtom);
    const [nameInput, setFullName] = useState<string | null>(null);
    const [phoneInput, setPhone] = useState<string | null>(null);
    const [doctorServiceId, setDoctorServiceId] = useState<number | null>(null);
    const [comment, setComment] = useState('');
    const [hasConsent, setHasConsent] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const $savingRef = useRef(false);
    const service = services.find((item) => item.doctorServiceId === doctorServiceId);
    const schedule = useSchedule(doctorId, date, time, service?.id, slotId ?? undefined);
    const fullName = nameInput ?? profile?.fullName ?? '';
    const phone = phoneInput ?? profile?.phone ?? '+7';

    const handleSubmit = async () => {
        if ($savingRef.current) return;
        setHasSubmitted(true);
        if (validateName(fullName) || validatePhone(phone)) return;
        if (!hasConsent || !service || !schedule.selectedSlot) return;
        $savingRef.current = true;
        setIsSaving(true);
        setError('');
        try {
            const appointment = await createAppointment({
                doctorServiceId: service.doctorServiceId,
                slotId: schedule.selectedSlot.id,
                patientName: fullName.trim(),
                patientPhone: normalizePhone(phone),
                comment: comment.trim(),
                consent: true,
            });
            router.replace({
                pathname: '/booking/success',
                params: { id: String(appointment.id) },
            });
        } catch (cause) {
            setError(getErrorMessage(cause));
            schedule.reload();
        } finally {
            $savingRef.current = false;
            setIsSaving(false);
        }
    };

    return {
        fullName,
        phone,
        doctorServiceId,
        comment,
        hasConsent,
        hasSubmitted,
        isSaving,
        error,
        service,
        schedule,
        nameError: hasSubmitted ? validateName(fullName) : '',
        phoneError: hasSubmitted ? validatePhone(phone) : '',
        setFullName,
        setPhone,
        setDoctorServiceId,
        setComment,
        setHasConsent,
        handleSubmit,
    };
};
