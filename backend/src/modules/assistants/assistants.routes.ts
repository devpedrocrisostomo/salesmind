import { Router } from 'express';
import { assistantsController } from './assistants.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const assistantsRouter = Router();

assistantsRouter.use(authenticate);

assistantsRouter.get('/', assistantsController.findAll.bind(assistantsController));
assistantsRouter.get('/:id', assistantsController.findById.bind(assistantsController));
assistantsRouter.post('/', authorize('ADMIN', 'COMPANY'), assistantsController.create.bind(assistantsController));
assistantsRouter.put('/:id', authorize('ADMIN', 'COMPANY'), assistantsController.update.bind(assistantsController));
assistantsRouter.delete('/:id', authorize('ADMIN', 'COMPANY'), assistantsController.delete.bind(assistantsController));
assistantsRouter.post('/:id/test', assistantsController.test.bind(assistantsController));
