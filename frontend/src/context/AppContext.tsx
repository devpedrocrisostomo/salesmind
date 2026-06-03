import React, { createContext, useContext, useState } from 'react';
import {
  initialMetrics,
  initialConversations,
  initialLeads,
  initialAssistants,
  initialAutomations,
} from './mockData';
import type {
  Conversation,
  Lead,
  Assistant,
  Automation,
  Message,
  KnowledgeItem,
} from './mockData';

interface AppContextType {
  metrics: typeof initialMetrics;
  conversations: Conversation[];
  leads: Lead[];
  assistants: Assistant[];
  automations: Automation[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  sendMessage: (chatId: string, content: string) => void;
  toggleAi: (chatId: string) => void;
  assignChat: (chatId: string, operatorName: string | null) => void;
  closeChat: (chatId: string) => void;
  reopenChat: (chatId: string) => void;
  updateLeadStatus: (leadId: string, status: Lead['status']) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
  updateLeadNotes: (leadId: string, notes: string) => void;
  saveAssistant: (assistant: Assistant) => void;
  addAssistant: (assistant: Omit<Assistant, 'id' | 'knowledgeBase'>) => void;
  deleteAssistant: (assistantId: string) => void;
  addKnowledgeItem: (assistantId: string, item: Omit<KnowledgeItem, 'id'>) => void;
  deleteKnowledgeItem: (assistantId: string, itemId: string) => void;
  saveAutomation: (automation: Automation) => void;
  deleteAutomation: (automationId: string) => void;
  toggleAutomation: (automationId: string) => void;
  user: { name: string; email: string; company?: string; role: 'ADMIN' | 'COMPANY' | 'OPERATOR' } | null;
  currentView: 'landing' | 'login' | 'register' | 'app';
  setCurrentView: (view: 'landing' | 'login' | 'register' | 'app') => void;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [user, setUser] = useState<AppContextType['user']>(null);
  const [currentView, setCurrentView] = useState<AppContextType['currentView']>('landing');
  
  const [metrics, setMetrics] = useState(initialMetrics);
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [assistants, setAssistants] = useState<Assistant[]>(initialAssistants);
  const [automations, setAutomations] = useState<Automation[]>(initialAutomations);

  // Auto-respond simulation
  const simulateAiResponse = (chatId: string, userMessage: string) => {
    setTimeout(() => {
      setConversations((prev) => {
        const chat = prev.find((c) => c.id === chatId);
        if (!chat || !chat.isAiActive || chat.status === 'CLOSED') return prev;

        // 1. Check Automations
        const activeAutomations = automations.filter((a) => a.isActive);
        // Sort by priority descending
        activeAutomations.sort((a, b) => b.priority - a.priority);

        let responseContent = '';
        let triggerFound = false;

        for (const aut of activeAutomations) {
          if (aut.triggerType === 'KEYWORD') {
            const regex = new RegExp(aut.triggerValue, 'i');
            if (regex.test(userMessage)) {
              triggerFound = true;
              if (aut.actionType === 'SEND_MESSAGE') {
                responseContent = aut.actionValue;
              } else if (aut.actionType === 'TRANSFER_HUMAN') {
                responseContent = aut.actionValue;
                // We'll perform the transfer below
              }
              break;
            }
          }
        }

        // 2. Default AI Response if no automation triggered
        if (!triggerFound) {
          const activeAssistant = assistants.find((a) => a.isActive);
          const assistantName = activeAssistant?.name || 'Stella';
          
          if (userMessage.toLowerCase().includes('olá') || userMessage.toLowerCase().includes('oi')) {
            responseContent = `Olá! Sou a ${assistantName}, a assistente virtual da Clínica do Coração. Como posso ajudar você hoje?\n\n1️⃣ Saber sobre exames\n2️⃣ Saber sobre convênios aceitos\n3️⃣ Horários e endereço\n4️⃣ Falar com um atendente`;
          } else if (userMessage.toLowerCase().includes('convênio') || userMessage.toLowerCase().includes('plano')) {
            responseContent = `Aceitamos diversos convênios para consultas e exames, como Unimed, Amil, Bradesco Saúde, SulAmérica e Porto Seguro. 💳\n\nCaso queira agendar pelo convênio, só me avisar!`;
          } else if (userMessage.toLowerCase().includes('endereço') || userMessage.toLowerCase().includes('localização') || userMessage.toLowerCase().includes('onde fica')) {
            responseContent = `📍 Estamos localizados na Av. Paulista, 1000 - Bela Vista, São Paulo/SP.\n\nHorário de atendimento:\n• Seg a Sex: 08h às 18h\n• Sáb: 08h às 12h`;
          } else if (userMessage.toLowerCase().includes('consulta') || userMessage.toLowerCase().includes('médico') || userMessage.toLowerCase().includes('cardiologista')) {
            responseContent = `A nossa consulta particular de cardiologia custa R$ 350,00. Também realizamos exames como Ecocardiograma e Holter. 🩺\n\nDeseja realizar um agendamento? Se sim, posso te transferir para um de nossos atendentes humanos.`;
          } else {
            responseContent = `Compreendo. Como sou uma assistente virtual em treinamento, minhas respostas são simuladas. Para assuntos específicos como agendamentos ou dúvidas médicas complexas, recomendo falar com nosso time de atendimento. Quer que eu te transfira?`;
          }
        }

        const newMsg: Message = {
          id: `m-ai-${Date.now()}`,
          role: 'ASSISTANT',
          content: responseContent,
          sentAt: new Date().toISOString(),
        };

        // Increment total messages metric
        setMetrics((m) => ({ ...m, totalMessages: m.totalMessages + 1, openaiCost: m.openaiCost + 0.002 }));

        // Update conversation messages
        return prev.map((c) => {
          if (c.id === chatId) {
            const updatedMsgs = [...c.messages, newMsg];
            
            // Check if automation transferred to human
            let updatedStatus = c.status;
            let updatedAiActive = c.isAiActive;
            let assignedName = c.assignedToName;
            let assignedId = c.assignedToId;

            const matchingTransfer = activeAutomations.find(
              (a) => a.triggerType === 'KEYWORD' && new RegExp(a.triggerValue, 'i').test(userMessage) && a.actionType === 'TRANSFER_HUMAN'
            );

            if (matchingTransfer || userMessage.toLowerCase().includes('humano') || userMessage.toLowerCase().includes('atendente')) {
              updatedStatus = 'IN_PROGRESS';
              updatedAiActive = false;
              assignedName = 'Ana Operadora';
              assignedId = 'user-op';
              updatedMsgs.push({
                id: `sys-${Date.now()}`,
                role: 'SYSTEM',
                content: 'Assistência de IA desativada. Conversa transferida para Ana Operadora.',
                sentAt: new Date().toISOString(),
              });
            }

            return {
              ...c,
              messages: updatedMsgs,
              lastMessageAt: new Date().toISOString(),
              status: updatedStatus,
              isAiActive: updatedAiActive,
              assignedToName: assignedName,
              assignedToId: assignedId,
            };
          }
          return c;
        });
      });
    }, 1200);
  };

  const sendMessage = (chatId: string, content: string) => {
    const userMsg: Message = {
      id: `m-u-${Date.now()}`,
      role: 'USER',
      content,
      sentAt: new Date().toISOString(),
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          return {
            ...c,
            messages: [...c.messages, userMsg],
            lastMessageAt: new Date().toISOString(),
          };
        }
        return c;
      })
    );

    setMetrics((m) => ({ ...m, totalMessages: m.totalMessages + 1 }));

    // Trigger AI response if active
    const chat = conversations.find((c) => c.id === chatId);
    if (chat && chat.isAiActive && chat.status !== 'CLOSED') {
      simulateAiResponse(chatId, content);
    }
  };

  const toggleAi = (chatId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          const nextAiState = !c.isAiActive;
          const sysMsg: Message = {
            id: `sys-${Date.now()}`,
            role: 'SYSTEM',
            content: nextAiState 
              ? 'Assistência de IA reativada pela equipe.' 
              : 'Assistência de IA pausada. Conversa assumida por atendimento humano.',
            sentAt: new Date().toISOString(),
          };
          return {
            ...c,
            isAiActive: nextAiState,
            messages: [...c.messages, sysMsg],
            assignedToId: nextAiState ? null : 'user-op',
            assignedToName: nextAiState ? null : 'Ana Operadora',
            status: nextAiState ? 'OPEN' : 'IN_PROGRESS',
          };
        }
        return c;
      })
    );
  };

  const assignChat = (chatId: string, operatorName: string | null) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          return {
            ...c,
            assignedToId: operatorName ? 'user-op' : null,
            assignedToName: operatorName,
            status: operatorName ? 'IN_PROGRESS' : 'OPEN',
            isAiActive: operatorName ? false : true,
          };
        }
        return c;
      })
    );
  };

  const closeChat = (chatId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          // Check if there is an associated lead to close
          setLeads((prevLeads) =>
            prevLeads.map((l) => {
              if (l.phone === c.customerPhone && l.status !== 'CONVERTED') {
                return { ...l, status: 'CONVERTED' };
              }
              return l;
            })
          );

          setMetrics((m) => ({
            ...m,
            activeConversations: Math.max(0, m.activeConversations - 1),
            closedConversations: m.closedConversations + 1,
          }));

          return {
            ...c,
            status: 'CLOSED',
            messages: [
              ...c.messages,
              {
                id: `sys-${Date.now()}`,
                role: 'SYSTEM',
                content: 'Conversa finalizada pelo atendente.',
                sentAt: new Date().toISOString(),
              },
            ],
          };
        }
        return c;
      })
    );
  };

  const reopenChat = (chatId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          setMetrics((m) => ({
            ...m,
            activeConversations: m.activeConversations + 1,
            closedConversations: Math.max(0, m.closedConversations - 1),
          }));

          return {
            ...c,
            status: 'OPEN',
            isAiActive: true,
            messages: [
              ...c.messages,
              {
                id: `sys-${Date.now()}`,
                role: 'SYSTEM',
                content: 'Conversa reaberta. IA ativada novamente.',
                sentAt: new Date().toISOString(),
              },
            ],
          };
        }
        return c;
      })
    );
  };

  const updateLeadStatus = (leadId: string, status: Lead['status']) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id === leadId) {
          return { ...l, status };
        }
        return l;
      })
    );
  };

  const addLead = (lead: Omit<Lead, 'id' | 'createdAt'>) => {
    const newLead: Lead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setLeads((prev) => [newLead, ...prev]);
    setMetrics((m) => ({ ...m, totalLeads: m.totalLeads + 1 }));
  };

  const updateLeadNotes = (leadId: string, notes: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id === leadId) {
          return { ...l, notes };
        }
        return l;
      })
    );
  };

  const saveAssistant = (assistant: Assistant) => {
    setAssistants((prev) =>
      prev.map((a) => (a.id === assistant.id ? assistant : a))
    );
  };

  const addAssistant = (assistant: Omit<Assistant, 'id' | 'knowledgeBase'>) => {
    const newAssistant: Assistant = {
      ...assistant,
      id: `assistant-${Date.now()}`,
      knowledgeBase: [],
    };
    setAssistants((prev) => [...prev, newAssistant]);
  };

  const deleteAssistant = (assistantId: string) => {
    setAssistants((prev) => prev.filter((a) => a.id !== assistantId));
  };

  const addKnowledgeItem = (assistantId: string, item: Omit<KnowledgeItem, 'id'>) => {
    const newItem: KnowledgeItem = {
      ...item,
      id: `kb-${Date.now()}`,
    };
    setAssistants((prev) =>
      prev.map((a) => {
        if (a.id === assistantId) {
          return {
            ...a,
            knowledgeBase: [...a.knowledgeBase, newItem],
          };
        }
        return a;
      })
    );
  };

  const deleteKnowledgeItem = (assistantId: string, itemId: string) => {
    setAssistants((prev) =>
      prev.map((a) => {
        if (a.id === assistantId) {
          return {
            ...a,
            knowledgeBase: a.knowledgeBase.filter((k) => k.id !== itemId),
          };
        }
        return a;
      })
    );
  };

  const saveAutomation = (automation: Automation) => {
    setAutomations((prev) => {
      const exists = prev.find((a) => a.id === automation.id);
      if (exists) {
        return prev.map((a) => (a.id === automation.id ? automation : a));
      } else {
        return [...prev, automation];
      }
    });
  };

  const deleteAutomation = (automationId: string) => {
    setAutomations((prev) => prev.filter((a) => a.id !== automationId));
  };

  const toggleAutomation = (automationId: string) => {
    setAutomations((prev) =>
      prev.map((a) => (a.id === automationId ? { ...a, isActive: !a.isActive } : a))
    );
  };

  const login = (email: string, password: string): boolean => {
    if (email === 'admin@salesmind.com.br' && password === 'Admin@123456') {
      setUser({ name: 'Admin SalesMind', email, role: 'ADMIN' });
      setCurrentView('app');
      setActiveTab('dashboard');
      return true;
    }
    if (email === 'owner@clinicacoracao.com.br' && password === 'Demo@123456') {
      setUser({ name: 'Dr. Carlos Silva', email, company: 'Clínica do Coração', role: 'COMPANY' });
      setCurrentView('app');
      setActiveTab('dashboard');
      return true;
    }
    if (email === 'operator@clinicacoracao.com.br' && password === 'Demo@123456') {
      setUser({ name: 'Ana Operadora', email, company: 'Clínica do Coração', role: 'OPERATOR' });
      setCurrentView('app');
      setActiveTab('chat');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setCurrentView('landing');
  };

  return (
    <AppContext.Provider
      value={{
        metrics,
        conversations,
        leads,
        assistants,
        automations,
        activeTab,
        setActiveTab,
        activeChatId,
        setActiveChatId,
        sendMessage,
        toggleAi,
        assignChat,
        closeChat,
        reopenChat,
        updateLeadStatus,
        addLead,
        updateLeadNotes,
        saveAssistant,
        addAssistant,
        deleteAssistant,
        addKnowledgeItem,
        deleteKnowledgeItem,
        saveAutomation,
        deleteAutomation,
        toggleAutomation,
        user,
        currentView,
        setCurrentView,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
