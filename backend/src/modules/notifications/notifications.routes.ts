import { Router } from 'express';
import { notificationsController } from './notifications.controller';
import { authenticate } from '../../middlewares/auth.middleware';

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);
notificationsRouter.get('/', notificationsController.findAll.bind(notificationsController));
notificationsRouter.get('/unread-count', notificationsController.getUnreadCount.bind(notificationsController));
notificationsRouter.patch('/:id/read', notificationsController.markAsRead.bind(notificationsController));
notificationsRouter.patch('/read-all', notificationsController.markAllAsRead.bind(notificationsController));
