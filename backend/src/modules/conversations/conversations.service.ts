import { prisma } from '../../shared/database/prisma';
import { ragService } from '../../services/rag.service';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { ConversationStatus, UserRole } from '@prisma/client';
import { logger } from '../../utils/logger';

export class ConversationsService {
  private getCompanyFilter(user: { role: UserRole; companyId: string | null }) {
    return user.role === 'ADMIN' ? {} : { companyId: user.companyId! };
  }

  async findAll(
    user: { role: UserRole; companyId: string | null },
    filters: { status?: string; search?: string; page?: number; limit?: number },
  ) {
    const { status, search, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: any = { ...this.getCompanyFilter(user) };
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerPhone: { contains: search } },
      ];
    }

    const [conversations, total] = await Promise.all([
      prisma.conversation.findMany({
        where,
        include: {
          assistant: { select: { name: true, avatar: true } },
          assignedTo: { select: { name: true, avatar: true } },
          messages: { orderBy: { sentAt: 'desc' }, take: 1 },
          _count: { select: { messages: true } },
        },
        orderBy: { lastMessageAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.conversation.count({ where }),
    ]);

    return { conversations, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findById(id: string, user: { role: UserRole; companyId: string | null }) {
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: { orderBy: { sentAt: 'asc' } },
        assistant: true,
        assignedTo: { select: { id: true, name: true, avatar: true } },
        company: { select: { name: true } },
      },
    });
    if (!conversation) throw new NotFoundError('Conversa não encontrada');
    if (user.role !== 'ADMIN' && user.companyId !== conversation.companyId) {
      throw new ForbiddenError();
    }
    return conversation;
  }

  async sendMessage(
    conversationId: string,
    content: string,
    user: { role: UserRole; companyId: string | null; id: string },
  ) {
    const conversation = await this.findById(conversationId, user);

    // Save user message
    const userMessage = await prisma.message.create({
      data: {
        content,
        role: 'ASSISTANT', // Operator speaking
        conversationId,
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return userMessage;
  }

  async processIncoming(data: {
    companyId: string;
    customerPhone: string;
    customerName?: string;
    content: string;
    externalId?: string;
  }) {
    let conversation = await prisma.conversation.findFirst({
      where: {
        companyId: data.companyId,
        customerPhone: data.customerPhone,
        status: { in: ['OPEN', 'IN_PROGRESS'] },
      },
      include: {
        assistant: true,
        messages: { orderBy: { sentAt: 'asc' }, take: 20 },
      },
    });

    if (!conversation) {
      const assistant = await prisma.assistant.findFirst({
        where: { companyId: data.companyId, isActive: true },
      });

      conversation = await prisma.conversation.create({
        data: {
          companyId: data.companyId,
          customerPhone: data.customerPhone,
          customerName: data.customerName,
          assistantId: assistant?.id,
          lastMessageAt: new Date(),
        },
        include: {
          assistant: true,
          messages: { orderBy: { sentAt: 'asc' }, take: 20 },
        },
      });

      // Auto-create lead
      const existingLead = await prisma.lead.findFirst({
        where: { companyId: data.companyId, phone: data.customerPhone },
      });
      if (!existingLead) {
        await prisma.lead.create({
          data: {
            name: data.customerName || data.customerPhone,
            phone: data.customerPhone,
            source: 'WhatsApp',
            companyId: data.companyId,
          },
        });
      }
    }

    // Save incoming message
    await prisma.message.create({
      data: {
        content: data.content,
        role: 'USER',
        conversationId: conversation.id,
      },
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    });

    // Generate AI response if active
    if (conversation.isAiActive && conversation.assistant) {
      try {
        const history = conversation.messages.map((m) => ({
          role: m.role === 'USER' ? ('user' as const) : ('assistant' as const),
          content: m.content,
        }));

        const aiResponse = await ragService.generateResponse({
          assistantId: conversation.assistant.id,
          userMessage: data.content,
          conversationHistory: history,
        });

        const aiMessage = await prisma.message.create({
          data: {
            content: aiResponse.content,
            role: 'ASSISTANT',
            conversationId: conversation.id,
            tokensUsed: aiResponse.tokensUsed,
            cost: aiResponse.cost,
          },
        });

        // Update metrics
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        await prisma.metric.upsert({
          where: { companyId_date: { companyId: data.companyId, date: today } },
          create: {
            companyId: data.companyId,
            date: today,
            totalMessages: 2,
            totalTokens: aiResponse.tokensUsed,
            openAiCost: aiResponse.cost,
          },
          update: {
            totalMessages: { increment: 2 },
            totalTokens: { increment: aiResponse.tokensUsed },
            openAiCost: { increment: aiResponse.cost },
          },
        });

        return { conversation, aiMessage };
      } catch (error) {
        logger.error('Failed to generate AI response:', error);
      }
    }

    return { conversation, aiMessage: null };
  }

  async transferToHuman(
    id: string,
    userId: string,
    user: { role: UserRole; companyId: string | null },
  ) {
    const conversation = await this.findById(id, user);
    return prisma.conversation.update({
      where: { id },
      data: { isAiActive: false, assignedToId: userId, status: 'IN_PROGRESS' },
    });
  }

  async returnToAI(id: string, user: { role: UserRole; companyId: string | null }) {
    const conversation = await this.findById(id, user);
    return prisma.conversation.update({
      where: { id },
      data: { isAiActive: true, assignedToId: null },
    });
  }

  async close(id: string, user: { role: UserRole; companyId: string | null }) {
    const conversation = await this.findById(id, user);
    return prisma.conversation.update({
      where: { id },
      data: { status: 'CLOSED', closedAt: new Date() },
    });
  }

  async addTag(id: string, tag: string, user: { role: UserRole; companyId: string | null }) {
    const conversation = await this.findById(id, user);
    const tags = [...new Set([...conversation.tags, tag])];
    return prisma.conversation.update({ where: { id }, data: { tags } });
  }
}

export const conversationsService = new ConversationsService();
