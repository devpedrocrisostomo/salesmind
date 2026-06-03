import { Router } from 'express';
import { automationsController } from './automations.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const automationsRouter = Router();
automationsRouter.use(authenticate);
automationsRouter.get('/', automationsController.findAll.bind(automationsController));
automationsRouter.post('/', authorize('ADMIN', 'COMPANY'), automationsController.create.bind(automationsController));
automationsRouter.put('/:id', authorize('ADMIN', 'COMPANY'), automationsController.update.bind(automationsController));
automationsRouter.delete('/:id', authorize('ADMIN', 'COMPANY'), automationsController.delete.bind(automationsController));
