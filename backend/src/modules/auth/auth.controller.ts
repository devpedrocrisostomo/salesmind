import { Request, Response } from 'express';
import { authService } from './auth.service';
import { AuthRequest } from '../../middlewares/auth.middleware';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
} from './auth.schema';

export class AuthController {
  /**
   * @swagger
   * /auth/register:
   *   post:
   *     tags: [Auth]
   *     summary: Registrar novo usuário e empresa
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [name, email, password]
   *             properties:
   *               name: { type: string }
   *               email: { type: string }
   *               password: { type: string }
   *               companyName: { type: string }
   *     responses:
   *       201:
   *         description: Usuário criado com sucesso
   */
  async register(req: Request, res: Response) {
    const { body } = registerSchema.parse({ body: req.body });
    const result = await authService.register(body);
    res.status(201).json({ success: true, data: result });
  }

  /**
   * @swagger
   * /auth/login:
   *   post:
   *     tags: [Auth]
   *     summary: Login
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email: { type: string }
   *               password: { type: string }
   *     responses:
   *       200:
   *         description: Login realizado com sucesso
   */
  async login(req: Request, res: Response) {
    const { body } = loginSchema.parse({ body: req.body });
    const result = await authService.login(
      body.email,
      body.password,
      req.ip,
    );
    res.json({ success: true, data: result });
  }

  async logout(req: AuthRequest, res: Response) {
    await authService.logout(req.user!.id);
    res.json({ success: true, message: 'Logout realizado com sucesso' });
  }

  async refreshToken(req: Request, res: Response) {
    const { body } = refreshTokenSchema.parse({ body: req.body });
    const result = await authService.refreshToken(body.refreshToken);
    res.json({ success: true, data: result });
  }

  async forgotPassword(req: Request, res: Response) {
    const { body } = forgotPasswordSchema.parse({ body: req.body });
    await authService.forgotPassword(body.email);
    res.json({
      success: true,
      message: 'Se o e-mail estiver cadastrado, você receberá as instruções em breve.',
    });
  }

  async resetPassword(req: Request, res: Response) {
    const { body } = resetPasswordSchema.parse({ body: req.body });
    await authService.resetPassword(body.token, body.password);
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  }

  async changePassword(req: AuthRequest, res: Response) {
    const { body } = changePasswordSchema.parse({ body: req.body });
    await authService.changePassword(
      req.user!.id,
      body.currentPassword,
      body.newPassword,
    );
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  }

  async getMe(req: AuthRequest, res: Response) {
    const user = await authService.getMe(req.user!.id);
    res.json({ success: true, data: user });
  }
}

export const authController = new AuthController();
