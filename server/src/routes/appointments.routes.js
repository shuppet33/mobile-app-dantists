import { Router } from 'express';
import { appointmentsController } from '../controllers/appointments.controller.js';
import { auth } from '../middlewares/auth.middleware.js';

export const appointmentsRouter = Router();

appointmentsRouter.use(auth);

appointmentsRouter.post('/', appointmentsController.create);

appointmentsRouter.get('/', appointmentsController.list);

appointmentsRouter.get('/upcoming', appointmentsController.upcoming);

appointmentsRouter.get('/:id', appointmentsController.detail);

appointmentsRouter.patch('/:id/cancel', appointmentsController.cancel);
