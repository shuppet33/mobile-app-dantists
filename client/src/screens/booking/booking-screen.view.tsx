import { router, useLocalSearchParams } from 'expo-router';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { formatSlotDate, formatSlotTime, getDays } from '$utils/date.utils';
import { parseId } from '$utils/route.utils';

import { useDoctor } from '../doctor/use-doctor-services.hook';
import { BookingConsent } from './booking-consent.view';
import { BookingOptions } from './booking-options.view';
import { useBookingForm } from './use-booking-form.hook';

export const BookingScreen = () => {
    const params = useLocalSearchParams<{
        doctorId?: string;
        slotId?: string;
        date?: string;
        time?: string;
    }>();
    const doctorId = parseId(params.doctorId);
    const slotId = parseId(params.slotId);
    const date = typeof params.date === 'string' ? params.date : '';
    const time = typeof params.time === 'string' ? params.time : '';
    const { doctor, services, isLoading, error } = useDoctor(doctorId ?? 0);
    const form = useBookingForm(doctorId ?? 0, date, time, slotId, services);
    const schedule = form.schedule;
    const selectedSlot = schedule.selectedSlot;
    const appointmentSlot = selectedSlot ?? schedule.slots.find((slot) => slot.id === slotId);
    const handleSelectDate = () => {
        router.replace({ pathname: '/doctor/[id]', params: { id: String(doctorId) } });
    };

    if (isLoading)
        return (
            <Screen title="Запись на приём" hasBack>
                <Feedback isLoading />
            </Screen>
        );
    if (!doctor || !slotId || !getDays().includes(date))
        return (
            <Screen title="Запись на приём" hasBack>
                <Feedback message={error || 'Приём не найден. Выберите врача и время заново.'} />
                <Button title="Выбрать врача" onPress={() => router.replace('/doctors')} />
            </Screen>
        );

    return (
        <Screen title="Запись на приём" hasBack>
            <Card isAccent>
                <Typography variant="heading">{doctor.fullName}</Typography>
                <Typography variant="muted">{doctor.specialization.name}</Typography>
                <Typography>
                    {appointmentSlot
                        ? formatSlotDate(appointmentSlot.startAt)
                        : 'Проверяем время приёма…'}
                </Typography>
            </Card>
            <Field
                label="Фамилия, имя, отчество"
                value={form.fullName}
                onChangeText={form.setFullName}
                autoComplete="name"
                placeholder="Введите ФИО"
                error={form.nameError}
            />
            <Field
                label="Номер телефона"
                value={form.phone}
                onChangeText={form.setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                placeholder="+7 (999) 123-45-67"
                error={form.phoneError}
            />
            <BookingOptions
                services={services}
                doctorServiceId={form.doctorServiceId}
                slots={schedule.slots}
                slotId={selectedSlot?.id ?? null}
                isLoading={schedule.isLoading}
                error={schedule.error}
                onSelectService={form.setDoctorServiceId}
                onSelectSlot={schedule.setSlotId}
                onRetry={schedule.reload}
            />
            {selectedSlot && (
                <Typography>
                    {formatSlotDate(selectedSlot.startAt)}, {formatSlotTime(selectedSlot.startAt)}
                </Typography>
            )}
            <Button title="Выбрать другую дату" isSecondary onPress={handleSelectDate} />
            <Field
                label="Комментарий (необязательно)"
                value={form.comment}
                onChangeText={form.setComment}
                isMultiline
                placeholder="Что нам стоит знать перед приёмом?"
            />
            <BookingConsent
                hasConsent={form.hasConsent}
                hasSubmitted={form.hasSubmitted}
                onChangeConsent={form.setHasConsent}
            />
            {!!form.error && <Typography variant="error">{form.error}</Typography>}
            <Button
                title={form.isSaving ? 'Сохраняем…' : 'Подтвердить запись'}
                isDisabled={form.isSaving || !form.service || !schedule.canBook}
                onPress={() => void form.handleSubmit()}
            />
            <Typography variant="caption">Регистрация не требуется</Typography>
        </Screen>
    );
};
