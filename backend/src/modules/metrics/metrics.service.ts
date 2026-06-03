import { prisma } from '../../shared/database/prisma';
import { NotFoundError } from '../../utils/errors';
import { UserRole } from '@prisma/client';

export class MetricsService {
  async getDashboard(user: { role: UserRole; companyId: string | null }, companyId?: string) {
    const targetCompanyId = user.role === 'ADMIN' ? (companyId || undefined) : user.companyId!;

    const where = targetCompanyId ? { companyId: targetCompanyId } : {};
    const convWhere = targetCompanyId ? { companyId: targetCompanyId } : {};

    const [
      totalConvs,
      activeConvs,
      closedConvs,
      totalMessages,
      totalLeads,
      metrics30Days,
    ] = await Promise.all([
      prisma.conversation.count({ where: convWhere }),
      prisma.conversation.count({ where: { ...convWhere, status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      prisma.conversation.count({ where: { ...convWhere, status: 'CLOSED' } }),
      prisma.message.count({ where: { conversation: convWhere } }),
      prisma.lead.count({ where }),
      prisma.metric.findMany({
        where: {
          ...where,
          date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        orderBy: { date: 'asc' },
      }),
    ]);

    // Previous period for growth comparison
    const prevPeriodMessages = await prisma.message.count({
      where: {
        conversation: convWhere,
        sentAt: {
          gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    });

    const totalTokens = metrics30Days.reduce((sum, m) => sum + m.totalTokens, 0);
    const totalCost = metrics30Days.reduce((sum, m) => sum + m.openAiCost, 0);
    const totalConversions = metrics30Days.reduce((sum, m) => sum + m.conversions, 0);

    return {
      cards: {
        totalConversations: totalConvs,
        activeConversations: activeConvs,
        closedConversations: closedConvs,
        totalMessages,
        totalLeads,
        totalTokens,
        totalCost: parseFloat(totalCost.toFixed(4)),
        totalConversions,
        messageGrowth: prevPeriodMessages > 0
          ? parseFloat((((totalMessages - prevPeriodMessages) / prevPeriodMessages) * 100).toFixed(1))
          : 0,
      },
      charts: {
        daily: metrics30Days,
      },
    };
  }

  async getTokenUsage(companyId: string, days: number = 30) {
    return prisma.metric.findMany({
      where: {
        companyId,
        date: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
      },
      orderBy: { date: 'asc' },
      select: { date: true, totalTokens: true, openAiCost: true },
    });
  }
}

export const metricsService = new MetricsService();
