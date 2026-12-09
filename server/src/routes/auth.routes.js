import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { auth, optionalAuth, registered } from '../middlewares/auth.middleware.js';
import { rateLimit } from '../middlewares/rateLimit.middleware.js';

export const authRouter = Router();

authRouter.post('/guest', rateLimit, optionalAuth, authController.guest);

authRouter.post('/register', rateLimit, optionalAuth, authController.register);

authRouter.post('/login', rateLimit, optionalAuth, authController.login);

authRouter.get('/session', auth, authController.session);

authRouter.post('/logout', auth, registered, authController.logout);

authRouter.patch('/password', rateLimit, auth, registered, authController.changePassword);
