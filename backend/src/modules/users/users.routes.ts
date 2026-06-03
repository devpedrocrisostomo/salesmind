import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

export const usersRouter = Router();

usersRouter.use(authenticate);

usersRouter.get('/', authorize('ADMIN', 'COMPANY'), usersController.findAll.bind(usersController));
usersRouter.get('/:id', usersController.findById.bind(usersController));
usersRouter.post('/', authorize('ADMIN', 'COMPANY'), usersController.create.bind(usersController));
usersRouter.put('/:id', usersController.update.bind(usersController));
usersRouter.delete('/:id', authorize('ADMIN', 'COMPANY'), usersController.delete.bind(usersController));
