import { Request, Response } from 'express';
import { metricsService } from './metrics.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class MetricsController {
  async getDashboard(req: AuthRequest, res: Response) {
    const data = await metricsService.getDashboard(req.user!, req.query.companyId as string);
    res.json({ success: true, data });
  }
}

export const metricsController = new MetricsController();
