export interface Message {
  id: string;
  content: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  sentAt: string;
  timestamp?: string;
}

export interface Conversation {
  id: string;
  leadName: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
  isAiActive: boolean;
  assignedToId?: string | null;
  assignedToName?: string | null;
  tags: string[];
  lastMessageAt: string;
  lastMessage: string;
  messages: Message[];
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  source: string;
  status: 'NEW_LEAD' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST';
  notes?: string | null;
  tags: string[];
  score?: number;
  createdAt: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  type: 'TEXT' | 'PDF' | 'DOCX' | 'FAQ' | 'URL';
  content: string;
  chunks?: number;
  updatedAt?: string;
}

export interface Assistant {
  id: string;
  name: string;
  avatar: string;
  description: string;
  systemPrompt: string;
  prompt?: string;
  temperature: number;
  model: string;
  isActive: boolean;
  knowledgeBase: KnowledgeItem[];
}

export interface Automation {
  id: string;
  name: string;
  description: string;
  trigger: string;
  triggerType: 'KEYWORD' | 'REGEX' | 'FIRST_MESSAGE' | 'NO_RESPONSE';
  triggerValue: string;
  actions: string[];
  actionType: 'SEND_MESSAGE' | 'TRANSFER_HUMAN' | 'ADD_TAG' | 'CLOSE_CONVERSATION' | 'ADD_LEAD' | 'CHANGE_LEAD_STATUS' | 'ASSIGN_TAG' | 'NOTIFY_OPERATOR';
  actionValue: string;
  isActive: boolean;
  priority: number;
  executionCount: number;
  lastExecutedAt?: string | null;
}

export const initialMetrics = {
  totalConversations: 184,
  activeConversations: 24,
  closedConversations: 160,
  totalMessages: 4820,
  totalLeads: 85,
  openaiCost: 6.84,
  avgResponseMs: 1250,
  dailyMetrics: [
    { date: '26/05', messages: 450, cost: 0.58, conversions: 8, leads: 12 },
    { date: '27/05', messages: 520, cost: 0.72, conversions: 11, leads: 14 },
    { date: '28/05', messages: 610, cost: 0.89, conversions: 15, leads: 18 },
    { date: '29/05', messages: 580, cost: 0.81, conversions: 12, leads: 15 },
    { date: '30/05', messages: 320, cost: 0.45, conversions: 6, leads: 8 },
    { date: '31/05', messages: 240, cost: 0.32, conversions: 4, leads: 5 },
    { date: '01/06', messages: 680, cost: 0.95, conversions: 19, leads: 21 },
    { date: '02/06', messages: 780, cost: 1.12, conversions: 24, leads: 25 },
  ],
};

