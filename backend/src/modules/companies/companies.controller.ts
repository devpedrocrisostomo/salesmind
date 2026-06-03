import { Request, Response } from 'express';
import { companiesService } from './companies.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(2),
  segment: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().url().optional(),
  planId: z.string().optional(),
});

export class CompaniesController {
  async findAll(req: AuthRequest, res: Response) {
    const companies = await companiesService.findAll(req.user!);
    res.json({ success: true, data: companies });
  }

  async findById(req: AuthRequest, res: Response) {
    const company = await companiesService.findById(req.params.id, req.user!);
    res.json({ success: true, data: company });
  }

  async create(req: AuthRequest, res: Response) {
    const data = createSchema.parse(req.body);
    const company = await companiesService.create(data);
    res.status(201).json({ success: true, data: company });
  }

  async update(req: AuthRequest, res: Response) {
    const company = await companiesService.update(req.params.id, req.body, req.user!);
    res.json({ success: true, data: company });
  }

  async delete(req: AuthRequest, res: Response) {
    await companiesService.delete(req.params.id);
    res.json({ success: true, message: 'Empresa excluída com sucesso' });
  }

  async getStats(req: AuthRequest, res: Response) {
    const companyId = req.user!.role === 'ADMIN' ? req.params.id : req.user!.companyId!;
    const stats = await companiesService.getStats(companyId);
    res.json({ success: true, data: stats });
  }
}

export const companiesController = new CompaniesController();
