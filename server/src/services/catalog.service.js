import { catalogRepository } from '../repositories/catalog.repository.js';
import { formatters } from '../utils/format.js';
import { fail } from '../utils/http.js';

export const specializations = catalogRepository.specializations;

export const doctors = async filters => (await catalogRepository.doctors(filters)).map(formatters.doctor);

export const services = async filters => (await catalogRepository.services(filters)).map(formatters.service);

export async function doctor(id) {
    const value = await catalogRepository.doctor(id);

    if (!value) fail(404, 'DOCTOR_NOT_FOUND', 'Врач не найден');

    return formatters.doctor(value);
}

export async function service(id) {
    const value = await catalogRepository.service(id);

    if (!value) fail(404, 'SERVICE_NOT_FOUND', 'Услуга не найдена');

    return formatters.service(value);
}

export async function doctorServices(id) {
    await doctor(id);

    return (await catalogRepository.doctorServices(id)).map(formatters.service);
}

async function schedule(id, filters, from, to) {
    await doctor(id);

    let duration = 0;

    if (filters.serviceId) {
        const service = (await catalogRepository.doctorServices(id)).find(
            service => service.id === filters.serviceId
        );

        if (!service) fail(404, 'DOCTOR_SERVICE_NOT_FOUND', 'Врач не оказывает выбранную услугу');

        duration = service.duration_minutes;
    }

    return catalogRepository.slots(id, from, to, duration);
}

export const slots = async (id, filters) =>
    (await schedule(id, filters, filters.date, filters.date)).map(formatters.slot);

export async function availability(id, filters) {
    const slots = await schedule(id, filters, filters.from, filters.to);

    const result = [];

    for (
        let day = new Date(filters.from + 'T00:00:00Z');
        day <= new Date(filters.to + 'T00:00:00Z');
        day.setUTCDate(day.getUTCDate() + 1)
    ) {
        const date = day.toISOString().slice(0, 10);

        const count = slots.filter(
            slot => slot.start_at.slice(0, 10) === date && slot.available
        ).length;

        result.push({
            date,
            available: count > 0,
            availableSlotsCount: count
        });
    }

    return result;
}

export const catalogService = {
    specializations,
    doctors,
    services,
    doctor,
    service,
    doctorServices,
    slots,
    availability
};
