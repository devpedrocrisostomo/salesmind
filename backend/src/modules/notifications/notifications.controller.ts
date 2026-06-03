import { Request, Response } from 'express';
import { notificationsService } from './notifications.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class NotificationsController {
  async findAll(req: AuthRequest, res: Response) {
    const data = await notificationsService.findAll(req.user!.id);
    res.json({ success: true, data });
  }
  async markAsRead(req: AuthRequest, res: Response) {
    await notificationsService.markAsRead(req.params.id, req.user!.id);
    res.json({ success: true });
  }
  async markAllAsRead(req: AuthRequest, res: Response) {
    await notificationsService.markAllAsRead(req.user!.id);
    res.json({ success: true });
  }
  async getUnreadCount(req: AuthRequest, res: Response) {
    const count = await notificationsService.getUnreadCount(req.user!.id);
    res.json({ success: true, data: { count } });
  }
}

export const notificationsController = new NotificationsController();
