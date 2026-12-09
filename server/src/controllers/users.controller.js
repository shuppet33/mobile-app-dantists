import { usersService } from '../services/users.service.js';
import { profile as schema } from '../schemas/api.schemas.js';
import { ok, validate } from '../utils/http.js';

export const usersController = {
    profile: async (request, response) =>
        ok(response, await usersService.profile(request.auth.id)),

    update: async (request, response) =>
        ok(response, await usersService.update(request.auth.id, validate(schema, request.body)))
};
