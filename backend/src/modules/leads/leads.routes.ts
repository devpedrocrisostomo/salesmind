import { Router } from 'express';
import { leadsController } from './leads.controller';
import { authenticate } from '../../middlewares/auth.middleware';

export const leadsRouter = Router();
leadsRouter.use(authenticate);

leadsRouter.get('/', leadsController.findAll.bind(leadsController));
leadsRouter.get('/kanban', leadsController.getKanban.bind(leadsController));
leadsRouter.get('/:id', leadsController.findById.bind(leadsController));
leadsRouter.post('/', leadsController.create.bind(leadsController));
leadsRouter.put('/:id', leadsController.update.bind(leadsController));
leadsRouter.patch('/:id/status', leadsController.updateStatus.bind(leadsController));
leadsRouter.delete('/:id', leadsController.delete.bind(leadsController));
