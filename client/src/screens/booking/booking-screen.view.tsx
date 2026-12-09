import { router, useLocalSearchParams } from 'expo-router';
import { useAtomValue, useSetAtom } from 'jotai';

import { Card } from '$components/cards/card.view';
import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import {
    clinicErrorAtom,
    doctorsAtom,
    isClinicLoadingAtom,
    loadClinicAtom,
    servicesAtom,
} from '$store/clinic.store';
import { isProfileLoadingAtom, loadProfileAtom, profileErrorAtom } from '$store/profile.store';
import { formatDate, getDays } from '$utils/date.utils';

import { BookingConsent } from './booking-consent.view';
import { useBookingForm } from './use-booking-form.hook';

import { ServiceList } from './booking-screen.styles';

export const BookingScreen = () => {
    const params = useLocalSearchParams<{ doctorId?: string; date?: string; time?: string }>();
    const doctorId = typeof params.doctorId === 'string' ? params.doctorId : '';
    const date = typeof params.date === 'string' ? params.date : '';
    const time = typeof params.time === 'string' ? params.time : '';
    const isProfileLoading = useAtomValue(isProfileLoadingAtom);
    const profileError = useAtomValue(profileErrorAtom);
    const loadProfile = useSetAtom(loadProfileAtom);
    const loadClinic = useSetAtom(loadClinicAtom);
    const doctors = useAtomValue(doctorsAtom);
    const services = useAtomValue(servicesAtom);
    const isLoading = useAtomValue(isClinicLoadingAtom);
    const clinicError = useAtomValue(clinicErrorAtom);
    const form = useBookingForm(doctorId, date, time);
    const doctor = doctors.find((item) => item.id === doctorId);
    const availableServices = services.filter((item) => doctor?.serviceIds.includes(item.id));

    const isValidRoute = !!doctor && getDays().includes(date) && /^\d{2}:\d{2}$/.test(time);

    const handleRetry = async () => {
        await Promise.all([loadProfile(), loadClinic()]);
    };

    if (isLoading || isProfileLoading)
        return (
            <Screen title="Запись на приём" hasBack>
                <Feedback isLoading />
            </Screen>
        );
    if (profileError || clinicError)
        return (
            <Screen title="Запись на приём" hasBack>
                <Feedback message={profileError || clinicError} onRetry={handleRetry} />
            </Screen>
        );
    if (!isValidRoute)
        return (
            <Screen title="Запись на приём" hasBack>
                <Feedback message="Приём не найден. Выберите врача и свободное время заново." />
                <Button title="Выбрать врача" onPress={() => router.replace('/doctors')} />
            </Screen>
        );

    return (
        <Screen title="Запись на приём" hasBack>
            <Card isAccent>
                <Typography variant="heading">{doctor.fullName}</Typography>
                <Typography variant="muted">{doctor.specialization}</Typography>
                <Typography>
                    {formatDate(date)}, {time}
                </Typography>
            </Card>
            <Typography variant="caption">
                Демонстрационный режим. Используйте вымышленные контактные данные.
            </Typography>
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
            <ServiceList>
                <Typography variant="heading">Услуга</Typography>
                {availableServices.map((service) => (
                    <Button
                        key={service.id}
                        title={service.name}
                        isSelected={form.serviceId === service.id}
                        isSecondary={form.serviceId !== service.id}
                        onPress={() => form.setServiceId(service.id)}
                    />
                ))}
                {form.hasSubmitted && !form.serviceId && (
                    <Typography variant="error">Выберите услугу</Typography>
                )}
            </ServiceList>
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
                isDisabled={form.isSaving}
                onPress={() => void form.handleSubmit()}
            />
            <Typography variant="caption">Регистрация не требуется</Typography>
        </Screen>
    );
};
