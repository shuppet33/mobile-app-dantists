import express from 'express';
import cors from 'cors';
import { health } from './repositories/database.repository.js';
import { authRouter } from './routes/auth.routes.js';
import { usersRouter } from './routes/users.routes.js';
import { doctorsRouter } from './routes/doctors.routes.js';
import { servicesRouter } from './routes/services.routes.js';
import { specializationsRouter } from './routes/specializations.routes.js';
import { appointmentsRouter } from './routes/appointments.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { fail, ok } from './utils/http.js';

export const app = express();

app.disable('x-powered-by');

app.use(cors({
    origin: '*'
}));

app.use(
    express.json({
        limit: '16kb'
    })
);

app.get('/api/health', async (request, response) => {
    try {
        await health();
    } catch {
        fail(503, 'SERVICE_UNAVAILABLE', 'База данных недоступна');
    }

    ok(response, {
        server: 'online',
        database: 'connected'
    });
});

app.use('/api/auth', authRouter);

app.use('/api/users', usersRouter);

app.use('/api/doctors', doctorsRouter);

app.use('/api/services', servicesRouter);

app.use('/api/specializations', specializationsRouter);

app.use('/api/appointments', appointmentsRouter);

app.use(() => fail(404, 'NOT_FOUND', 'Маршрут не найден'));

app.use(errorHandler);
