import { prisma } from '../../shared/database/prisma';
import { ragService } from '../../services/rag.service';
import { NotFoundError, ForbiddenError, AppError } from '../../utils/errors';
import { UserRole } from '@prisma/client';

export class AssistantsService {
  private assertAccess(assistantCompanyId: string, user: { role: UserRole; companyId: string | null }) {
    if (user.role !== 'ADMIN' && user.companyId !== assistantCompanyId) {
      throw new ForbiddenError();
    }
  }

  async findAll(user: { role: UserRole; companyId: string | null }) {
    const where = user.role === 'ADMIN' ? {} : { companyId: user.companyId! };
    return prisma.assistant.findMany({
      where,
      include: {
        company: { select: { name: true } },
        _count: { select: { knowledgeBases: true, conversations: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, user: { role: UserRole; companyId: string | null }) {
    const assistant = await prisma.assistant.findUnique({
      where: { id },
      include: {
        knowledgeBases: { orderBy: [{ chunkIndex: 'asc' }, { createdAt: 'desc' }], where: { chunkIndex: 0 } },
        _count: { select: { conversations: true } },
      },
    });
    if (!assistant) throw new NotFoundError('Assistente não encontrado');
    this.assertAccess(assistant.companyId, user);
    return assistant;
  }

  async create(
    data: { name: string; description?: string; prompt: string; temperature?: number; model?: string; maxTokens?: number },
    user: { role: UserRole; companyId: string | null },
  ) {
    const companyId = user.companyId;
    if (!companyId) throw new ForbiddenError('Usuário não associado a uma empresa');

    // Check plan limits
    const subscription = await prisma.subscription.findUnique({
      where: { companyId },
      include: { plan: true },
    });

    if (subscription?.plan.maxAssistants !== -1) {
      const count = await prisma.assistant.count({ where: { companyId } });
      if (subscription && count >= subscription.plan.maxAssistants) {
        throw new AppError(
          `Limite de assistentes atingido para seu plano (${subscription.plan.maxAssistants}). Faça upgrade para adicionar mais.`,
          403,
        );
      }
    }

    return prisma.assistant.create({
      data: { ...data, companyId },
      include: { _count: { select: { knowledgeBases: true } } },
    });
  }

  async update(
    id: string,
    data: Partial<{ name: string; description: string; prompt: string; temperature: number; model: string; maxTokens: number; isActive: boolean }>,
    user: { role: UserRole; companyId: string | null },
  ) {
    const assistant = await prisma.assistant.findUnique({ where: { id } });
    if (!assistant) throw new NotFoundError('Assistente não encontrado');
    this.assertAccess(assistant.companyId, user);
    return prisma.assistant.update({ where: { id }, data });
  }

  async delete(id: string, user: { role: UserRole; companyId: string | null }) {
    const assistant = await prisma.assistant.findUnique({ where: { id } });
    if (!assistant) throw new NotFoundError('Assistente não encontrado');
    this.assertAccess(assistant.companyId, user);
    return prisma.assistant.delete({ where: { id } });
  }

  async testAssistant(id: string, message: string, user: { role: UserRole; companyId: string | null }) {
    const assistant = await prisma.assistant.findUnique({ where: { id } });
    if (!assistant) throw new NotFoundError('Assistente não encontrado');
    this.assertAccess(assistant.companyId, user);

    const response = await ragService.generateResponse({
      assistantId: id,
      userMessage: message,
      conversationHistory: [],
    });

    return response;
  }
}

export const assistantsService = new AssistantsService();
