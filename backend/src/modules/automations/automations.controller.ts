import { Request, Response } from 'express';
import { automationsService } from './automations.service';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class AutomationsController {
  async findAll(req: AuthRequest, res: Response) {
    const data = await automationsService.findAll(req.user!);
    res.json({ success: true, data });
  }
  async create(req: AuthRequest, res: Response) {
    const data = await automationsService.create(req.body, req.user!);
    res.status(201).json({ success: true, data });
  }
  async update(req: AuthRequest, res: Response) {
    const data = await automationsService.update(req.params.id, req.body, req.user!);
    res.json({ success: true, data });
  }
  async delete(req: AuthRequest, res: Response) {
    await automationsService.delete(req.params.id, req.user!);
    res.json({ success: true, message: 'Automação removida' });
  }
}

export const automationsController = new AutomationsController();
