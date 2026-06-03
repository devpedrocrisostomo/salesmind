import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../../shared/database/prisma';
import {
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  AppError,
} from '../../utils/errors';
import { emailService } from '../../services/email.service';
import { logger } from '../../utils/logger';

export class AuthService {
  private generateTokens(userId: string, email: string, role: string, companyId: string | null) {
    const payload = { id: userId, email, role, companyId };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    } as jwt.SignOptions);

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    } as jwt.SignOptions);

    return { accessToken, refreshToken };
  }

  async register(data: {
    name: string;
    email: string;
    password: string;
    companyName?: string;
  }) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new ConflictError('E-mail já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    let companyId: string | null = null;

    if (data.companyName) {
      const slug = data.companyName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const starterPlan = await prisma.plan.findFirst({ where: { name: 'Starter' } });

      const company = await prisma.company.create({
        data: {
          name: data.companyName,
          slug: `${slug}-${Date.now()}`,
          planId: starterPlan?.id,
        },
      });

      if (starterPlan) {
        await prisma.subscription.create({
          data: {
            companyId: company.id,
            planId: starterPlan.id,
            status: 'ACTIVE',
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days trial
          },
        });
      }

      companyId = company.id;
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.companyName ? 'COMPANY' : 'OPERATOR',
        companyId,
      },
    });

    const { accessToken, refreshToken } = this.generateTokens(
      user.id,
      user.email,
      user.role,
      user.companyId,
    );

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'User',
        entityId: user.id,
        userId: user.id,
        companyId: user.companyId,
        metadata: { email: user.email },
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string, ipAddress?: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    const { accessToken, refreshToken } = this.generateTokens(
      user.id,
      user.email,
      user.role,
      user.companyId,
    );

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLoginAt: new Date() },
    });

    await prisma.auditLog.create({
      data: {
        action: 'LOGIN',
        entity: 'User',
        entityId: user.id,
        userId: user.id,
        companyId: user.companyId,
        ipAddress,
        metadata: { email: user.email },
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
        avatar: user.avatar,
        company: user.company
          ? { id: user.company.id, name: user.company.name, logo: user.company.logo }
          : null,
      },
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    await prisma.auditLog.create({
      data: {
        action: 'LOGOUT',
        entity: 'User',
        entityId: userId,
        userId,
      },
    });
  }

  async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as {
        id: string;
        email: string;
        role: string;
        companyId: string | null;
      };

      const user = await prisma.user.findUnique({ where: { id: decoded.id } });

      if (!user || user.refreshToken !== token || !user.isActive) {
        throw new UnauthorizedError('Refresh token inválido');
      }

      const { accessToken, refreshToken } = this.generateTokens(
        user.id,
        user.email,
        user.role,
        user.companyId,
      );

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken },
      });

      return { accessToken, refreshToken };
    } catch (error) {
      throw new UnauthorizedError('Refresh token inválido ou expirado');
    }
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });

    // Always return success to prevent email enumeration
    if (!user) return;

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    try {
      await emailService.sendPasswordReset(user.email, user.name, resetUrl);
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
    }
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      throw new AppError('Token inválido ou expirado', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        refreshToken: null,
      },
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('Usuário não encontrado');

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) throw new UnauthorizedError('Senha atual incorreta');

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword, refreshToken: null },
    });

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'User',
        entityId: userId,
        userId,
        metadata: { field: 'password' },
      },
    });
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { company: { include: { subscription: { include: { plan: true } } } } },
    });

    if (!user) throw new NotFoundError('Usuário não encontrado');

    const { password, refreshToken, resetToken, resetTokenExpiry, ...safeUser } = user;
    return safeUser;
  }
}

export const authService = new AuthService();
