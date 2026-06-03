import { Request, Response } from 'express';
import { leadsService } from './leads.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

export class LeadsController {
  async findAll(req: AuthRequest, res: Response) {
    const data = await leadsService.findAll(req.user!, { status: req.query.status as string, search: req.query.search as string });
    res.json({ success: true, data });
  }

  async findById(req: AuthRequest, res: Response) {
    const data = await leadsService.findById(req.params.id, req.user!);
    res.json({ success: true, data });
  }

  async create(req: AuthRequest, res: Response) {
    const data = createSchema.parse(req.body);
    const lead = await leadsService.create(data, req.user!.companyId!);
    res.status(201).json({ success: true, data: lead });
  }

  async update(req: AuthRequest, res: Response) {
    const data = await leadsService.update(req.params.id, req.body, req.user!);
    res.json({ success: true, data });
  }

  async updateStatus(req: AuthRequest, res: Response) {
    const { status } = z.object({ status: z.enum(['NEW_LEAD', 'CONTACTED', 'PROPOSAL', 'CLOSED', 'LOST']) }).parse(req.body);
    const data = await leadsService.updateStatus(req.params.id, status, req.user!);
    res.json({ success: true, data });
  }

  async delete(req: AuthRequest, res: Response) {
    await leadsService.delete(req.params.id, req.user!);
    res.json({ success: true, message: 'Lead removido' });
  }

  async getKanban(req: AuthRequest, res: Response) {
    const data = await leadsService.getKanban(req.user!);
    res.json({ success: true, data });
  }
}

export const leadsController = new LeadsController();
