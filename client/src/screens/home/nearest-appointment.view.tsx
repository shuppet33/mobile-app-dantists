import { router } from 'expo-router';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Typography } from '$components/text/typography.view';
import { formatDate } from '$utils/date.utils';

import { useNearestSlot } from './use-nearest-slot.hook';

export const NearestAppointment = () => {
    const { nearestSlot, isLoading, error } = useNearestSlot();

    const handleBook = () => {
        if (!nearestSlot) return;

        router.push({
            pathname: '/doctor/[id]',
            params: {
                id: nearestSlot.doctor.id,
                date: nearestSlot.date,
                time: nearestSlot.time,
            },
        });
    };

    if (isLoading) return <Feedback isLoading />;
    if (error) return <Feedback message={error} />;
    if (!nearestSlot) return <Feedback message="На ближайшие 14 дней свободных приёмов нет" />;

    return (
        <Card>
            <Typography variant="success">Есть свободное время</Typography>
            <Typography variant="heading">
                {formatDate(nearestSlot.date)}, {nearestSlot.time}
            </Typography>
            <Typography>{nearestSlot.doctor.fullName}</Typography>
            <Typography variant="muted">{nearestSlot.doctor.specialization}</Typography>
            <Button title="Выбрать этот приём" isSecondary onPress={handleBook} />
        </Card>
    );
};
