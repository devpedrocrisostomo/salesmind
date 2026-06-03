import { Router } from 'express';
import { webhooksController } from './webhooks.controller';

export const webhooksRouter = Router();

webhooksRouter.post('/:companyId/evolution', webhooksController.evolutionWebhook.bind(webhooksController));
webhooksRouter.get('/:companyId/meta', webhooksController.metaVerify.bind(webhooksController));
webhooksRouter.post('/:companyId/meta', webhooksController.metaWebhook.bind(webhooksController));
