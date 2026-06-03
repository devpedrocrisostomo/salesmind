import { Request, Response } from 'express';
import { plansService } from './plans.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

export class PlansController {
  async findAll(req: Request, res: Response) {
    const data = await plansService.findAll();
    res.json({ success: true, data });
  }
  async findById(req: Request, res: Response) {
    const data = await plansService.findById(req.params.id);
    res.json({ success: true, data });
  }
  async create(req: AuthRequest, res: Response) {
    const data = await plansService.create(req.body);
    res.status(201).json({ success: true, data });
  }
  async update(req: AuthRequest, res: Response) {
    const data = await plansService.update(req.params.id, req.body);
    res.json({ success: true, data });
  }
  async subscribe(req: AuthRequest, res: Response) {
    const { planId } = z.object({ planId: z.string() }).parse(req.body);
    const data = await plansService.subscribe(req.user!.companyId!, planId);
    res.json({ success: true, data });
  }
}

export const plansController = new PlansController();
