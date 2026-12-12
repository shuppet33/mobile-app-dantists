import { router } from 'expo-router';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Typography } from '$components/text/typography.view';
import { formatSlotDate, formatSlotTime } from '$utils/date.utils';

import { useNearestSlot } from './use-nearest-slot.hook';

export const NearestAppointment = () => {
    const { nearestSlot, isLoading, error } = useNearestSlot();

    const handleBook = () => {
        if (!nearestSlot) return;

        router.push({
            pathname: '/doctor/[id]',
            params: {
                id: String(nearestSlot.doctor.id),
                date: nearestSlot.slot.startAt.slice(0, 10),
                time: formatSlotTime(nearestSlot.slot.startAt),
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
                {formatSlotDate(nearestSlot.slot.startAt)},{' '}
                {formatSlotTime(nearestSlot.slot.startAt)}
            </Typography>
            <Typography>{nearestSlot.doctor.fullName}</Typography>
            <Typography variant="muted">{nearestSlot.doctor.specialization.name}</Typography>
            <Button title="Выбрать этот приём" isSecondary onPress={handleBook} />
        </Card>
    );
};
