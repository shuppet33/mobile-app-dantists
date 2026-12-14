import { useState } from 'react';
import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { isAuthBusyAtom, logoutAtom } from '$store/auth.store';
import { getErrorMessage } from '$utils/validation.utils';

export const useAccountActions = () => {
    const logout = useSetAtom(logoutAtom);
    const isBusy = useAtomValue(isAuthBusyAtom);
    const [error, setError] = useState('');

    const handleLogout = async () => {
        if (isBusy) return;
        setError('');
        try {
            await logout();
            router.replace('/home');
        } catch (cause) {
            setError(getErrorMessage(cause));
        }
    };

    return { isBusy, error, handleLogout };
};
