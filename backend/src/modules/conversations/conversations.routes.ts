import { Router } from 'express';
import { conversationsController } from './conversations.controller';
import { authenticate } from '../../middlewares/auth.middleware';

export const conversationsRouter = Router();

conversationsRouter.use(authenticate);

conversationsRouter.get('/', conversationsController.findAll.bind(conversationsController));
conversationsRouter.get('/:id', conversationsController.findById.bind(conversationsController));
conversationsRouter.post('/:id/messages', conversationsController.sendMessage.bind(conversationsController));
conversationsRouter.post('/:id/transfer', conversationsController.transferToHuman.bind(conversationsController));
conversationsRouter.post('/:id/return-ai', conversationsController.returnToAI.bind(conversationsController));
conversationsRouter.post('/:id/close', conversationsController.close.bind(conversationsController));
conversationsRouter.post('/:id/tags', conversationsController.addTag.bind(conversationsController));
