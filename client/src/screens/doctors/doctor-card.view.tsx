import { router } from 'expo-router';

import { Avatar } from '$components/cards/avatar.view';
import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Typography } from '$components/text/typography.view';
import { useNextSlot } from '$hooks/use-next-slot.hook';
import type { Doctor } from '$services/clinic.types';
import { formatSlotDate, formatSlotTime } from '$utils/date.utils';

import { DoctorIdentity, DoctorInfo } from './doctor-card.styles';

type DoctorCardProps = {
    doctor: Doctor;
};

export const DoctorCard = ({ doctor }: DoctorCardProps) => {
    const { slot, isLoading, error } = useNextSlot(doctor.id);

    let availability = 'Нет свободного времени';

    if (isLoading) availability = 'Проверяем расписание…';
    if (error) availability = 'Расписание временно недоступно';

    if (slot) {
        availability = `${formatSlotDate(slot.startAt)}, ${formatSlotTime(slot.startAt)}`;
    }

    const handleOpenDoctor = () => {
        router.push({
            pathname: '/doctor/[id]',
            params: { id: doctor.id },
        });
    };

    return (
        <Card>
            <DoctorIdentity>
                <Avatar />
                <DoctorInfo>
                    <Typography variant="heading">{doctor.fullName}</Typography>
                    <Typography variant="muted">{doctor.specialization.name}</Typography>
                    <Typography variant="caption">Стаж: {doctor.experienceYears} лет</Typography>
                </DoctorInfo>
            </DoctorIdentity>

            <Typography variant="caption">
                Ближайший приём: {'\n'}
                {availability}{' '}
            </Typography>

            <Button title="Подробнее" isSecondary onPress={handleOpenDoctor} />
        </Card>
    );
};
