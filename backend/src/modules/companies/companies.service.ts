import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ConflictError, ForbiddenError } from '../../utils/errors';
import { UserRole } from '@prisma/client';

export class CompaniesService {
  async findAll(user: { role: UserRole; companyId: string | null }) {
    if (user.role === 'ADMIN') {
      return prisma.company.findMany({
        include: {
          _count: { select: { users: true, assistants: true, conversations: true } },
          subscription: { include: { plan: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }
    return prisma.company.findMany({
      where: { id: user.companyId! },
      include: {
        _count: { select: { users: true, assistants: true, conversations: true } },
        subscription: { include: { plan: true } },
      },
    });
  }

  async findById(id: string, user: { role: UserRole; companyId: string | null }) {
    if (user.role !== 'ADMIN' && user.companyId !== id) {
      throw new ForbiddenError();
    }
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        users: { select: { id: true, name: true, email: true, role: true, isActive: true, avatar: true } },
        assistants: true,
        subscription: { include: { plan: true } },
        whatsappConfig: true,
        _count: { select: { conversations: true, leads: true } },
      },
    });
    if (!company) throw new NotFoundError('Empresa não encontrada');
    return company;
  }

  async create(data: {
    name: string;
    segment?: string;
    whatsapp?: string;
    email?: string;
    website?: string;
    planId?: string;
  }) {
    const slug = `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    return prisma.company.create({
      data: { ...data, slug },
      include: { subscription: { include: { plan: true } } },
    });
  }

  async update(
    id: string,
    data: Partial<{ name: string; segment: string; whatsapp: string; email: string; website: string; logo: string; isActive: boolean }>,
    user: { role: UserRole; companyId: string | null },
  ) {
    if (user.role !== 'ADMIN' && user.companyId !== id) throw new ForbiddenError();
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) throw new NotFoundError('Empresa não encontrada');
    return prisma.company.update({ where: { id }, data });
  }

  async delete(id: string) {
    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) throw new NotFoundError('Empresa não encontrada');
    return prisma.company.delete({ where: { id } });
  }

  async getStats(companyId: string) {
    const [totalConversations, activeConversations, closedConversations, totalMessages, totalLeads] =
      await Promise.all([
        prisma.conversation.count({ where: { companyId } }),
        prisma.conversation.count({ where: { companyId, status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
        prisma.conversation.count({ where: { companyId, status: 'CLOSED' } }),
        prisma.message.count({ where: { conversation: { companyId } } }),
        prisma.lead.count({ where: { companyId } }),
      ]);

    const recentMetrics = await prisma.metric.findMany({
      where: { companyId },
      orderBy: { date: 'desc' },
      take: 30,
    });

    return {
      totalConversations,
      activeConversations,
      closedConversations,
      totalMessages,
      totalLeads,
      metrics: recentMetrics,
    };
  }
}

export const companiesService = new CompaniesService();
