export function iso(value) {
    return value
        ? String(value).replace(' ', 'T') + (process.env.CLINIC_UTC_OFFSET || '+03:00')
        : null;
}

export function user(row, profile = false) {
    const result = {
        id: row.id,
        fullName: row.full_name,
        phone: row.phone,
        isGuest: Boolean(row.is_guest)
    };

    if (profile) {
        result.createdAt = iso(row.created_at);
    }

    return result;
}

export const service = row => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    durationMinutes: row.duration_minutes,
    ...(row.doctor_service_id
        ? {
              doctorServiceId: row.doctor_service_id
          }
        : {})
});

export const doctor = row => ({
    id: row.id,
    fullName: row.full_name,
    description: row.description,
    careerStartYear: row.career_start_year,
    experienceYears: Math.max(
        0,
        Number(
            new Intl.DateTimeFormat('en', {
                timeZone: process.env.CLINIC_TIMEZONE || 'Europe/Moscow',
                year: 'numeric'
            }).format(new Date())
        ) - row.career_start_year
    ),
    photoUrl: row.photo_url,
    officeNumber: row.office_number,
    specialization: {
        id: row.specialization_id,
        name: row.specialization_name
    }
});

export const slot = row => ({
    id: row.id,
    doctorId: row.doctor_id,
    startAt: iso(row.start_at),
    endAt: iso(row.end_at),
    available: Boolean(row.available)
});

export const appointment = row => ({
    id: row.id,
    status: row.status,
    patientName: row.patient_name,
    patientPhone: row.patient_phone,
    comment: row.comment,
    priceAtBooking: Number(row.price_at_booking),
    doctor: {
        id: row.doctor_id,
        fullName: row.full_name,
        specialization: row.specialization_name,
        photoUrl: row.photo_url,
        officeNumber: row.office_number
    },
    service: {
        id: row.service_id,
        doctorServiceId: row.doctor_service_id,
        name: row.service_name,
        durationMinutes: row.duration_minutes
    },
    slot: {
        id: row.slot_id,
        startAt: iso(row.start_at),
        endAt: iso(row.end_at)
    },
    createdAt: iso(row.created_at),
    cancelledAt: iso(row.cancelled_at)
});

export const formatters = {
    iso,
    user,
    service,
    doctor,
    slot,
    appointment
};
