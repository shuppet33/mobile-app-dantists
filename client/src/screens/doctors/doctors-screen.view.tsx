import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';

import { Button } from '$components/controls/button.view';
import { Field } from '$components/controls/field.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import {
    clinicErrorAtom,
    doctorsAtom,
    isClinicLoadingAtom,
    servicesAtom,
} from '$store/clinic.store';

import { DoctorCard } from './doctor-card.view';

import { CategoryScroll, DoctorsList, Filters } from './doctors-screen.styles';

const CATEGORIES = ['Все', 'Терапевты', 'Хирурги', 'Ортодонты', 'Ортопеды'];

export const DoctorsScreen = () => {
    const params = useLocalSearchParams<{ service?: string }>();
    const serviceId = typeof params.service === 'string' ? params.service : '';
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Все');

    const doctors = useAtomValue(doctorsAtom);
    const services = useAtomValue(servicesAtom);
    const isLoading = useAtomValue(isClinicLoadingAtom);
    const error = useAtomValue(clinicErrorAtom);
    const service = services.find((item) => item.id === serviceId);
    const search = query.trim().toLocaleLowerCase('ru-RU');
    const filteredDoctors = doctors.filter((doctor) => {
        if (serviceId && !doctor.serviceIds.includes(serviceId)) return false;
        if (category !== 'Все' && doctor.category !== category) return false;

        return (doctor.fullName + ' ' + doctor.specialization)
            .toLocaleLowerCase('ru-RU')
            .includes(search);
    });

    return (
        <Screen title="Наши врачи" isScrollable={false}>
            <DoctorsList
                data={filteredDoctors}
                keyExtractor={(doctor) => doctor.id}
                renderItem={({ item }) => <DoctorCard doctor={item} />}
                keyboardShouldPersistTaps="handled"
                ListHeaderComponent={
                    <Filters>
                        <Field
                            label="Поиск врача"
                            value={query}
                            onChangeText={setQuery}
                            placeholder="Имя или специализация"
                        />
                        {!!serviceId && (
                            <View>
                                <Typography variant="muted">
                                    Услуга: {service?.name ?? 'Не найдена'}
                                </Typography>
                                <Button
                                    title="Сбросить услугу"
                                    isSecondary
                                    onPress={() => router.setParams({ service: '' })}
                                />
                            </View>
                        )}
                        <CategoryScroll horizontal showsHorizontalScrollIndicator={false}>
                            {CATEGORIES.map((item) => (
                                <Button
                                    key={item}
                                    title={item}
                                    isSelected={category === item}
                                    isSecondary={category !== item}
                                    onPress={() => setCategory(item)}
                                />
                            ))}
                        </CategoryScroll>
                    </Filters>
                }
                ListEmptyComponent={
                    <Feedback
                        isLoading={isLoading}
                        message={
                            isLoading
                                ? 'Загружаем врачей…'
                                : error || 'Врачи не найдены. Измените поиск или фильтры.'
                        }
                    />
                }
            />
        </Screen>
    );
};
