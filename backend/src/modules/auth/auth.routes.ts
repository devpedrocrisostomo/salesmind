import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { authRateLimiter } from '../../middlewares/rateLimit.middleware';

export const authRouter = Router();

authRouter.post('/register', authRateLimiter, authController.register.bind(authController));
authRouter.post('/login', authRateLimiter, authController.login.bind(authController));
authRouter.post('/logout', authenticate, authController.logout.bind(authController));
authRouter.post('/refresh-token', authController.refreshToken.bind(authController));
authRouter.post('/forgot-password', authRateLimiter, authController.forgotPassword.bind(authController));
authRouter.post('/reset-password', authController.resetPassword.bind(authController));
authRouter.put('/change-password', authenticate, authController.changePassword.bind(authController));
authRouter.get('/me', authenticate, authController.getMe.bind(authController));
