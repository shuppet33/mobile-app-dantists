import { Router } from 'express';
import { catalogController } from '../controllers/catalog.controller.js';

export const specializationsRouter = Router();

specializationsRouter.get('/', catalogController.specializations);
