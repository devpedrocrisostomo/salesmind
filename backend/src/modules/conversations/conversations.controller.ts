import { Request, Response } from 'express';
import { conversationsService } from './conversations.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { z } from 'zod';

export class ConversationsController {
  async findAll(req: AuthRequest, res: Response) {
    const { status, search, page, limit } = req.query;
    const data = await conversationsService.findAll(req.user!, {
      status: status as string,
      search: search as string,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 20,
    });
    res.json({ success: true, data });
  }

  async findById(req: AuthRequest, res: Response) {
    const data = await conversationsService.findById(req.params.id, req.user!);
    res.json({ success: true, data });
  }

  async sendMessage(req: AuthRequest, res: Response) {
    const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
    const data = await conversationsService.sendMessage(req.params.id, content, {
      ...req.user!,
      id: req.user!.id,
    });
    res.status(201).json({ success: true, data });
  }

  async transferToHuman(req: AuthRequest, res: Response) {
    const { userId } = z.object({ userId: z.string() }).parse(req.body);
    const data = await conversationsService.transferToHuman(req.params.id, userId, req.user!);
    res.json({ success: true, data });
  }

  async returnToAI(req: AuthRequest, res: Response) {
    const data = await conversationsService.returnToAI(req.params.id, req.user!);
    res.json({ success: true, data });
  }

  async close(req: AuthRequest, res: Response) {
    const data = await conversationsService.close(req.params.id, req.user!);
    res.json({ success: true, data });
  }

  async addTag(req: AuthRequest, res: Response) {
    const { tag } = z.object({ tag: z.string().min(1) }).parse(req.body);
    const data = await conversationsService.addTag(req.params.id, tag, req.user!);
    res.json({ success: true, data });
  }
}

export const conversationsController = new ConversationsController();
