import { Request, Response } from 'express';
import { knowledgeService, upload } from './knowledge.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

export class KnowledgeController {
  async findAll(req: AuthRequest, res: Response) {
    const data = await knowledgeService.findAll(req.params.assistantId, req.user!);
    res.json({ success: true, data });
  }

  async addText(req: AuthRequest, res: Response) {
    const schema = z.object({ title: z.string().min(1), content: z.string().min(10) });
    const data = schema.parse(req.body);
    const result = await knowledgeService.addText(req.params.assistantId, data, req.user!);
    res.status(201).json({ success: true, data: result });
  }

  async addFAQ(req: AuthRequest, res: Response) {
    const schema = z.object({
      title: z.string().min(1),
      question: z.string().min(1),
      answer: z.string().min(1),
    });
    const data = schema.parse(req.body);
    const result = await knowledgeService.addFAQ(req.params.assistantId, data, req.user!);
    res.status(201).json({ success: true, data: result });
  }

  async addUrl(req: AuthRequest, res: Response) {
    const schema = z.object({ title: z.string().min(1), url: z.string().url() });
    const data = schema.parse(req.body);
    const result = await knowledgeService.addFromUrl(req.params.assistantId, data, req.user!);
    res.status(201).json({ success: true, data: result });
  }

  async addFile(req: AuthRequest, res: Response) {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Nenhum arquivo enviado' });
      return;
    }
    const { title } = z.object({ title: z.string().min(1) }).parse(req.body);
    const result = await knowledgeService.addFromFile(
      req.params.assistantId,
      req.file,
      title,
      req.user!,
    );
    res.status(201).json({ success: true, data: result });
  }

  async delete(req: AuthRequest, res: Response) {
    await knowledgeService.delete(req.params.id, req.user!);
    res.json({ success: true, message: 'Conhecimento removido com sucesso' });
  }
}

export const knowledgeController = new KnowledgeController();
