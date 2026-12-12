export const getDateKey = (date: Date): string => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return date.getFullYear() + '-' + month + '-' + day;
};

export const getDays = (): string[] =>
    Array.from({ length: 14 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index);

        return getDateKey(date);
    });

export const getAppointmentStatus = (
    status: string,
    endAt: string,
    currentTime: number,
): string => {
    if (status === 'cancelled') return 'Отменена';
    if (status === 'completed') return 'Завершена';
    if (Date.parse(endAt) <= currentTime) return 'Завершена';

    return 'Запланирована';
};

export const formatSlotTime = (value: string): string =>
    new Intl.DateTimeFormat('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Moscow',
    }).format(new Date(value));

export const formatSlotDate = (value: string): string =>
    new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        timeZone: 'Europe/Moscow',
    }).format(new Date(value));
