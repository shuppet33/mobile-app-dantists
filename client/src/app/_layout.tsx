import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSetAtom } from 'jotai';

import { COLORS } from '$constants/colors.constants';
import { loadAppointmentsAtom } from '$store/appointments.store';
import { loadClinicAtom } from '$store/clinic.store';
import { loadProfileAtom } from '$store/profile.store';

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
    const loadProfile = useSetAtom(loadProfileAtom);
    const loadAppointments = useSetAtom(loadAppointmentsAtom);
    const loadClinic = useSetAtom(loadClinicAtom);

    useEffect(() => {
        void Promise.all([loadProfile(), loadAppointments(), loadClinic()]);
    }, [loadProfile, loadAppointments, loadClinic]);

    return (
        <SafeAreaProvider>
            <ThemeProvider value={THEME}>
                <StatusBar style="dark" />
                <Stack screenOptions={{ headerShown: false }} />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

export default RootLayout;
