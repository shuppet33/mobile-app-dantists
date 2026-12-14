import { useRef, useState } from 'react';
import { useSetAtom } from 'jotai';

import type { Profile, ProfileInput } from '$services/clinic.types';
import { updateProfileAtom } from '$store/profile.store';
import {
    getErrorMessage,
    normalizePhone,
    validateName,
    validatePassword,
    validatePhone,
} from '$utils/validation.utils';

export const useProfileForm = (profile: Profile) => {
    const updateProfile = useSetAtom(updateProfileAtom);
    const [fullName, setFullName] = useState(profile.fullName ?? '');
    const [phone, setPhone] = useState(profile.phone ?? '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const $savingRef = useRef(false);
    const isPhoneChanged = normalizePhone(phone) !== profile.phone;

    const handleSave = async () => {
        if ($savingRef.current) return;
        setError('');
        setMessage('');
        const validationError = validateName(fullName) || validatePhone(phone);
        if (validationError) {
            setError(validationError);

            return;
        }
        if (isPhoneChanged && validatePassword(currentPassword)) {
            setError('Для изменения телефона укажите текущий пароль');

            return;
        }
        $savingRef.current = true;
        setIsSaving(true);
        try {
            const input: ProfileInput = { fullName: fullName.trim(), phone };
            if (isPhoneChanged) input.currentPassword = currentPassword;
            await updateProfile(input);
            setCurrentPassword('');
            setMessage('Контактные данные сохранены');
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
        currentPassword,
        isPhoneChanged,
        isSaving,
        error,
        message,
        setFullName,
        setPhone,
        setCurrentPassword,
        handleSave,
    };
};
