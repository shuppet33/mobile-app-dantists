import { Router } from 'express';
import { catalogController } from '../controllers/catalog.controller.js';

export const doctorsRouter = Router();

doctorsRouter.get('/', catalogController.doctors);

doctorsRouter.get('/:id', catalogController.doctor);

doctorsRouter.get('/:id/services', catalogController.doctorServices);

doctorsRouter.get('/:id/availability', catalogController.availability);

doctorsRouter.get('/:id/slots', catalogController.slots);