export const initialConversations: Conversation[] = [
  {
    id: 'conv-1',
    leadName: 'João Silva',
    customerName: 'João Silva',
    customerPhone: '+55 11 98765-4321',
    customerEmail: 'joao.silva@email.com',
    status: 'OPEN',
    isAiActive: true,
    tags: ['Dúvida Preço', 'Interesse Cardio'],
    lastMessageAt: '19:10',
    lastMessage: 'Sim, aceitamos Unimed! ✅ Trabalhamos com Unimed, Amil...',
    messages: [
      { id: 'm1-1', role: 'USER', content: 'Olá, gostaria de saber sobre as consultas.', sentAt: '2026-06-02T19:01:00.000Z', timestamp: '19:01' },
      { id: 'm1-2', role: 'ASSISTANT', content: '👋 Olá João! Terei prazer em ajudá-lo. Oferecemos consultas cardiológicas com especialistas renomados. Nossa consulta particular custa R$ 350,00 e aceitamos os principais convênios. Gostaria de agendar uma consulta?', sentAt: '2026-06-02T19:02:00.000Z', timestamp: '19:02' },
      { id: 'm1-3', role: 'USER', content: 'Vocês aceitam o convênio da Unimed?', sentAt: '2026-06-02T19:09:00.000Z', timestamp: '19:09' },
      { id: 'm1-4', role: 'ASSISTANT', content: 'Sim, aceitamos Unimed! ✅ Trabalhamos com Unimed, Amil, Bradesco Saúde, SulAmérica e outros. Para agendamento pelo convênio, precisamos do número da sua carteirinha. Quer que eu agende para você?', sentAt: '2026-06-02T19:10:00.000Z', timestamp: '19:10' }
    ]
  },
  {
    id: 'conv-2',
    leadName: 'Maria Oliveira',
    customerName: 'Maria Oliveira',
    customerPhone: '+55 11 91234-5678',
    customerEmail: 'maria.oliveira@email.com',
    status: 'IN_PROGRESS',
    isAiActive: false,
    assignedToId: 'user-op',
    assignedToName: 'Ana Operadora',
    tags: ['Urgente', 'Agendamento'],
    lastMessageAt: '18:55',
    lastMessage: 'Perfeito, esse horário serve sim! Muito obrigada.',
    messages: [
      { id: 'm2-1', role: 'USER', content: 'Preciso agendar uma consulta com urgência para amanhã, é possível?', sentAt: '2026-06-02T18:50:00.000Z', timestamp: '18:50' },
      { id: 'm2-2', role: 'ASSISTANT', content: 'Entendo a urgência! Vou transferir você para nossa equipe de agendamento imediatamente. Um momento...', sentAt: '2026-06-02T18:51:00.000Z', timestamp: '18:51' },
      { id: 'm2-3', role: 'SYSTEM', content: 'Assistência de IA desativada. Conversa transferida para Ana Operadora.', sentAt: '2026-06-02T18:51:05.000Z', timestamp: '18:51' },
      { id: 'm2-4', role: 'ASSISTANT', content: 'Olá, Maria! Sou a Ana. Estou verificando um encaixe para você amanhã às 09h30 com o Dr. Carlos. Fica bom para você?', sentAt: '2026-06-02T18:53:00.000Z', timestamp: '18:53' },
      { id: 'm2-5', role: 'USER', content: 'Perfeito, esse horário serve sim! Muito obrigada.', sentAt: '2026-06-02T18:55:00.000Z', timestamp: '18:55' }
    ]
  },
  {
    id: 'conv-3',
    leadName: 'Pedro Souza',
    customerName: 'Pedro Souza',
    customerPhone: '+55 11 95555-5555',
    customerEmail: null,
    status: 'CLOSED',
    isAiActive: true,
    tags: ['Localização'],
    lastMessageAt: '17:30',
    lastMessage: 'Perfeito, era só isso mesmo, obrigado!',
    messages: [
      { id: 'm3-1', role: 'USER', content: 'Qual é o endereço da clínica de vocês?', sentAt: '2026-06-02T17:28:00.000Z', timestamp: '17:28' },
      { id: 'm3-2', role: 'ASSISTANT', content: '📍 Estamos localizados na Av. Paulista, 1000 - Bela Vista - São Paulo/SP\n\n⏰ Nosso horário de funcionamento é:\n• Segunda a Sexta: 8h às 18h\n• Sábado: 8h às 12h\n\nPosso ajudar com mais alguma informação?', sentAt: '2026-06-02T17:29:00.000Z', timestamp: '17:29' },
      { id: 'm3-3', role: 'USER', content: 'Perfeito, era só isso mesmo, obrigado!', sentAt: '2026-06-02T17:30:00.000Z', timestamp: '17:30' }
    ]
  },
  {
    id: 'conv-4',
    leadName: 'Carlos Santos',
    customerName: 'Carlos Santos',
    customerPhone: '+55 21 99999-8888',
    customerEmail: 'carlos.santos@email.com',
    status: 'OPEN',
    isAiActive: true,
    tags: ['Primeiro Contato'],
    lastMessageAt: '19:15',
    lastMessage: '👋 Olá! Bem-vindo(a) à Clínica do Coração!',
    messages: [
      { id: 'm4-1', role: 'USER', content: 'Olá', sentAt: '2026-06-02T19:14:50.000Z', timestamp: '19:14' },
      { id: 'm4-2', role: 'ASSISTANT', content: '👋 Olá! Bem-vindo(a) à Clínica do Coração!\n\nSou a Stella, sua assistente virtual. Como posso te ajudar hoje?\n\n1️⃣ Informações de exames\n2️⃣ Especialidades e Convênios\n3️⃣ Endereço e Horários\n4️⃣ Falar com atendente humano', sentAt: '2026-06-02T19:15:00.000Z', timestamp: '19:15' }
    ]
  },
  {
    id: 'conv-5',
    leadName: 'Fernanda Costa',
    customerName: 'Fernanda Costa',
    customerPhone: '+55 11 94444-4444',
    customerEmail: 'fernanda.costa@email.com',
    status: 'OPEN',
    isAiActive: true,
    tags: ['Exame', 'Retorno'],
    lastMessageAt: '16:42',
    lastMessage: 'Preciso fazer um ecocardiograma, como funciona?',
    messages: [
      { id: 'm5-1', role: 'USER', content: 'Preciso fazer um ecocardiograma, como funciona?', sentAt: '2026-06-02T16:42:00.000Z', timestamp: '16:42' },
      { id: 'm5-2', role: 'ASSISTANT', content: 'Olá, Fernanda! O Ecocardiograma é um exame ultrassonográfico do coração. É indolor, não requer preparo especial e dura em média 30 minutos. 💙\n\nNosso valor particular é R$ 450,00. Aceitamos os principais convênios. Gostaria de agendar?', sentAt: '2026-06-02T16:43:00.000Z', timestamp: '16:43' }
    ]
  }
];

