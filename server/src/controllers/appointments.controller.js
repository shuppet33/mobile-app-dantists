import { appointmentsService } from '../services/appointments.service.js';
import { apiSchemas } from '../schemas/api.schemas.js';
import { ok, validate, fail } from '../utils/http.js';

export const appointmentsController = {
    create: async (request, response) => {
        if (request.body && request.body.consent !== true) fail(400, 'CONSENT_REQUIRED', 'Необходимо согласие на обработку данных');
    
        ok(
            response,
            await appointmentsService.create(request.auth.id, validate(apiSchemas.booking, request.body)),
            201
        );
    },

    list: async (request, response) =>
        ok(
            response,
            await appointmentsService.list(request.auth.id, validate(apiSchemas.appointmentsQuery, request.query))
        ),

    upcoming: async (request, response) =>
        ok(response, await appointmentsService.upcoming(request.auth.id)),

    detail: async (request, response) =>
        ok(response, await appointmentsService.detail(validate(apiSchemas.id, request.params.id), request.auth.id)),

    cancel: async (request, response) =>
        ok(response, await appointmentsService.cancel(validate(apiSchemas.id, request.params.id), request.auth.id))
};
