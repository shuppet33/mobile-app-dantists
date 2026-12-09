import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';

import { AppointmentCard } from '$components/appointments/appointment-card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';
import {
    appointmentsAtom,
    appointmentsErrorAtom,
    isAppointmentsLoadingAtom,
} from '$store/appointments.store';

import { SuccessHeader, SuccessIcon } from './success-screen.styles';

export const SuccessScreen = () => {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const appointments = useAtomValue(appointmentsAtom);
    const isLoading = useAtomValue(isAppointmentsLoadingAtom);
    const error = useAtomValue(appointmentsErrorAtom);
    const appointment = appointments.find((item) => item.id === id);
    if (isLoading)
        return (
            <Screen title="Ваша запись">
                <Feedback isLoading />
            </Screen>
        );
    if (!appointment)
        return (
            <Screen title="Ваша запись" hasBack>
                <Feedback message={error || 'Запись не найдена'} />
                <Button title="Мои записи" onPress={() => router.replace('/appointments')} />
            </Screen>
        );

    return (
        <Screen title="Ваша запись">
            <SuccessHeader>
                <SuccessIcon>
                    <Feather name="check" size={46} color={COLORS.success} />
                </SuccessIcon>
                <Typography variant="title">Вы записаны!</Typography>
                <Typography variant="muted">Ждём вас на приёме</Typography>
            </SuccessHeader>
            <AppointmentCard appointment={appointment} />
            <Button title="Мои записи" onPress={() => router.replace('/appointments')} />
            <Button title="На главную" isSecondary onPress={() => router.replace('/home')} />
            <Typography variant="caption">Данные о записи сохранены на этом устройстве.</Typography>
        </Screen>
    );
};
