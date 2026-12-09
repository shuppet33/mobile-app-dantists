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

export const getStartsAt = (date: string, time: string): number =>
    new Date(date + 'T' + time + ':00').getTime();

export const formatDate = (date: string): string =>
    new Date(date + 'T12:00:00').toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        weekday: 'long',
    });

export const getAppointmentStatus = (status: string, date: string, time: string): string => {
    if (status === 'cancelled') return 'Отменена';
    if (getStartsAt(date, time) <= Date.now()) return 'Завершена';

    return 'Запланирована';
};