export const initialLeads: Lead[] = [
  {
    id: 'lead-1',
    name: 'João Silva',
    phone: '+55 11 98765-4321',
    email: 'joao.silva@email.com',
    source: 'WhatsApp',
    status: 'CONTACTED',
    score: 72,
    notes: 'Interessado em consulta particular de cardiologia. Solicitou preços e confirmou que aceitamos Unimed.',
    tags: ['Consulta', 'Cardio'],
    createdAt: '2026-06-02T19:01:00.000Z'
  },
  {
    id: 'lead-2',
    name: 'Maria Oliveira',
    phone: '+55 11 91234-5678',
    email: 'maria.oliveira@email.com',
    source: 'WhatsApp',
    status: 'QUALIFIED',
    score: 91,
    notes: 'Agendamento em andamento para encaixe amanhã às 09h30.',
    tags: ['Urgente', 'Encaixe'],
    createdAt: '2026-06-02T18:50:00.000Z'
  },
  {
    id: 'lead-3',
    name: 'Carlos Santos',
    phone: '+55 21 99999-8888',
    email: 'carlos.santos@email.com',
    source: 'WhatsApp',
    status: 'NEW_LEAD',
    score: 35,
    notes: 'Primeiro contato realizado hoje às 19:14h.',
    tags: ['Triagem'],
    createdAt: '2026-06-02T19:14:50.000Z'
  },
  {
    id: 'lead-4',
    name: 'Ana Lima',
    phone: '+55 11 97777-7777',
    email: 'ana.lima@email.com',
    source: 'WhatsApp',
    status: 'CONVERTED',
    score: 95,
    notes: 'Consulta realizada com sucesso em 28/05/2026. Paciente muito satisfeito.',
    tags: ['Retorno Pendente'],
    createdAt: '2026-05-25T14:30:00.000Z'
  },
  {
    id: 'lead-5',
    name: 'Roberto Alves',
    phone: '+55 11 98888-8888',
    email: null,
    source: 'Site',
    status: 'NEW_LEAD',
    score: 58,
    notes: 'Preencheu formulário de contato do site com interesse em check-up executivo.',
    tags: ['Site', 'Check-up'],
    createdAt: '2026-06-01T10:00:00.000Z'
  },
  {
    id: 'lead-6',
    name: 'Fernanda Costa',
    phone: '+55 11 94444-4444',
    email: 'fernanda.costa@email.com',
    source: 'WhatsApp',
    status: 'CONTACTED',
    score: 63,
    notes: 'Interessada em ecocardiograma. Solicitou informações sobre preparo e valores.',
    tags: ['Exame', 'Ecocardiograma'],
    createdAt: '2026-06-02T16:42:00.000Z'
  },
  {
    id: 'lead-7',
    name: 'Ricardo Mendes',
    phone: '+55 11 93333-3333',
    email: null,
    source: 'Indicação',
    status: 'LOST',
    score: 20,
    notes: 'Cliente não respondeu após 3 tentativas de contato.',
    tags: ['Inativo'],
    createdAt: '2026-05-20T09:00:00.000Z'
  }
];

