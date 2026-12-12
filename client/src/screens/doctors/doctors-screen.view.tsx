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
    isClinicLoadingAtom,
    servicesAtom,
    specializationsAtom,
} from '$store/clinic.store';
import { parseId } from '$utils/route.utils';

import { DoctorCard } from './doctor-card.view';
import { useDoctors } from './use-doctors.hook';

import { CategoryScroll, DoctorsList, Filters } from './doctors-screen.styles';

export const DoctorsScreen = () => {
    const params = useLocalSearchParams<{ service?: string }>();
    const serviceId = parseId(params.service) ?? undefined;
    const [query, setQuery] = useState('');
    const [specializationId, setSpecializationId] = useState<number | undefined>();

    const specializations = useAtomValue(specializationsAtom);
    const services = useAtomValue(servicesAtom);
    const isLoading = useAtomValue(isClinicLoadingAtom);
    const error = useAtomValue(clinicErrorAtom);
    const service = services.find((item) => item.id === serviceId);
    const search = query.trim();
    const result = useDoctors({ search, specializationId, serviceId });
    const filters = [{ id: undefined, name: 'Все' }, ...specializations];

    return (
        <Screen title="Наши врачи" isScrollable={false}>
            <DoctorsList
                data={result.doctors}
                keyExtractor={(doctor) => String(doctor.id)}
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
                            {filters.map((item) => (
                                <Button
                                    key={item.id ?? 'all'}
                                    title={item.name}
                                    isSelected={specializationId === item.id}
                                    isSecondary={specializationId !== item.id}
                                    onPress={() => setSpecializationId(item.id)}
                                />
                            ))}
                        </CategoryScroll>
                    </Filters>
                }
                ListEmptyComponent={
                    <Feedback
                        isLoading={isLoading || result.isLoading}
                        onRetry={result.retry}
                        message={
                            isLoading || result.isLoading
                                ? 'Загружаем врачей…'
                                : error ||
                                  result.error ||
                                  'Врачи не найдены. Измените поиск или фильтры.'
                        }
                    />
                }
            />
        </Screen>
    );
};
