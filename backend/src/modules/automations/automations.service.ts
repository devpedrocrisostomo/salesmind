import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { UserRole } from '@prisma/client';

export class AutomationsService {
  private getFilter(user: { role: UserRole; companyId: string | null }) {
    return user.role === 'ADMIN' ? {} : { companyId: user.companyId! };
  }

  async findAll(user: { role: UserRole; companyId: string | null }) {
    return prisma.automation.findMany({
      where: this.getFilter(user),
      include: { assistant: { select: { name: true } } },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async create(
    data: { name: string; description?: string; triggerType: any; triggerValue: string; actionType: any; actionValue: string; priority?: number; assistantId?: string },
    user: { role: UserRole; companyId: string | null },
  ) {
    return prisma.automation.create({
      data: { ...data, companyId: user.companyId! },
    });
  }

  async update(id: string, data: any, user: { role: UserRole; companyId: string | null }) {
    const auto = await prisma.automation.findUnique({ where: { id } });
    if (!auto) throw new NotFoundError('Automação não encontrada');
    if (user.role !== 'ADMIN' && user.companyId !== auto.companyId) throw new ForbiddenError();
    return prisma.automation.update({ where: { id }, data });
  }

  async delete(id: string, user: { role: UserRole; companyId: string | null }) {
    const auto = await prisma.automation.findUnique({ where: { id } });
    if (!auto) throw new NotFoundError('Automação não encontrada');
    if (user.role !== 'ADMIN' && user.companyId !== auto.companyId) throw new ForbiddenError();
    return prisma.automation.delete({ where: { id } });
  }

  async checkTriggers(companyId: string, message: string): Promise<typeof import('@prisma/client').Prisma | null> {
    const automations = await prisma.automation.findMany({
      where: { companyId, isActive: true },
      orderBy: { priority: 'desc' },
    });

    for (const auto of automations) {
      if (auto.triggerType === 'KEYWORD') {
        const keywords = auto.triggerValue.split('|').map((k) => k.trim().toLowerCase());
        const msgLower = message.toLowerCase();
        if (keywords.some((k) => msgLower.includes(k))) return auto as any;
      } else if (auto.triggerType === 'REGEX') {
        const regex = new RegExp(auto.triggerValue, 'i');
        if (regex.test(message)) return auto as any;
      }
    }
    return null;
  }
}

export const automationsService = new AutomationsService();
