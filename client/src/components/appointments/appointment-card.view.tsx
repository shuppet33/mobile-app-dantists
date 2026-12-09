import { useAtomValue } from 'jotai';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Typography } from '$components/text/typography.view';
import type { Appointment } from '$services/clinic.types';
import { clinicAddressAtom, doctorsAtom, servicesAtom } from '$store/clinic.store';
import { formatDate, getAppointmentStatus } from '$utils/date.utils';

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
    const doctors = useAtomValue(doctorsAtom);
    const services = useAtomValue(servicesAtom);
    const address = useAtomValue(clinicAddressAtom);
    const doctor = doctors.find((item) => item.id === appointment.doctorId);
    const service = services.find((item) => item.id === appointment.serviceId);
    const status = getAppointmentStatus(appointment.status, appointment.date, appointment.time);

    return (
        <Card>
            <Typography variant={status === 'Запланирована' ? 'success' : 'muted'}>
                {status}
            </Typography>
            <Typography variant="heading">
                {formatDate(appointment.date)}, {appointment.time}
            </Typography>
            <Typography variant="heading">{doctor?.fullName ?? 'Загружаем врача…'}</Typography>
            <Typography variant="muted">{doctor?.specialization}</Typography>
            <Typography>{service?.name}</Typography>
            {doctor && <Typography variant="muted">Кабинет № {doctor.roomNumber}</Typography>}
            <Typography variant="muted">{address}</Typography>
            {onCancel && (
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
