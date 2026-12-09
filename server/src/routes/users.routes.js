import { Router } from 'express';
import { usersController } from '../controllers/users.controller.js';
import { auth, registered } from '../middlewares/auth.middleware.js';

export const usersRouter = Router();

usersRouter.use(auth);

usersRouter.get('/me', usersController.profile);

usersRouter.patch('/me', registered, usersController.update);
