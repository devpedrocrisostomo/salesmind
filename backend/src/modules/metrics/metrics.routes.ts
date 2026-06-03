import { Router } from 'express';
import { metricsController } from './metrics.controller';
import { authenticate } from '../../middlewares/auth.middleware';

export const metricsRouter = Router();
metricsRouter.use(authenticate);
metricsRouter.get('/dashboard', metricsController.getDashboard.bind(metricsController));
