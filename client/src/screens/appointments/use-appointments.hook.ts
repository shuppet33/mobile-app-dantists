import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';

import { useCurrentTime } from '$hooks/use-current-time.hook';
import { appointmentsAtom, cancelAppointmentAtom } from '$store/appointments.store';
import { getAppointmentStatus } from '$utils/date.utils';
import { getErrorMessage } from '$utils/validation.utils';

export const useAppointments = () => {
    const currentTime = useCurrentTime();
    const appointments = useAtomValue(appointmentsAtom);
    const cancelAppointment = useSetAtom(cancelAppointmentAtom);
    const [isHistory, setIsHistory] = useState(false);
    const [cancellingId, setCancellingId] = useState<number | null>(null);
    const [actionError, setActionError] = useState('');
    const [pendingCancellationId, setPendingCancellationId] = useState<number | null>(null);

    const visibleAppointments = appointments
        .filter((appointment) => {
            const isUpcoming =
                getAppointmentStatus(appointment.status, appointment.slot.endAt, currentTime) ===
                'Запланирована';

            return isHistory ? !isUpcoming : isUpcoming;
        })
        .sort((first, second) => {
            const difference = Date.parse(first.slot.startAt) - Date.parse(second.slot.startAt);

            return isHistory ? -difference : difference;
        });

    const handleCancel = async (id: number) => {
        setCancellingId(id);
        setActionError('');

        try {
            await cancelAppointment(id);
        } catch (cause) {
            setActionError(getErrorMessage(cause));
        } finally {
            setCancellingId(null);
        }
    };

    const handleConfirm = () => {
        const id = pendingCancellationId;
        setPendingCancellationId(null);
        if (id === null || cancellingId !== null) return;
        void handleCancel(id);
    };

    return {
        isHistory,
        setIsHistory,
        cancellingId,
        actionError,
        pendingCancellationId,
        setPendingCancellationId,
        visibleAppointments,
        handleConfirm,
    };
};
