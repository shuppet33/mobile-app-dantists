import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAtomValue, useSetAtom } from 'jotai';

import { Feedback } from '$components/feedback/feedback.view';
import { COLORS } from '$constants/colors.constants';
import { subscribeSessionExpiration } from '$services/session.service';
import { authErrorAtom, expireAuthAtom, initializeAuthAtom, sessionAtom } from '$store/auth.store';
import { loadClinicAtom } from '$store/clinic.store';

import '../responsive.css';

const THEME = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: COLORS.background,
        primary: COLORS.primary,
        card: COLORS.surface,
        text: COLORS.text,
        border: COLORS.border,
    },
};

const RootLayout = () => {
    const initializeAuth = useSetAtom(initializeAuthAtom);
    const expireAuth = useSetAtom(expireAuthAtom);
    const authError = useAtomValue(authErrorAtom);
    const session = useAtomValue(sessionAtom);
    const loadClinic = useSetAtom(loadClinicAtom);

    useEffect(() => {
        const unsubscribe = subscribeSessionExpiration(() => expireAuth());
        void initializeAuth();
        void loadClinic();

        return unsubscribe;
    }, [initializeAuth, expireAuth, loadClinic]);

    return (
        <SafeAreaProvider>
            <ThemeProvider value={THEME}>
                <StatusBar style="dark" />
                {!session && !!authError && (
                    <Feedback message={authError} onRetry={() => void initializeAuth()} />
                )}
                <Stack screenOptions={{ headerShown: false }} />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

export default RootLayout;
