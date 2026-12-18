import { router } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { AppointmentCard } from '$components/appointments/appointment-card.view';
import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Dialog } from '$components/feedback/dialog.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import {
    appointmentsErrorAtom,
    isAppointmentsLoadingAtom,
    loadAppointmentsAtom,
} from '$store/appointments.store';
import { isAuthInitializingAtom } from '$store/auth.store';
import { profileAtom } from '$store/profile.store';

import { useAppointments } from './use-appointments.hook';

import { TabOption, Tabs } from './appointments-screen.styles';

export const AppointmentsScreen = () => {
    const profile = useAtomValue(profileAtom);
    const isAppointmentsLoading = useAtomValue(isAppointmentsLoadingAtom);
    const isAuthInitializing = useAtomValue(isAuthInitializingAtom);
    const isLoading = isAppointmentsLoading || isAuthInitializing;
    const error = useAtomValue(appointmentsErrorAtom);
    const refresh = useSetAtom(loadAppointmentsAtom);
    const {
        isHistory,
        setIsHistory,
        cancellingId,
        actionError,
        pendingCancellationId,
        setPendingCancellationId,
        visibleAppointments,
        handleConfirm,
    } = useAppointments();

    return (
        <Screen title="Мои записи" hasProfile>
            <Tabs>
                <TabOption>
                    <Button
                        title="Предстоящие"
                        isSelected={!isHistory}
                        isSecondary={isHistory}
                        onPress={() => setIsHistory(false)}
                    />
                </TabOption>
                <TabOption>
                    <Button
                        title="История"
                        isSelected={isHistory}
                        isSecondary={!isHistory}
                        onPress={() => setIsHistory(true)}
                    />
                </TabOption>
            </Tabs>
            {isLoading && <Feedback isLoading message="Загружаем записи…" />}
            {!isLoading && !!error && <Feedback message={error} onRetry={() => void refresh()} />}
            {!!actionError && <Typography variant="error">{actionError}</Typography>}
            {!isLoading && !error && visibleAppointments.length === 0 && (
                <Card>
                    <Typography variant="heading">
                        {isHistory ? 'История пока пуста' : 'У вас пока нет записей'}
                    </Typography>
                    <Typography variant="muted">
                        Выберите специалиста и удобное время — это займёт всего пару минут.
                    </Typography>
                    <Button title="Записаться на приём" onPress={() => router.push('/doctors')} />
                </Card>
            )}
            {!isLoading &&
                visibleAppointments.map((appointment) => (
                    <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        isCancelling={cancellingId === appointment.id}
                        onCancel={
                            isHistory ? undefined : () => setPendingCancellationId(appointment.id)
                        }
                    />
                ))}
            {!isLoading && profile?.isGuest && (
                <Card isAccent>
                    <Typography variant="heading">Не потеряйте свои записи</Typography>
                    <Typography variant="muted">
                        Подключите аккаунт, чтобы просматривать записи с других устройств.
                    </Typography>
                    <Button
                        title="Подключить аккаунт"
                        isSecondary
                        onPress={() => router.push('/auth')}
                    />
                </Card>
            )}
            <Dialog
                title="Отменить запись?"
                message="Вы сможете выбрать другое время в каталоге врачей."
                isVisible={!!pendingCancellationId}
                onClose={() => setPendingCancellationId(null)}
                onConfirm={handleConfirm}
            />
        </Screen>
    );
};
