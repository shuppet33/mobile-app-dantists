import { useRef, useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import {
    authenticateAtom,
    isAuthBusyAtom,
    isAuthInitializingAtom,
    sessionAtom,
} from '$store/auth.store';
import { profileAtom } from '$store/profile.store';
import { getErrorMessage, validatePassword, validatePhone } from '$utils/validation.utils';

export const useAuthForm = (initialMode: 'login' | 'register') => {
    const profile = useAtomValue(profileAtom);
    const isSaving = useAtomValue(isAuthBusyAtom);
    const isInitializing = useAtomValue(isAuthInitializingAtom);
    const session = useAtomValue(sessionAtom);
    const authenticate = useSetAtom(authenticateAtom);
    const [mode, setMode] = useState(initialMode);
    const [fullName, setFullName] = useState(profile?.fullName ?? '');
    const [phone, setPhone] = useState(profile?.phone ?? '+7');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const $savingRef = useRef(false);
    const isRegistration = mode === 'register';
    const isDisabled = isSaving || isInitializing || !session;

    const handleChangeMode = () => {
        setMode(isRegistration ? 'login' : 'register');
        setPassword('');
        setError('');
    };

    const handleSubmit = async () => {
        if ($savingRef.current || isDisabled) return;
        if (isRegistration && fullName.trim().length < 2) {
            setError('Укажите имя: от 2 до 150 символов');

            return;
        }
        if (isRegistration && fullName.trim().length > 150) {
            setError('Имя должно содержать не более 150 символов');

            return;
        }
        const validationError = validatePhone(phone) || validatePassword(password);
        if (validationError) {
            setError(validationError);

            return;
        }

        $savingRef.current = true;
        setError('');
        try {
            await authenticate({ mode, fullName: fullName.trim(), phone, password });
            setPassword('');
            router.replace('/profile');
        } catch (cause) {
            setError(getErrorMessage(cause));
        } finally {
            $savingRef.current = false;
        }
    };

    return {
        fullName,
        phone,
        password,
        error,
        isRegistration,
        isSaving,
        isDisabled,
        setFullName,
        setPhone,
        setPassword,
        handleChangeMode,
        handleSubmit,
    };
};
