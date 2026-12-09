import { rows } from './database.repository.js';

const select = `
    SELECT
        appointments.*,
        doctors.id AS doctor_id,
        doctors.full_name,
        doctors.photo_url,
        doctors.office_number,
        specializations.name AS specialization_name,
        services.id AS service_id,
        services.name AS service_name,
        services.duration_minutes,
        schedule_slots.start_at,
        schedule_slots.end_at
    FROM appointments
        JOIN doctor_services ON doctor_services.id = appointments.doctor_service_id
        JOIN doctors ON doctors.id = doctor_services.doctor_id
        JOIN specializations ON specializations.id = doctors.specialization_id
        JOIN services ON services.id = doctor_services.service_id
        JOIN schedule_slots ON schedule_slots.id = appointments.slot_id
`;

export const list = (userId, filters, connection) => {
    let query = select + ' WHERE appointments.user_id = ?';
    const parameters = [userId];

    if (filters.status) {
        query += ' AND appointments.status = ?';
        parameters.push(filters.status);
    }

    if (filters.type === 'upcoming') {
        query += `
            AND appointments.status = 'booked'
            AND schedule_slots.end_at > NOW()
        `;
    }

    if (filters.type === 'history') {
        query += `
            AND (
                appointments.status IN ('completed', 'cancelled')
                OR schedule_slots.end_at <= NOW()
            )
        `;
        query += ' ORDER BY schedule_slots.start_at DESC';
    } else {
        query += ' ORDER BY schedule_slots.start_at ASC';
    }

    return rows(query, parameters, connection);
};

export async function detail(id, userId, connection) {
    return (
        await rows(
            select +
                `
                    WHERE appointments.id = ?
                        AND appointments.user_id = ?
                `,
            [id, userId],
            connection
        )
    )[0];
}

export async function upcoming(userId) {
    return (
        await rows(
            select +
                `
                    WHERE appointments.user_id = ?
                        AND appointments.status = 'booked'
                        AND schedule_slots.start_at > NOW()
                    ORDER BY schedule_slots.start_at
                    LIMIT 1
                `,
            [userId]
        )
    )[0];
}

export async function doctorService(id, connection) {
    return (
        await rows(
            `
                SELECT
                    doctor_services.*,
                    doctors.is_active AS doctor_active,
                    services.is_active AS service_active,
                    services.price,
                    services.duration_minutes
                FROM doctor_services
                    JOIN doctors ON doctors.id = doctor_services.doctor_id
                    JOIN services ON services.id = doctor_services.service_id
                WHERE doctor_services.id = ?
                FOR SHARE
            `,
            [id],
            connection
        )
    )[0];
}

export async function lockSlot(id, connection) {
    return (
        await rows(
            `
                SELECT
                    *,
                    start_at <= NOW() AS in_past,
                    TIMESTAMPDIFF(SECOND, start_at, end_at) AS duration_seconds
                FROM schedule_slots
                WHERE id = ?
                FOR UPDATE
            `,
            [id],
            connection
        )
    )[0];
}

export const occupied = (id, connection) =>
    rows(
        `
            SELECT
                id
            FROM appointments
            WHERE slot_id = ?
                AND status IN ('booked', 'completed')
        `,
        [id],
        connection
    );

export const conflicts = (id, slot, connection) =>
    rows(
        `
            SELECT
                appointments.id
            FROM appointments
                JOIN schedule_slots ON schedule_slots.id = appointments.slot_id
            WHERE appointments.user_id = ?
                AND appointments.status = 'booked'
                AND schedule_slots.start_at < ?
                AND schedule_slots.end_at > ?
        `,
        [id, slot.end_at, slot.start_at],
        connection
    );

export const insert = (userId, data, price, connection) =>
    rows(
        `
            INSERT INTO appointments (
                    user_id,
                    doctor_service_id,
                    slot_id,
                    patient_name,
                    patient_phone,
                    comment,
                    price_at_booking,
                    consent_at
                )
            VALUES
                (?, ?, ?, ?, ?, ?, ?, NOW())
        `,
        [
            userId,
            data.doctorServiceId,
            data.slotId,
            data.patientName,
            data.patientPhone,
            data.comment ?? null,
            price
        ],
        connection
    );

export const cancel = (id, connection) =>
    rows(
        `
            UPDATE appointments
            SET
                status = 'cancelled',
                cancelled_at = NOW()
            WHERE id = ?
        `,
        [id],
        connection
    );

export const transferConflicts = (guest, target, connection) =>
    rows(
        `
            SELECT
                guest_appointments.id
            FROM appointments AS guest_appointments
                JOIN schedule_slots AS guest_schedule_slots ON guest_schedule_slots.id = guest_appointments.slot_id
                JOIN appointments AS account_appointments ON account_appointments.user_id = ?
                AND account_appointments.status = 'booked'
                JOIN schedule_slots AS account_schedule_slots ON account_schedule_slots.id = account_appointments.slot_id
            WHERE guest_appointments.user_id = ?
                AND guest_appointments.status = 'booked'
                AND guest_schedule_slots.start_at < account_schedule_slots.end_at
                AND guest_schedule_slots.end_at > account_schedule_slots.start_at
            LIMIT 1
        `,
        [target, guest],
        connection
    );

export const transfer = (guest, target, connection) =>
    rows(
        `
            UPDATE appointments
            SET
                user_id = ?
            WHERE user_id = ?
        `,
        [target, guest],
        connection
    );

export const appointmentsRepository = {
    list,
    detail,
    upcoming,
    doctorService,
    lockSlot,
    occupied,
    conflicts,
    insert,
    cancel,
    transferConflicts,
    transfer
};
