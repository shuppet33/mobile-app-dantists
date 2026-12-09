import { z as zod } from 'zod';

export const id = zod.coerce.number().int().positive().max(2147483647);

const name = zod.string().trim().min(2).max(150);

export const phone = zod
    .string()
    .max(40)
    .transform(value => {
        let digits = value.replace(/[\s()+-]/g, '');

        if (digits.length === 11 && digits.startsWith('8')) digits = '7' + digits.slice(1);

        return '+' + digits;
    })
    .pipe(zod.string().regex(/^\+[1-9]\d{9,14}$/, 'Некорректный номер телефона'));

const password = zod
    .string()
    .min(8)
    .refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Максимум 72 байта');

export const register = zod
    .object({
        fullName: name,
        phone,
        password
    })
    .strict();

export const login = zod
    .object({
        phone,
        password
    })
    .strict();

export const changePassword = zod
    .object({
        currentPassword: password,
        newPassword: password
    })
    .strict();

export const profile = zod
    .object({
        fullName: name.optional(),
        phone: phone.optional(),
        currentPassword: password.optional()
    })
    .strict()
    .refine(value => value.fullName !== undefined || value.phone !== undefined);

export const booking = zod
    .object({
        doctorServiceId: zod.number().int().positive(),
        slotId: zod.number().int().positive(),
        patientName: name,
        patientPhone: phone,
        comment: zod.string().max(1000).optional(),
        consent: zod.literal(true)
    })
    .strict();

const date = zod
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(value => {
        const parsedDate = new Date(value + 'T00:00:00Z');

        return (
            !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === value
        );
    }, 'Некорректная дата');

export const doctorQuery = zod
    .object({
        search: zod.string().trim().max(150).optional(),
        specializationId: id.optional(),
        serviceId: id.optional()
    })
    .strict();

export const serviceQuery = zod
    .object({
        search: zod.string().trim().max(150).optional(),
        specializationId: id.optional(),
        doctorId: id.optional()
    })
    .strict();

export const slotsQuery = zod
    .object({
        date,
        serviceId: id.optional()
    })
    .strict();

export const availabilityQuery = zod
    .object({
        from: date,
        to: date,
        serviceId: id.optional()
    })
    .strict()
    .refine(
        value =>
            value.from <= value.to &&
            (Date.parse(value.to) - Date.parse(value.from)) / 86400000 < 31,
        'Период должен быть от 1 до 31 дня'
    );

export const appointmentsQuery = zod
    .object({
        status: zod.enum(['booked', 'completed', 'cancelled']).optional(),
        type: zod.enum(['upcoming', 'history', 'all']).default('all')
    })
    .strict();

export const apiSchemas = {
    id,
    phone,
    register,
    login,
    changePassword,
    profile,
    booking,
    doctorQuery,
    serviceQuery,
    slotsQuery,
    availabilityQuery,
    appointmentsQuery
};
