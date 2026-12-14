import { useRef, useState } from 'react';

import { changePassword } from '$services/auth.service';
import { getSessionToken } from '$services/session.service';
import { getErrorMessage, validatePassword } from '$utils/validation.utils';

export const usePasswordForm = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const $savingRef = useRef(false);

    const handleSave = async () => {
        if ($savingRef.current) return;
        setError('');
        setMessage('');
        const validationError = validatePassword(currentPassword) || validatePassword(newPassword);
        if (validationError) {
            setError(validationError);

            return;
        }
        $savingRef.current = true;
        setIsSaving(true);
        const token = getSessionToken();
        try {
            const result = await changePassword({ currentPassword, newPassword });
            if (getSessionToken() !== token) return;
            setCurrentPassword('');
            setNewPassword('');
            setMessage(result.message);
        } catch (cause) {
            if (getSessionToken() === token) setError(getErrorMessage(cause));
        } finally {
            $savingRef.current = false;
            setIsSaving(false);
        }
    };

    return {
        currentPassword,
        newPassword,
        isSaving,
        error,
        message,
        setCurrentPassword,
        setNewPassword,
        handleSave,
    };
};
