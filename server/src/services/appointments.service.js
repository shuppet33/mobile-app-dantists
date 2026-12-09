import { appointmentsRepository } from '../repositories/appointments.repository.js';
import { byId } from '../repositories/users.repository.js';
import { transaction } from '../repositories/database.repository.js';
import { fail } from '../utils/http.js';
import { appointment } from '../utils/format.js';

export const list = async (userId, filters) =>
    (await appointmentsRepository.list(userId, filters)).map(appointment);

export async function detail(id, userId, connection) {
    const row = await appointmentsRepository.detail(id, userId, connection);

    if (!row) fail(404, 'APPOINTMENT_NOT_FOUND', 'Запись не найдена');

    return appointment(row);
}

export async function upcoming(userId) {
    const row = await appointmentsRepository.upcoming(userId);

    return row ? appointment(row) : null;
}

export async function create(userId, data) {
    try {
        return await transaction(async connection => {
            await byId(userId, connection, true);

            const doctorService = await appointmentsRepository.doctorService(data.doctorServiceId, connection);

            if (!doctorService) fail(404, 'DOCTOR_SERVICE_NOT_FOUND', 'Услуга врача не найдена');

            if (!doctorService.doctor_active) fail(409, 'DOCTOR_INACTIVE', 'Врач недоступен');

            if (!doctorService.service_active) fail(409, 'SERVICE_INACTIVE', 'Услуга недоступна');

            const slot = await appointmentsRepository.lockSlot(data.slotId, connection);

            if (!slot) fail(404, 'SLOT_NOT_FOUND', 'Слот не найден');

            if (!slot.is_active) fail(409, 'SLOT_UNAVAILABLE', 'Слот недоступен');

            if (slot.doctor_id !== doctorService.doctor_id) fail(409, 'SLOT_DOCTOR_MISMATCH', 'Слот другого врача');

            if (slot.in_past) fail(409, 'APPOINTMENT_IN_PAST', 'Время приёма уже прошло');

            if (slot.duration_seconds < doctorService.duration_minutes * 60) fail(409, 'SLOT_DURATION_INSUFFICIENT', 'Слот слишком короткий');

            if ((await appointmentsRepository.occupied(slot.id, connection)).length) fail(409, 'SLOT_ALREADY_BOOKED', 'Время уже занято');

            if ((await appointmentsRepository.conflicts(userId, slot, connection)).length) fail(409, 'APPOINTMENT_CONFLICT', 'Пересечение с другой записью');

            const result = await appointmentsRepository.insert(userId, data, doctorService.price, connection);

            return detail(result.insertId, userId, connection);
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') fail(409, 'SLOT_ALREADY_BOOKED', 'Время уже занято');

        throw error;
    }
}

export const cancel = (id, userId) =>
    transaction(async connection => {
        await byId(userId, connection, true);

        const row = await appointmentsRepository.detail(id, userId, connection);

        if (!row) fail(404, 'APPOINTMENT_NOT_FOUND', 'Запись не найдена');

        const slot = await appointmentsRepository.lockSlot(row.slot_id, connection);

        if (row.status !== 'cancelled') {
            if (row.status === 'completed') fail(409, 'APPOINTMENT_ALREADY_COMPLETED', 'Приём уже завершён');

            if (slot.in_past) fail(409, 'APPOINTMENT_IN_PAST', 'Приём уже начался');

            await appointmentsRepository.cancel(id, connection);
        }

        const result = await detail(id, userId, connection);

        return {
            id: result.id,
            status: result.status,
            cancelledAt: result.cancelledAt
        };
    });

export const appointmentsService = {
    list,
    detail,
    upcoming,
    create,
    cancel
};
