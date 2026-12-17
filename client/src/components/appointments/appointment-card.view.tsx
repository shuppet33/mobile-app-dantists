import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Typography } from '$components/text/typography.view';
import { CLINIC_ADDRESS } from '$constants/clinic.constants';
import { useCurrentTime } from '$hooks/use-current-time.hook';
import type { Appointment } from '$services/clinic.types';
import { formatSlotDate, formatSlotTime, getAppointmentStatus } from '$utils/date.utils';

type AppointmentCardProps = {
    appointment: Appointment;
    onCancel?: () => void;
    isCancelling?: boolean;
};

export const AppointmentCard = ({
    appointment,
    onCancel,
    isCancelling = false,
}: AppointmentCardProps) => {
    const currentTime = useCurrentTime();
    const status = getAppointmentStatus(appointment.status, appointment.slot.endAt, currentTime);
    const canCancel =
        appointment.status === 'booked' && Date.parse(appointment.slot.startAt) > currentTime;

    return (
        <Card>
            <Typography variant={status === 'Запланирована' ? 'success' : 'muted'}>
                {status}
            </Typography>
            <Typography variant="heading">
                {formatSlotDate(appointment.slot.startAt)},{' '}
                {formatSlotTime(appointment.slot.startAt)}
            </Typography>
            <Typography variant="heading">{appointment.doctor.fullName}</Typography>
            <Typography variant="muted">{appointment.doctor.specialization}</Typography>
            <Typography>{appointment.service.name}</Typography>
            <Typography>Пациент: {appointment.patientName}</Typography>
            <Typography variant="muted">Кабинет № {appointment.doctor.officeNumber}</Typography>
            <Typography variant="muted">{CLINIC_ADDRESS}</Typography>
            {onCancel && canCancel && (
                <Button
                    title={isCancelling ? 'Отменяем…' : 'Отменить запись'}
                    isDisabled={isCancelling}
                    isSecondary
                    onPress={onCancel}
                />
            )}
        </Card>
    );
};
