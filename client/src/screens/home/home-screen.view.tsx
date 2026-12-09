import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAtomValue } from 'jotai';

import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Screen } from '$components/layout/screen.view';
import { Typography } from '$components/text/typography.view';
import { COLORS } from '$constants/colors.constants';
import { clinicErrorAtom, isClinicLoadingAtom, servicesAtom } from '$store/clinic.store';

import { NearestAppointment } from './nearest-appointment.view';

import { Content, Section, ServiceCard, ServiceGrid } from './home-screen.styles';

const ICONS = ['search', 'heart', 'star', 'plus'] as const;

export const HomeScreen = () => {
    const services = useAtomValue(servicesAtom);
    const isLoading = useAtomValue(isClinicLoadingAtom);
    const error = useAtomValue(clinicErrorAtom);

    const handleSelectService = (serviceId: string) => {
        router.push({ pathname: '/doctors', params: { service: serviceId } });
    };

    return (
        <Screen title="Стоматология" hasProfile>
            <Content>
                <Section>
                    <Typography variant="heading">Ближайшая запись</Typography>
                    <NearestAppointment />
                </Section>
                <Button title="Записаться на приём" onPress={() => router.push('/doctors')} />
                <Section>
                    <Typography variant="heading">Наши услуги</Typography>
                    {isLoading && <Feedback isLoading />}
                    {!!error && <Feedback message={error} />}
                    <ServiceGrid>
                        {services.slice(0, 4).map((service, index) => (
                            <ServiceCard
                                key={service.id}
                                accessibilityRole="button"
                                accessibilityLabel={service.name}
                                onPress={() => handleSelectService(service.id)}
                            >
                                <Feather name={ICONS[index]} size={26} color={COLORS.primary} />
                                <Typography variant="heading">{service.name}</Typography>
                                <Typography variant="caption">{service.description}</Typography>
                            </ServiceCard>
                        ))}
                    </ServiceGrid>
                </Section>
                <Typography variant="caption">
                    Демонстрационная клиника · Все данные вымышлены
                </Typography>
            </Content>
        </Screen>
    );
};
