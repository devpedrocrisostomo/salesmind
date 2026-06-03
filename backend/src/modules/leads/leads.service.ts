import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { LeadStatus, UserRole } from '@prisma/client';

export class LeadsService {
  private getFilter(user: { role: UserRole; companyId: string | null }) {
    return user.role === 'ADMIN' ? {} : { companyId: user.companyId! };
  }

  async findAll(user: { role: UserRole; companyId: string | null }, filters: { status?: string; search?: string }) {
    const { status, search } = filters;
    const where: any = { ...this.getFilter(user) };
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    return prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async findById(id: string, user: { role: UserRole; companyId: string | null }) {
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundError('Lead não encontrado');
    if (user.role !== 'ADMIN' && user.companyId !== lead.companyId) throw new ForbiddenError();
    return lead;
  }

  async create(data: { name: string; phone: string; email?: string; source?: string; notes?: string }, companyId: string) {
    return prisma.lead.create({ data: { ...data, companyId } });
  }

  async update(id: string, data: Partial<{ name: string; email: string; status: LeadStatus; notes: string; tags: string[] }>, user: { role: UserRole; companyId: string | null }) {
    const lead = await this.findById(id, user);
    return prisma.lead.update({ where: { id }, data });
  }

  async updateStatus(id: string, status: LeadStatus, user: { role: UserRole; companyId: string | null }) {
    await this.findById(id, user);
    return prisma.lead.update({ where: { id }, data: { status } });
  }

  async delete(id: string, user: { role: UserRole; companyId: string | null }) {
    await this.findById(id, user);
    return prisma.lead.delete({ where: { id } });
  }

  async getKanban(user: { role: UserRole; companyId: string | null }) {
    const where = this.getFilter(user);
    const leads = await prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' } });
    const kanban: Record<string, typeof leads> = {
      NEW_LEAD: [],
      CONTACTED: [],
      PROPOSAL: [],
      CLOSED: [],
      LOST: [],
    };
    for (const lead of leads) kanban[lead.status]?.push(lead);
    return kanban;
  }
}

export const leadsService = new LeadsService();
