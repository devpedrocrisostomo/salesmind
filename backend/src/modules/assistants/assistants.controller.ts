import { Request, Response } from 'express';
import { assistantsService } from './assistants.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  prompt: z.string().min(10),
  temperature: z.number().min(0).max(2).optional().default(0.7),
  model: z.string().optional().default('gpt-4o-mini'),
  maxTokens: z.number().optional().default(1000),
});

export class AssistantsController {
  async findAll(req: AuthRequest, res: Response) {
    const data = await assistantsService.findAll(req.user!);
    res.json({ success: true, data });
  }

  async findById(req: AuthRequest, res: Response) {
    const data = await assistantsService.findById(req.params.id, req.user!);
    res.json({ success: true, data });
  }

  async create(req: AuthRequest, res: Response) {
    const data = createSchema.parse(req.body);
    const assistant = await assistantsService.create(data, req.user!);
    res.status(201).json({ success: true, data: assistant });
  }

  async update(req: AuthRequest, res: Response) {
    const data = await assistantsService.update(req.params.id, req.body, req.user!);
    res.json({ success: true, data });
  }

  async delete(req: AuthRequest, res: Response) {
    await assistantsService.delete(req.params.id, req.user!);
    res.json({ success: true, message: 'Assistente excluído' });
  }

  async test(req: AuthRequest, res: Response) {
    const { message } = z.object({ message: z.string().min(1) }).parse(req.body);
    const result = await assistantsService.testAssistant(req.params.id, message, req.user!);
    res.json({ success: true, data: result });
  }
}

export const assistantsController = new AssistantsController();
