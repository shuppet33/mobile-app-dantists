import { useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { createAppointmentAtom } from '$store/appointments.store';
import { profileAtom } from '$store/profile.store';
import { getErrorMessage, validateName, validatePhone } from '$utils/validation.utils';

export const useBookingForm = (doctorId: string, date: string, time: string) => {
    const profile = useAtomValue(profileAtom);
    const createAppointment = useSetAtom(createAppointmentAtom);
    const [nameInput, setFullName] = useState<string | null>(null);
    const [phoneInput, setPhone] = useState<string | null>(null);
    const [serviceId, setServiceId] = useState('');
    const [comment, setComment] = useState('');
    const [hasConsent, setHasConsent] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const $savingRef = useRef(false);

    const fullName = nameInput ?? profile?.fullName ?? '';
    const phone = phoneInput ?? profile?.phone ?? '+7';
    const nameError = hasSubmitted ? validateName(fullName) : '';
    const phoneError = hasSubmitted ? validatePhone(phone) : '';

    const handleSubmit = async () => {
        if ($savingRef.current) return;
        setHasSubmitted(true);
        if (validateName(fullName) || validatePhone(phone)) return;
        if (!hasConsent || !serviceId) return;
        $savingRef.current = true;
        setIsSaving(true);
        setError('');

        try {
            const appointment = await createAppointment({
                doctorId,
                date,
                time,
                serviceId,
                comment,
                fullName,
                phone,
                hasConsent,
            });
            router.replace({ pathname: '/booking/success', params: { id: appointment.id } });
        } catch (cause) {
            setError(getErrorMessage(cause));
        } finally {
            $savingRef.current = false;
            setIsSaving(false);
        }
    };

    return {
        fullName,
        phone,
        serviceId,
        comment,
        hasConsent,
        hasSubmitted,
        isSaving,
        error,
        nameError,
        phoneError,
        setFullName,
        setPhone,
        setServiceId,
        setComment,
        setHasConsent,
        handleSubmit,
    };
};
