import { authService } from '../services/auth.service.js';
import { apiSchemas } from '../schemas/api.schemas.js';
import { ok, validate } from '../utils/http.js';

export const authController = {
    guest: async (request, response) =>
        ok(response, await authService.guest(request), request.auth ? 200 : 201),

    register: async (request, response) =>
        ok(response, await authService.register(request, validate(apiSchemas.register, request.body)), 201),

    login: async (request, response) =>
        ok(response, await authService.login(request, validate(apiSchemas.login, request.body))),

    session: (request, response) => ok(response, authService.session(request)),

    logout: async (request, response) => ok(response, await authService.logout(request)),

    changePassword: async (request, response) =>
        ok(
            response,
            await authService.changePassword(request, validate(apiSchemas.changePassword, request.body))
        )
};
