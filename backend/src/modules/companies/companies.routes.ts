import { Router } from 'express';
import { companiesController } from './companies.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const companiesRouter = Router();

companiesRouter.use(authenticate);

companiesRouter.get('/', companiesController.findAll.bind(companiesController));
companiesRouter.get('/:id', companiesController.findById.bind(companiesController));
companiesRouter.get('/:id/stats', companiesController.getStats.bind(companiesController));
companiesRouter.post('/', authorize('ADMIN'), companiesController.create.bind(companiesController));
companiesRouter.put('/:id', authorize('ADMIN', 'COMPANY'), companiesController.update.bind(companiesController));
companiesRouter.delete('/:id', authorize('ADMIN'), companiesController.delete.bind(companiesController));
