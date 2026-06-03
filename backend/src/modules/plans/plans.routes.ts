import { Router } from 'express';
import { plansController } from './plans.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const plansRouter = Router();

plansRouter.get('/', plansController.findAll.bind(plansController));
plansRouter.get('/:id', plansController.findById.bind(plansController));
plansRouter.post('/', authenticate, authorize('ADMIN'), plansController.create.bind(plansController));
plansRouter.put('/:id', authenticate, authorize('ADMIN'), plansController.update.bind(plansController));
plansRouter.post('/subscribe', authenticate, plansController.subscribe.bind(plansController));
