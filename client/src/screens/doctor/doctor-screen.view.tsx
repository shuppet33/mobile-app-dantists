import { router, useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';

import { Avatar } from '$components/cards/avatar.view';
import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import {
    clinicErrorAtom,
    doctorsAtom,
    isClinicLoadingAtom,
    servicesAtom,
} from '$store/clinic.store';
import { getDays } from '$utils/date.utils';

import { useSchedule } from './use-schedule.hook';

import { DateOption, DateScroll, DoctorIdentity, TimeOption, Times } from './doctor-screen.styles';

export const DoctorScreen = () => {
    const params = useLocalSearchParams<{ id?: string; date?: string; time?: string }>();
    const id = typeof params.id === 'string' ? params.id : '';
    const initialDate = typeof params.date === 'string' ? params.date : '';
    const initialTime = typeof params.time === 'string' ? params.time : '';
    const doctors = useAtomValue(doctorsAtom);
    const services = useAtomValue(servicesAtom);
    const isLoading = useAtomValue(isClinicLoadingAtom);
    const error = useAtomValue(clinicErrorAtom);
    const schedule = useSchedule(id, initialDate, initialTime);
    const doctor = doctors.find((item) => item.id === id);
    const serviceNames = services
        .filter((service) => doctor?.serviceIds.includes(service.id))
        .map((service) => service.name)
        .join(' · ');

    const handleBook = () =>
        router.push({
            pathname: '/booking',
            params: { doctorId: id, date: schedule.date, time: schedule.time },
        });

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
                <Typography variant="muted">{doctor.specialization}</Typography>
                <Typography variant="muted">Опыт работы — {doctor.experience} лет</Typography>
            </DoctorIdentity>
            <Card>
                <Typography variant="heading">О специалисте</Typography>
                <Typography>{doctor.description}</Typography>
                <Typography variant="muted">{serviceNames}</Typography>
            </Card>
            <Typography variant="heading">Выберите дату</Typography>
            <DateScroll horizontal showsHorizontalScrollIndicator={false}>
                {getDays().map((date) => {
                    const day = new Date(date + 'T12:00:00');
                    const label = day.toLocaleDateString('ru-RU', {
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
            {!schedule.isLoading && schedule.slots.length === 0 && (
                <Typography variant="muted">
                    В этот день приёма нет. Выберите другую дату.
                </Typography>
            )}
            <Times>
                {schedule.slots.map((slot) => (
                    <TimeOption key={slot.time}>
                        <Button
                            title={slot.isAvailable ? slot.time : slot.time + ' · занято'}
                            isDisabled={!slot.isAvailable}
                            isSelected={schedule.time === slot.time}
                            isSecondary={schedule.time !== slot.time}
                            onPress={() => schedule.setTime(slot.time)}
                        />
                    </TimeOption>
                ))}
            </Times>
            <Button title="Записаться" isDisabled={!schedule.canBook} onPress={handleBook} />
        </Screen>
    );
};
