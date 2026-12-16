import { Button } from '$components/controls/button.view';
import { Feedback } from '$components/feedback/feedback.view';
import { Typography } from '$components/text/typography.view';
import type { DoctorService, Slot } from '$services/clinic.types';
import { formatSlotTime } from '$utils/date.utils';

import { ServiceList, SlotItem, SlotsGrid } from './booking-screen.styles';

type BookingOptionsProps = {
    services: DoctorService[];
    doctorServiceId: number | null;
    slots: Slot[];
    slotId: number | null;
    isLoading: boolean;
    error: string;
    onSelectService: (id: number) => void;
    onSelectSlot: (id: number) => void;
    onRetry: () => void;
};

export const BookingOptions = ({
    services,
    doctorServiceId,
    slots,
    slotId,
    isLoading,
    error,
    onSelectService,
    onSelectSlot,
    onRetry,
}: BookingOptionsProps) => (
    <ServiceList>
        <Typography variant="heading">Услуга</Typography>
        {services.map((service) => (
            <Button
                key={service.doctorServiceId}
                title={service.name}
                isSelected={doctorServiceId === service.doctorServiceId}
                isSecondary={doctorServiceId !== service.doctorServiceId}
                onPress={() => onSelectService(service.doctorServiceId)}
            />
        ))}
        {!services.length && <Typography variant="muted">Нет доступных услуг</Typography>}
        {isLoading && <Feedback isLoading message="Проверяем длительность приёма…" />}
        {!!error && <Feedback message={error} onRetry={onRetry} />}
        {!!doctorServiceId && !isLoading && !slotId && (
            <Typography variant="error">
                Выбранное время недоступно для этой услуги. Выберите другой интервал ниже.
            </Typography>
        )}
        {!!doctorServiceId && (
            <SlotsGrid>
                {slots
                    .filter((slot) => slot.available)
                    .map((slot) => (
                        <SlotItem key={slot.id}>
                            <Button
                                title={formatSlotTime(slot.startAt)}
                                isSelected={slotId === slot.id}
                                isSecondary={slotId !== slot.id}
                                onPress={() => onSelectSlot(slot.id)}
                            />
                        </SlotItem>
                    ))}
            </SlotsGrid>
        )}
    </ServiceList>
);
