import { Router } from 'express';
import { knowledgeController } from './knowledge.controller';
import { upload } from './knowledge.service';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const knowledgeRouter = Router();

knowledgeRouter.use(authenticate);

knowledgeRouter.get('/:assistantId', knowledgeController.findAll.bind(knowledgeController));
knowledgeRouter.post('/:assistantId/text', authorize('ADMIN', 'COMPANY'), knowledgeController.addText.bind(knowledgeController));
knowledgeRouter.post('/:assistantId/faq', authorize('ADMIN', 'COMPANY'), knowledgeController.addFAQ.bind(knowledgeController));
knowledgeRouter.post('/:assistantId/url', authorize('ADMIN', 'COMPANY'), knowledgeController.addUrl.bind(knowledgeController));
knowledgeRouter.post('/:assistantId/file', authorize('ADMIN', 'COMPANY'), upload.single('file'), knowledgeController.addFile.bind(knowledgeController));
knowledgeRouter.delete('/:id', authorize('ADMIN', 'COMPANY'), knowledgeController.delete.bind(knowledgeController));
