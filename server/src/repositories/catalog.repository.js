import { rows } from './database.repository.js';

export const specializations = () =>
    rows(`
        SELECT
            id,
            name
        FROM specializations
        ORDER BY name
    `);

export const doctors = filters => {
    let query = `
        SELECT
            doctors.*,
            specializations.name AS specialization_name
        FROM doctors
        JOIN specializations ON specializations.id = doctors.specialization_id
    `;
    const parameters = [];

    if (filters.serviceId) {
        query += `
            JOIN doctor_services ON doctor_services.doctor_id = doctors.id
            JOIN services ON services.id = doctor_services.service_id
        `;
    }

    query += ' WHERE doctors.is_active = true';

    if (filters.specializationId) {
        query += ' AND doctors.specialization_id = ?';
        parameters.push(filters.specializationId);
    }

    if (filters.search) {
        query += ' AND (doctors.full_name LIKE ? OR specializations.name LIKE ?)';
        const search = '%' + filters.search + '%';
        parameters.push(search, search);
    }

    if (filters.serviceId) {
        query += ' AND services.id = ? AND services.is_active = true';
        parameters.push(filters.serviceId);
    }

    query += ' ORDER BY doctors.full_name';

    return rows(query, parameters);
};

export async function doctor(id) {
    return (
        await rows(
            `
                SELECT
                    doctors.*,
                    specializations.name AS specialization_name
                FROM doctors
                    JOIN specializations ON specializations.id = doctors.specialization_id
                WHERE doctors.id = ?
                    AND doctors.is_active = true
            `,
            [id]
        )
    )[0];
}

export const services = filters => {
    let query = `
        SELECT DISTINCT services.*
        FROM services
    `;
    const parameters = [];

    if (filters.doctorId || filters.specializationId) {
        query += `
            JOIN doctor_services ON doctor_services.service_id = services.id
            JOIN doctors ON doctors.id = doctor_services.doctor_id
        `;
    }

    query += ' WHERE services.is_active = true';

    if (filters.search) {
        query += ' AND services.name LIKE ?';
        parameters.push('%' + filters.search + '%');
    }

    if (filters.doctorId || filters.specializationId) {
        query += ' AND doctors.is_active = true';
    }

    if (filters.doctorId) {
        query += ' AND doctors.id = ?';
        parameters.push(filters.doctorId);
    }

    if (filters.specializationId) {
        query += ' AND doctors.specialization_id = ?';
        parameters.push(filters.specializationId);
    }

    query += ' ORDER BY services.name';

    return rows(query, parameters);
};

export const doctorServices = id =>
    rows(
        `
            SELECT
                services.*,
                doctor_services.id AS doctor_service_id
            FROM services
                JOIN doctor_services ON doctor_services.service_id = services.id
            WHERE doctor_services.doctor_id = ?
                AND services.is_active = true
            ORDER BY services.name
        `,
        [id]
    );

export async function service(id) {
    return (
        await rows(
            `
                SELECT
                    *
                FROM services
                WHERE id = ?
                    AND is_active = true
            `,
            [id]
        )
    )[0];
}

export const slots = (id, from, to, duration) => {
    const query = `
        SELECT
            schedule_slots.*,
            (
                appointments.id IS NULL
                AND TIMESTAMPDIFF(SECOND, schedule_slots.start_at, schedule_slots.end_at) >= ?
            ) AS available
        FROM schedule_slots
        LEFT JOIN appointments ON appointments.occupied_slot_id = schedule_slots.id
        WHERE schedule_slots.doctor_id = ?
            AND schedule_slots.is_active = true
            AND schedule_slots.start_at > NOW()
            AND schedule_slots.start_at >= ?
            AND schedule_slots.start_at < DATE_ADD(?, INTERVAL 1 DAY)
        ORDER BY schedule_slots.start_at
    `;
    const durationSeconds = duration * 60;

    return rows(query, [durationSeconds, id, from, to]);
};

export const catalogRepository = {
    specializations,
    doctors,
    doctor,
    services,
    doctorServices,
    service,
    slots
};
