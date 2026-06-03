import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { logger } from '../../utils/logger';

async function seed() {
  logger.info('🌱 Starting database seed...');

  // ─── Plans ────────────────────────────────────────────────────────────────
  const starterPlan = await prisma.plan.upsert({
    where: { id: 'plan-starter' },
    update: {},
    create: {
      id: 'plan-starter',
      name: 'Starter',
      description: 'Ideal para pequenas empresas começando com IA',
      price: 97,
      maxAssistants: 1,
      maxMessages: 500,
      maxCompanyUsers: 2,
      features: ['1 Assistente IA', '500 mensagens/mês', 'Suporte por email'],
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { id: 'plan-pro' },
    update: {},
    create: {
      id: 'plan-pro',
      name: 'Pro',
      description: 'Para empresas em crescimento',
      price: 297,
      maxAssistants: 5,
      maxMessages: 5000,
      maxCompanyUsers: 10,
      features: [
        '5 Assistentes IA',
        '5.000 mensagens/mês',
        'RAG avançado',
        'CRM integrado',
        'Suporte prioritário',
      ],
    },
  });

  const enterprisePlan = await prisma.plan.upsert({
    where: { id: 'plan-enterprise' },
    update: {},
    create: {
      id: 'plan-enterprise',
      name: 'Enterprise',
      description: 'Solução completa sem limites',
      price: 997,
      maxAssistants: -1,
      maxMessages: -1,
      maxCompanyUsers: -1,
      features: [
        'Assistentes ilimitados',
        'Mensagens ilimitadas',
        'API personalizada',
        'SLA garantido',
        'Suporte dedicado 24/7',
        'Integração personalizada',
      ],
    },
  });

  logger.info('✅ Plans created');

  // ─── Admin User ───────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@salesmind.com.br' },
    update: {},
    create: {
      name: 'Admin SalesMind',
      email: 'admin@salesmind.com.br',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  logger.info('✅ Admin user created');

  // ─── Demo Company ─────────────────────────────────────────────────────────
  const demoCompany = await prisma.company.upsert({
    where: { slug: 'clinica-coracao' },
    update: {},
    create: {
      name: 'Clínica do Coração',
      slug: 'clinica-coracao',
      segment: 'Saúde',
      whatsapp: '+5511999999999',
      email: 'contato@clinicacoracao.com.br',
      planId: proPlan.id,
    },
  });

  // Company owner
  const ownerPassword = await bcrypt.hash('Demo@123456', 12);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@clinicacoracao.com.br' },
    update: {},
    create: {
      name: 'Dr. Carlos Silva',
      email: 'owner@clinicacoracao.com.br',
      password: ownerPassword,
      role: 'COMPANY',
      companyId: demoCompany.id,
    },
  });

  const operatorPassword = await bcrypt.hash('Demo@123456', 12);
  await prisma.user.upsert({
    where: { email: 'operator@clinicacoracao.com.br' },
    update: {},
    create: {
      name: 'Ana Operadora',
      email: 'operator@clinicacoracao.com.br',
      password: operatorPassword,
      role: 'OPERATOR',
      companyId: demoCompany.id,
    },
  });

  // Subscription
  await prisma.subscription.upsert({
    where: { companyId: demoCompany.id },
    update: {},
    create: {
      companyId: demoCompany.id,
      planId: proPlan.id,
      status: 'ACTIVE',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  logger.info('✅ Demo company created');

  // ─── Demo Assistant ───────────────────────────────────────────────────────
  const stellaAssistant = await prisma.assistant.upsert({
    where: { id: 'assistant-stella' },
    update: {},
    create: {
      id: 'assistant-stella',
      name: 'Stella',
      description: 'Assistente virtual da Clínica do Coração',
      prompt: `Você é Stella, assistente virtual da Clínica do Coração.
Responda de forma profissional, acolhedora e empática.
Você pode ajudar com:
- Informações sobre consultas e especialidades
- Agendamento de consultas (transfira para humano)
- Dúvidas sobre convênios aceitos
- Localização e horários da clínica
- Orientações gerais de saúde

IMPORTANTE:
- Nunca forneça diagnósticos médicos
- Para urgências, oriente o paciente a ligar 192 (SAMU)
- Seja sempre cordial e paciente
- Use linguagem simples e clara`,
      temperature: 0.7,
      model: 'gpt-4o-mini',
      companyId: demoCompany.id,
    },
  });

  // Knowledge Base
  await prisma.knowledgeBase.createMany({
    skipDuplicates: true,
    data: [
      {
        id: 'kb-001',
        title: 'Informações Gerais da Clínica',
        type: 'TEXT',
        content: `A Clínica do Coração é especializada em cardiologia e medicina preventiva.
Endereço: Av. Paulista, 1000 - São Paulo/SP
Horário: Segunda a Sexta, 8h às 18h | Sábado, 8h às 12h
Telefone: (11) 3000-0000
WhatsApp: (11) 99999-9999
Email: contato@clinicacoracao.com.br

Especialidades:
- Cardiologia
- Ecocardiografia
- Holter e MAPA
- Check-up Cardíaco
- Medicina Preventiva`,
        embedding: [],
        isProcessed: true,
        assistantId: stellaAssistant.id,
      },
      {
        id: 'kb-002',
        title: 'Convênios Aceitos',
        type: 'TEXT',
        content: `Convênios aceitos pela Clínica do Coração:
- Unimed
- Amil
- Bradesco Saúde
- SulAmérica
- Porto Seguro Saúde
- Hapvida
- NotreDame Intermédica
- Particular (cartão de crédito, débito e PIX)`,
        embedding: [],
        isProcessed: true,
        assistantId: stellaAssistant.id,
      },
      {
        id: 'kb-003',
        title: 'FAQ - Perguntas Frequentes',
        type: 'FAQ',
        content: `P: Como agendar uma consulta?
R: Você pode agendar pelo WhatsApp, telefone (11) 3000-0000 ou presencialmente. Nossa equipe também pode te atender aqui!

P: Quanto custa uma consulta particular?
R: A consulta de cardiologia particular custa R$ 350,00. Aceitamos todas as formas de pagamento.

P: Preciso de encaminhamento médico?
R: Para consulta particular, não é necessário. Para convênios, depende do plano. Verifique com sua operadora.

P: Quanto tempo dura a consulta?
R: Em média 40 minutos para primeira consulta e 20 minutos para retorno.`,
        embedding: [],
        isProcessed: true,
        assistantId: stellaAssistant.id,
      },
    ],
  });

  logger.info('✅ Assistant and knowledge base created');

  // ─── Demo Automations ─────────────────────────────────────────────────────
  await prisma.automation.createMany({
    skipDuplicates: true,
    data: [
      {
        id: 'auto-001',
        name: 'Palavra-chave: Preço',
        triggerType: 'KEYWORD',
        triggerValue: 'preço|valor|quanto custa|price',
        actionType: 'SEND_MESSAGE',
        actionValue:
          'Nossa tabela de preços:\n💙 Consulta Cardiológica: R$ 350,00\n💙 Ecocardiograma: R$ 450,00\n💙 Holter 24h: R$ 280,00\n\nAceitamos convênios e particular. Posso agendar para você?',
        companyId: demoCompany.id,
        assistantId: stellaAssistant.id,
        priority: 10,
      },
      {
        id: 'auto-002',
        name: 'Palavra-chave: Agendar',
        triggerType: 'KEYWORD',
        triggerValue: 'agendar|agendamento|marcar|consulta|appointment',
        actionType: 'TRANSFER_HUMAN',
        actionValue: 'Transferindo para nossa equipe de agendamento...',
        companyId: demoCompany.id,
        assistantId: stellaAssistant.id,
        priority: 20,
      },
      {
        id: 'auto-003',
        name: 'Primeira mensagem - Boas-vindas',
        triggerType: 'FIRST_MESSAGE',
        triggerValue: '*',
        actionType: 'SEND_MESSAGE',
        actionValue:
          '👋 Olá! Bem-vindo(a) à Clínica do Coração!\n\nSou a Stella, sua assistente virtual. Como posso te ajudar hoje?\n\n1️⃣ Agendar consulta\n2️⃣ Informações sobre convênios\n3️⃣ Localização e horários\n4️⃣ Falar com atendente',
        companyId: demoCompany.id,
        assistantId: stellaAssistant.id,
        priority: 1,
      },
    ],
  });

  logger.info('✅ Automations created');

  // ─── Demo Conversations & Messages ────────────────────────────────────────
  const conversations = [
    {
      customerName: 'João Silva',
      customerPhone: '+5511987654321',
      status: 'OPEN' as const,
      isAiActive: true,
      messages: [
        { role: 'USER' as const, content: 'Olá, gostaria de saber sobre consultas' },
        {
          role: 'ASSISTANT' as const,
          content:
            '👋 Olá João! Terei prazer em ajudá-lo. Oferecemos consultas cardiológicas com especialistas renomados. Nossa consulta particular custa R$ 350,00 e aceitamos os principais convênios. Gostaria de agendar uma consulta?',
        },
        { role: 'USER' as const, content: 'Aceitam Unimed?' },
        {
          role: 'ASSISTANT' as const,
          content:
            'Sim, aceitamos Unimed! ✅ Trabalhamos com os principais convênios: Unimed, Amil, Bradesco Saúde, SulAmérica e outros. Para agendamento pelo convênio, precisamos do número da sua carteirinha. Posso agendar para você?',
        },
      ],
    },
    {
      customerName: 'Maria Oliveira',
      customerPhone: '+5511912345678',
      status: 'IN_PROGRESS' as const,
      isAiActive: false,
      assignedToId: owner.id,
      messages: [
        { role: 'USER' as const, content: 'Preciso agendar com urgência' },
        {
          role: 'ASSISTANT' as const,
          content:
            'Entendo a urgência! Vou transferir você para nossa equipe de agendamento imediatamente. Um momento...',
        },
        { role: 'USER' as const, content: 'Obrigada' },
      ],
    },
    {
      customerName: 'Pedro Souza',
      customerPhone: '+5511955555555',
      status: 'CLOSED' as const,
      isAiActive: true,
      messages: [
        { role: 'USER' as const, content: 'Qual o endereço da clínica?' },
        {
          role: 'ASSISTANT' as const,
          content:
            '📍 Estamos localizados na Av. Paulista, 1000 - São Paulo/SP\n\n⏰ Horários:\n• Segunda a Sexta: 8h às 18h\n• Sábado: 8h às 12h\n\nPosso ajudar com mais alguma coisa?',
        },
        { role: 'USER' as const, content: 'Perfeito, obrigado!' },
      ],
    },
  ];

  for (const conv of conversations) {
    const { messages, ...convData } = conv;
    const conversation = await prisma.conversation.create({
      data: {
        ...convData,
        companyId: demoCompany.id,
        assistantId: stellaAssistant.id,
        lastMessageAt: new Date(),
      },
    });

    await prisma.message.createMany({
      data: messages.map((msg) => ({
        ...msg,
        conversationId: conversation.id,
        tokensUsed: msg.role === 'ASSISTANT' ? Math.floor(msg.content.length / 4) : 0,
      })),
    });
  }

  logger.info('✅ Demo conversations created');

  // ─── Demo Leads ───────────────────────────────────────────────────────────
  await prisma.lead.createMany({
    skipDuplicates: true,
    data: [
      {
        id: 'lead-001',
        name: 'João Silva',
        phone: '+5511987654321',
        email: 'joao@email.com',
        source: 'WhatsApp',
        status: 'CONTACTED',
        companyId: demoCompany.id,
      },
      {
        id: 'lead-002',
        name: 'Maria Oliveira',
        phone: '+5511912345678',
        email: 'maria@email.com',
        source: 'WhatsApp',
        status: 'PROPOSAL',
        companyId: demoCompany.id,
      },
      {
        id: 'lead-003',
        name: 'Carlos Santos',
        phone: '+5511966666666',
        source: 'WhatsApp',
        status: 'NEW_LEAD',
        companyId: demoCompany.id,
      },
      {
        id: 'lead-004',
        name: 'Ana Lima',
        phone: '+5511977777777',
        email: 'ana@email.com',
        source: 'WhatsApp',
        status: 'CLOSED',
        companyId: demoCompany.id,
      },
      {
        id: 'lead-005',
        name: 'Roberto Alves',
        phone: '+5511988888888',
        source: 'WhatsApp',
        status: 'NEW_LEAD',
        companyId: demoCompany.id,
      },
    ],
  });

  logger.info('✅ Demo leads created');

  // ─── Demo Metrics ─────────────────────────────────────────────────────────
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    await prisma.metric.upsert({
      where: { companyId_date: { companyId: demoCompany.id, date } },
      update: {},
      create: {
        companyId: demoCompany.id,
        date,
        totalMessages: Math.floor(Math.random() * 150) + 20,
        totalTokens: Math.floor(Math.random() * 15000) + 1000,
        openAiCost: parseFloat((Math.random() * 2 + 0.1).toFixed(4)),
        avgResponseMs: Math.floor(Math.random() * 2000) + 500,
        conversions: Math.floor(Math.random() * 15),
        newLeads: Math.floor(Math.random() * 10),
        closedConvs: Math.floor(Math.random() * 20) + 5,
      },
    });
  }

  logger.info('✅ Demo metrics created');

  logger.info(`
╔════════════════════════════════════════════╗
║          ✅ Seed Completed!               ║
╠════════════════════════════════════════════╣
║  Admin:    admin@salesmind.com.br         ║
║  Password: Admin@123456                   ║
╠════════════════════════════════════════════╣
║  Demo:     owner@clinicacoracao.com.br    ║
║  Password: Demo@123456                   ║
╚════════════════════════════════════════════╝
  `);
}

seed()
  .catch((e) => {
    logger.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
