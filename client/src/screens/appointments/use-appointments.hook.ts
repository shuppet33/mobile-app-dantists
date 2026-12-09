import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';

import { appointmentsAtom, cancelAppointmentAtom } from '$store/appointments.store';
import { getAppointmentStatus, getStartsAt } from '$utils/date.utils';
import { getErrorMessage } from '$utils/validation.utils';

export const useAppointments = () => {
    const appointments = useAtomValue(appointmentsAtom);
    const cancelAppointment = useSetAtom(cancelAppointmentAtom);
    const [isHistory, setIsHistory] = useState(false);
    const [cancellingId, setCancellingId] = useState('');
    const [actionError, setActionError] = useState('');
    const [pendingCancellationId, setPendingCancellationId] = useState('');

    const visibleAppointments = appointments
        .filter((appointment) => {
            const isUpcoming =
                getAppointmentStatus(appointment.status, appointment.date, appointment.time) ===
                'Запланирована';

            return isHistory ? !isUpcoming : isUpcoming;
        })
        .sort((first, second) => {
            const difference =
                getStartsAt(first.date, first.time) - getStartsAt(second.date, second.time);

            return isHistory ? -difference : difference;
        });

    const handleCancel = async (id: string) => {
        setCancellingId(id);
        setActionError('');

        try {
            await cancelAppointment(id);
        } catch (cause) {
            setActionError(getErrorMessage(cause));
        } finally {
            setCancellingId('');
        }
    };

    const handleConfirm = () => {
        const id = pendingCancellationId;
        setPendingCancellationId('');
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
