import { prisma } from '../../shared/database/prisma';

export class PlansService {
  async findAll() {
    return prisma.plan.findMany({ where: { isActive: true }, orderBy: { price: 'asc' } });
  }

  async findById(id: string) {
    return prisma.plan.findUnique({ where: { id }, include: { _count: { select: { subscriptions: true } } } });
  }

  async create(data: { name: string; description?: string; price: number; maxAssistants: number; maxMessages: number; maxCompanyUsers: number; features: string[] }) {
    return prisma.plan.create({ data });
  }

  async update(id: string, data: Partial<{ name: string; price: number; maxAssistants: number; maxMessages: number; features: string[]; isActive: boolean }>) {
    return prisma.plan.update({ where: { id }, data });
  }

  async subscribe(companyId: string, planId: string) {
    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new Error('Plano não encontrado');

    return prisma.subscription.upsert({
      where: { companyId },
      create: { companyId, planId, status: 'ACTIVE', expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      update: { planId, status: 'ACTIVE', expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      include: { plan: true },
    });
  }
}

export const plansService = new PlansService();