export const initialAssistants: Assistant[] = [
  {
    id: 'assistant-stella',
    name: 'Stella',
    avatar: '🤖',
    description: 'Assistente virtual principal para atendimento clínico e triagem',
    systemPrompt: `Você é Stella, assistente virtual da Clínica do Coração.
Responda de forma profissional, acolhedora e empática.
Você pode ajudar com:
- Informações sobre consultas e especialidades
- Agendamento de consultas (transfira para humano quando solicitado)
- Dúvidas sobre convênios aceitos
- Localização e horários da clínica

IMPORTANTE:
- Nunca forneça diagnósticos médicos
- Para urgências, oriente o paciente a ligar 192 (SAMU)
- Seja sempre cordial e paciente`,
    prompt: '',
    temperature: 0.7,
    model: 'gpt-4o-mini',
    isActive: true,
    knowledgeBase: [
      {
        id: 'kb-1',
        title: 'Informações Gerais da Clínica',
        type: 'TEXT',
        content: 'Endereço: Av. Paulista, 1000 - São Paulo/SP\nHorário: Seg-Sex 8h-18h | Sáb 8h-12h',
        chunks: 12,
        updatedAt: '02/06/2026'
      },
      {
        id: 'kb-2',
        title: 'Convênios Aceitos',
        type: 'TEXT',
        content: 'Unimed, Amil, Bradesco Saúde, SulAmérica, Porto Seguro',
        chunks: 8,
        updatedAt: '01/06/2026'
      },
      {
        id: 'kb-3',
        title: 'FAQ - Perguntas Frequentes',
        type: 'FAQ',
        content: 'Perguntas e respostas frequentes sobre a clínica',
        chunks: 24,
        updatedAt: '28/05/2026'
      }
    ]
  },
  {
    id: 'assistant-max',
    name: 'Max',
    avatar: '💼',
    description: 'Assistente de vendas e captação de leads qualificados',
    systemPrompt: `Você é Max, assistente de vendas da Clínica do Coração.
Seu objetivo é qualificar leads e gerar agendamentos.
Identifique a necessidade do paciente e ofereça a solução ideal.`,
    prompt: '',
    temperature: 0.8,
    model: 'gpt-4o',
    isActive: false,
    knowledgeBase: [
      {
        id: 'kb-4',
        title: 'Tabela de Preços',
        type: 'TEXT',
        content: 'Consulta: R$350 | Eco: R$450 | Holter: R$280',
        chunks: 6,
        updatedAt: '30/05/2026'
      }
    ]
  }
];

export const initialAutomations: Automation[] = [
  {
    id: 'auto-1',
    name: 'Boas-vindas ao Primeiro Contato',
    description: 'Envia mensagem de boas-vindas quando o cliente inicia uma conversa pela primeira vez',
    trigger: 'NEW_CONVERSATION',
    triggerType: 'FIRST_MESSAGE',
    triggerValue: '*',
    actions: ['SEND_MESSAGE'],
    actionType: 'SEND_MESSAGE',
    actionValue: 'Olá! Bem-vindo à Clínica do Coração! 🏥',
    isActive: true,
    priority: 1,
    executionCount: 342,
    lastExecutedAt: 'Hoje às 19:14'
  },
  {
    id: 'auto-2',
    name: 'Detecção de Interesse: Preços',
    description: 'Detecta menção a valores e responde automaticamente com tabela de preços',
    trigger: 'KEYWORD',
    triggerType: 'KEYWORD',
    triggerValue: 'preço|valor|quanto custa|custo',
    actions: ['SEND_MESSAGE', 'ASSIGN_TAG'],
    actionType: 'SEND_MESSAGE',
    actionValue: 'Tabela de valores da clínica...',
    isActive: true,
    priority: 10,
    executionCount: 87,
    lastExecutedAt: 'Hoje às 18:22'
  },
  {
    id: 'auto-3',
    name: 'Transferência para Humano',
    description: 'Transfere para operador quando o cliente solicita atendente humano ou agendamento',
    trigger: 'KEYWORD',
    triggerType: 'KEYWORD',
    triggerValue: 'agendar|humano|atendente|falar com pessoa',
    actions: ['NOTIFY_OPERATOR', 'CHANGE_LEAD_STATUS'],
    actionType: 'TRANSFER_HUMAN',
    actionValue: 'Transferindo para recepção...',
    isActive: true,
    priority: 20,
    executionCount: 156,
    lastExecutedAt: 'Hoje às 18:51'
  },
  {
    id: 'auto-4',
    name: 'Follow-up: Sem Resposta (24h)',
    description: 'Reativa leads que não responderam há mais de 24 horas',
    trigger: 'NO_RESPONSE',
    triggerType: 'NO_RESPONSE',
    triggerValue: '24h',
    actions: ['SEND_MESSAGE'],
    actionType: 'SEND_MESSAGE',
    actionValue: 'Olá! Ficamos sem resposta... podemos ajudar? 😊',
    isActive: false,
    priority: 5,
    executionCount: 23,
    lastExecutedAt: 'Ontem às 10:00'
  }
];
