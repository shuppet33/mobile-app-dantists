import { catalogService } from '../services/catalog.service.js';
import { apiSchemas } from '../schemas/api.schemas.js';
import { ok, validate } from '../utils/http.js';

export const catalogController = {
    specializations: async (request, response) =>
        ok(response, await catalogService.specializations()),

    doctors: async (request, response) =>
        ok(response, await catalogService.doctors(validate(apiSchemas.doctorQuery, request.query))),

    services: async (request, response) =>
        ok(response, await catalogService.services(validate(apiSchemas.serviceQuery, request.query))),

    doctor: async (request, response) =>
        ok(response, await catalogService.doctor(validate(apiSchemas.id, request.params.id))),

    detailService: async (request, response) =>
        ok(response, await catalogService.service(validate(apiSchemas.id, request.params.id))),

    doctorServices: async (request, response) =>
        ok(response, await catalogService.doctorServices(validate(apiSchemas.id, request.params.id))),

    slots: async (request, response) =>
        ok(
            response,
            await catalogService.slots(
                validate(apiSchemas.id, request.params.id),
                validate(apiSchemas.slotsQuery, request.query)
            )
        ),

    availability: async (request, response) =>
        ok(
            response,
            await catalogService.availability(
                validate(apiSchemas.id, request.params.id),
                validate(apiSchemas.availabilityQuery, request.query)
            )
        )
};
