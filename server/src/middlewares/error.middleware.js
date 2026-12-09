export function errorHandler(error, request, response, next) {
    if (response.headersSent) return next(error);

    let status = error.status || 500;

    let code = error.code || 'INTERNAL_ERROR';

    let message = error.message;

    if (error.type === 'entity.parse.failed') {
        status = 400;

        code = 'VALIDATION_ERROR';

        message = 'Некорректный JSON';
    } else if (error.type === 'entity.too.large') {
        status = 400;

        code = 'VALIDATION_ERROR';

        message = 'Слишком большой запрос';
    } else if (code === 'ER_DUP_ENTRY') {
        status = 409;

        code = 'PHONE_ALREADY_EXISTS';

        message = 'Телефон уже используется';
    } else if (['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(code)) {
        status = 409;

        code = 'REQUEST_CONFLICT';

        message = 'Повторите запрос';
    }

    if (status >= 500) {
        code = status === 503 ? 'SERVICE_UNAVAILABLE' : 'INTERNAL_ERROR';

        message = 'Сервис временно недоступен';
    }

    response.status(status).json({
        success: false,
        error: {
            code,
            message,
            ...(error.details
                ? {
                      details: error.details
                  }
                : {})
        }
    });
}
