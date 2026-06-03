import { Response } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { usersService } from './users.service';
import { createUserSchema, updateUserSchema } from './users.schema';

export class UsersController {
  async findAll(req: AuthRequest, res: Response) {
    const users = await usersService.findAll(req.user!);
    res.json({ success: true, data: users });
  }

  async findById(req: AuthRequest, res: Response) {
    const user = await usersService.findById(req.params.id, req.user!);
    res.json({ success: true, data: user });
  }

  async create(req: AuthRequest, res: Response) {
    const data = createUserSchema.parse(req.body);
    const user = await usersService.create(data, req.user!);
    res.status(201).json({ success: true, data: user });
  }

  async update(req: AuthRequest, res: Response) {
    const data = updateUserSchema.parse(req.body);
    const user = await usersService.update(req.params.id, data, req.user!);
    res.json({ success: true, data: user });
  }

  async delete(req: AuthRequest, res: Response) {
    await usersService.delete(req.params.id, req.user!);
    res.json({ success: true, message: 'Usuário excluído com sucesso' });
  }
}

export const usersController = new UsersController();
