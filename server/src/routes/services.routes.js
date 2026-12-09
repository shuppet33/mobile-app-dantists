import { Router } from 'express';
import { catalogController } from '../controllers/catalog.controller.js';

export const servicesRouter = Router();

servicesRouter.get('/', catalogController.services);

servicesRouter.get('/:id', catalogController.detailService);
