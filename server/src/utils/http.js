export function fail(status, code, message) {
    const error = new Error(message);

    Object.assign(error, {
        status,
        code
    });

    throw error;
}

export const ok = (response, data, status = 200) =>
    response.status(status).json({
        success: true,
        data
    });

export function validate(schema, value) {
    const result = schema.safeParse(value);

    if (result.success) return result.data;

    const error = new Error('Проверьте введённые данные');

    Object.assign(error, {
        status: 400,
        code: 'VALIDATION_ERROR',
        details: result.error.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message
        }))
    });

    throw error;
}
