import { router, useLocalSearchParams } from 'expo-router';

import { Avatar } from '$components/cards/avatar.view';
import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { formatSlotTime, getDays } from '$utils/date.utils';

import { useDoctor } from './use-doctor-services.hook';
import { useSchedule } from './use-schedule.hook';

import {
    DateOption,
    DateScroll,
    DoctorIdentity,
    ScheduleSection,
    TimeOption,
    Times,
} from './doctor-screen.styles';

export const DoctorScreen = () => {
    const params = useLocalSearchParams<{
        id?: string;
        date?: string;
        time?: string;
    }>();

    const id = Number(params.id);
    const initialDate = params.date || '';
    const initialTime = params.time || '';

    const { doctor, services, isLoading, error } = useDoctor(id);
    const schedule = useSchedule(id, initialDate, initialTime);

    const serviceNames = services.map((service) => service.name).join(' · ');

    const handleBook = () => {
        if (!schedule.canBook || !schedule.selectedSlot) return;

        router.push({
            pathname: '/booking',
            params: {
                doctorId: id,
                slotId: schedule.selectedSlot.id,
                date: schedule.date,
                time: formatSlotTime(schedule.selectedSlot.startAt),
            },
        });
    };

    if (isLoading)
        return (
            <Screen title="О враче" hasBack>
                <Feedback isLoading />
            </Screen>
        );

    if (!doctor)
        return (
            <Screen title="О враче" hasBack>
                <Feedback message={error || 'Врач не найден'} />
            </Screen>
        );

    return (
        <Screen title="О враче" hasBack>
            <DoctorIdentity>
                <Avatar />
                <Typography variant="title">{doctor.fullName}</Typography>
                <Typography variant="muted">{doctor.specialization.name}</Typography>
                <Typography variant="muted">Опыт работы — {doctor.experienceYears} лет</Typography>
            </DoctorIdentity>

            <Card>
                <Typography variant="heading">О специалисте</Typography>
                <Typography>{doctor.description}</Typography>
                <Typography variant="muted">{serviceNames}</Typography>
            </Card>

            <ScheduleSection>
                <Typography variant="heading">Выберите дату</Typography>

                <DateScroll horizontal showsHorizontalScrollIndicator={false}>
                    {getDays().map((date) => {
                        const label = new Date(date + 'T12:00:00').toLocaleDateString('ru-RU', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                        });

                        return (
                            <DateOption key={date}>
                                <Button
                                    title={label}
                                    isSelected={schedule.date === date}
                                    isSecondary={schedule.date !== date}
                                    onPress={() => schedule.handleSelectDate(date)}
                                />
                            </DateOption>
                        );
                    })}
                </DateScroll>

                <Typography variant="heading">Свободное время</Typography>

                {schedule.isLoading && <Feedback isLoading message="Проверяем расписание…" />}

                {!!schedule.error && <Feedback message={schedule.error} />}

                {!schedule.isLoading && !schedule.error && !schedule.slots.length && (
                    <Typography variant="muted">
                        В этот день приёма нет. Выберите другую дату.
                    </Typography>
                )}

                <Times>
                    {schedule.slots.map((slot) => (
                        <TimeOption key={slot.id}>
                            <Button
                                title={
                                    formatSlotTime(slot.startAt) +
                                    (slot.available ? '' : ' · занято')
                                }
                                isDisabled={schedule.isLoading || !slot.available}
                                isSelected={schedule.slotId === slot.id}
                                isSecondary={schedule.slotId !== slot.id}
                                onPress={() => schedule.setSlotId(slot.id)}
                            />
                        </TimeOption>
                    ))}
                </Times>
            </ScheduleSection>

            <Button title="Записаться" isDisabled={!schedule.canBook} onPress={handleBook} />
        </Screen>
    );
};
