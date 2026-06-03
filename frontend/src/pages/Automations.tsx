import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Zap, Plus, ToggleLeft, ToggleRight, Edit, ChevronRight, Clock, MessageSquare, Trash2 } from 'lucide-react';
import type { Automation } from '../context/mockData';

const triggerLabels: Record<string, string> = {
  NEW_CONVERSATION: '💬 Nova Conversa',
  FIRST_MESSAGE: '💬 Nova Conversa',
  KEYWORD: '🔤 Palavra-chave',
  NO_RESPONSE: '⏱ Sem Resposta',
  LEAD_STATUS: '🏷 Status do Lead',
};

const actionLabels: Record<string, string> = {
  SEND_MESSAGE: '📨 Enviar Mensagem',
  TRANSFER_HUMAN: '👤 Transferir p/ Humano',
  CHANGE_LEAD_STATUS: '🔄 Alterar Status',
  ASSIGN_TAG: '🏷 Atribuir Tag',
  NOTIFY_OPERATOR: '👤 Notificar Operador',
};

const AutomationCard: React.FC<{
  automation: Automation;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ automation, onToggle, onEdit, onDelete }) => (
  <div
    className="glass animate-fade-in"
    style={{
      borderRadius: 'var(--radius-md)', padding: '20px',
      border: '1px solid var(--border)',
      borderLeft: `3px solid ${automation.isActive ? 'var(--accent)' : 'var(--border)'}`,
      transition: 'var(--transition)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: 'var(--radius-sm)',
            background: automation.isActive ? 'var(--accent-gradient)' : 'var(--bg-tertiary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={16} color={automation.isActive ? '#fff' : 'var(--text-muted)'} />
          </div>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{automation.name}</h3>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '42px' }}>
          {automation.description}
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexShrink: 0, alignItems: 'center' }}>
        <button className="btn-icon" onClick={onEdit} title="Editar Regra"><Edit size={14} /></button>
        <button className="btn-icon" onClick={onDelete} title="Excluir Regra" style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
        <button
          onClick={onToggle}
          style={{
            padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem',
            fontWeight: 600, cursor: 'pointer', border: 'none',
            background: automation.isActive ? 'rgba(124,58,237,0.15)' : 'var(--bg-tertiary)',
            color: automation.isActive ? 'var(--accent)' : 'var(--text-muted)',
            transition: 'var(--transition)',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}
        >
          {automation.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
          {automation.isActive ? 'Ativo' : 'Inativo'}
        </button>
      </div>
    </div>

    {/* Flow visual */}
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '12px 14px', background: 'var(--bg-tertiary)',
      borderRadius: 'var(--radius-sm)', flexWrap: 'wrap',
    }}>
      <span style={{
        padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
        background: 'rgba(124,58,237,0.2)', color: 'var(--accent)',
      }}>
        {triggerLabels[automation.triggerType] || triggerLabels[automation.trigger] || automation.trigger}
        {automation.triggerValue && automation.triggerValue !== '*' && ` (${automation.triggerValue})`}
      </span>

      <ChevronRight size={14} color="var(--text-muted)" />

      {automation.actions.map((action, i) => (
        <React.Fragment key={i}>
          <span style={{
            padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
            background: 'rgba(16,185,129,0.15)', color: 'var(--success)',
          }}>
            {actionLabels[automation.actionType] || actionLabels[action] || action}
          </span>
          {i < automation.actions.length - 1 && <ChevronRight size={12} color="var(--text-muted)" />}
        </React.Fragment>
      ))}
    </div>

    {/* Stats */}
    <div style={{ display: 'flex', gap: '16px', marginTop: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <MessageSquare size={12} color="var(--text-muted)" />
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{automation.executionCount}</strong> execuções
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <Clock size={12} color="var(--text-muted)" />
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Última: <strong style={{ color: 'var(--text-secondary)' }}>{automation.lastExecutedAt || 'Nunca'}</strong>
        </span>
      </div>
    </div>
  </div>
);

export const Automations: React.FC = () => {
  const { automations, toggleAutomation, saveAutomation, deleteAutomation } = useApp();
  const [showTemplates, setShowTemplates] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [localAutomation, setLocalAutomation] = useState<Automation | null>(null);

  const active = automations.filter(a => a.isActive).length;

  const handleEdit = (auto: Automation) => {
    setLocalAutomation({ ...auto });
    setEditModalOpen(true);
  };

  const handleCreateFromTemplate = (tpl: { name: string; desc: string; type: 'FIRST_MESSAGE' | 'NO_RESPONSE' | 'KEYWORD'; value: string; action: 'SEND_MESSAGE' | 'TRANSFER_HUMAN'; actionValue: string }) => {
    setLocalAutomation({
      id: `auto-${Date.now()}`,
      name: tpl.name,
      description: tpl.desc,
      trigger: tpl.type,
      triggerType: tpl.type,
      triggerValue: tpl.value,
      actions: [tpl.action],
      actionType: tpl.action,
      actionValue: tpl.actionValue,
      isActive: true,
      priority: 10,
      executionCount: 0,
    });
    setEditModalOpen(true);
    setShowTemplates(false);
  };

  const handleCreateZero = () => {
    setLocalAutomation({
      id: `auto-${Date.now()}`,
      name: 'Minha Regra Customizada',
      description: 'Regra de resposta para o WhatsApp',
      trigger: 'KEYWORD',
      triggerType: 'KEYWORD',
      triggerValue: 'palavra-chave',
      actions: ['SEND_MESSAGE'],
      actionType: 'SEND_MESSAGE',
      actionValue: 'Insira sua resposta aqui.',
      isActive: true,
      priority: 5,
      executionCount: 0,
    });
    setEditModalOpen(true);
    setShowTemplates(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir esta automação?')) {
      deleteAutomation(id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
        {[
          { label: 'Total de Automações', value: automations.length, icon: Zap, color: 'var(--accent)' },
          { label: 'Ativas', value: active, icon: ToggleRight, color: 'var(--success)' },
          { label: 'Execuções Este Mês', value: automations.reduce((s, a) => s + a.executionCount, 0), icon: MessageSquare, color: '#06b6d4' },
        ].map((stat, i) => (
          <div key={i} className="glass" style={{
            borderRadius: 'var(--radius-md)', padding: '18px 20px',
            display: 'flex', alignItems: 'center', gap: '14px',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: 'var(--radius-sm)',
              background: `${stat.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `1px solid ${stat.color}40`,
            }}>
              <stat.icon size={18} color={stat.color} />
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</p>
              <p style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.5px' }}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontWeight: 700 }}>Minhas Automações</h3>
        <button className="btn-primary" onClick={() => setShowTemplates(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={15} />
          Nova Automação
        </button>
      </div>

      {/* Automations list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {automations.map(automation => (
          <AutomationCard
            key={automation.id}
            automation={automation}
            onToggle={() => toggleAutomation(automation.id)}
            onEdit={() => handleEdit(automation)}
            onDelete={() => handleDelete(automation.id)}
          />
        ))}
        {automations.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Nenhuma automação configurada. Crie uma para começar a responder no WhatsApp.
          </div>
        )}
      </div>

      {/* Templates Selector Modal */}
      {showTemplates && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setShowTemplates(false)}
        >
          <div
            className="glass"
            onClick={e => e.stopPropagation()}
            style={{
              width: '480px', borderRadius: 'var(--radius-md)', padding: '28px',
              border: '1px solid var(--border)',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <button
              onClick={() => setShowTemplates(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              ✕
            </button>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '20px' }}>
              ⚡ Nova Automação
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                {
                  emoji: '🗣',
                  name: 'Boas-vindas ao Primeiro Contato',
                  desc: 'Enviar mensagem de boas-vindas ao iniciar conversa',
                  type: 'FIRST_MESSAGE' as const,
                  value: '*',
                  action: 'SEND_MESSAGE' as const,
                  actionValue: 'Olá! Bem-vindo à Clínica do Coração! 🏥 Como posso te ajudar hoje?',
                },
                {
                  emoji: '⏱',
                  name: 'Follow-up Inteligente',
                  desc: 'Reativar leads sem resposta há 24 horas',
                  type: 'NO_RESPONSE' as const,
                  value: '24h',
                  action: 'SEND_MESSAGE' as const,
                  actionValue: 'Olá! Passando para saber se ainda tem interesse em agendar sua consulta. 😊',
                },
                {
                  emoji: '🏷',
                  name: 'Qualificação por Preço',
                  desc: 'Detectar interesse em tabela de valores e responder com preços',
                  type: 'KEYWORD' as const,
                  value: 'preço|valor|quanto custa|orçamento',
                  action: 'SEND_MESSAGE' as const,
                  actionValue: 'Nossa consulta cardiológica particular custa R$ 350,00. Aceitamos diversos convênios.',
                },
              ].map((tpl, i) => (
                <div
                  key={i}
                  style={{
                    padding: '14px 16px',
                    background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '12px',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  onClick={() => handleCreateFromTemplate(tpl)}
                >
                  <span style={{ fontSize: '1.6rem' }}>{tpl.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{tpl.name}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{tpl.desc}</p>
                  </div>
                  <span style={{
                    padding: '3px 10px', borderRadius: '20px',
                    fontSize: '0.7rem', fontWeight: 600,
                    background: 'rgba(124,58,237,0.15)', color: 'var(--accent)',
                    whiteSpace: 'nowrap',
                  }}>
                    {tpl.type === 'FIRST_MESSAGE' ? 'Nova Conversa' : tpl.type === 'KEYWORD' ? 'Keyword' : 'Sem Resposta'}
                  </span>
                </div>
              ))}

              <button
                className="btn-secondary"
                onClick={handleCreateZero}
                style={{ marginTop: '4px', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Plus size={14} /> Criar do Zero
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Automation Modal Form */}
      {editModalOpen && localAutomation && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setEditModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveAutomation(localAutomation);
              setEditModalOpen(false);
            }}
            className="glass"
            onClick={e => e.stopPropagation()}
            style={{
              width: '460px', borderRadius: 'var(--radius-md)', padding: '28px',
              border: '1px solid var(--border)', position: 'relative',
              display: 'flex', flexDirection: 'column', gap: '16px',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              ✕
            </button>

            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>
              ⚡ {automations.some(a => a.id === localAutomation.id) ? 'Editar Automação' : 'Criar Automação'}
            </h3>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Nome da Regra</label>
              <input
                type="text" required placeholder="Ex: Detecção de Preços"
                value={localAutomation.name}
                onChange={e => setLocalAutomation({ ...localAutomation, name: e.target.value })}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Descrição</label>
              <input
                type="text" placeholder="Explique o que esta regra faz..."
                value={localAutomation.description}
                onChange={e => setLocalAutomation({ ...localAutomation, description: e.target.value })}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Gatilho (Trigger)</label>
                <select
                  value={localAutomation.triggerType}
                  onChange={e => setLocalAutomation({ ...localAutomation, triggerType: e.target.value as any, trigger: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none', cursor: 'pointer',
                  }}
                >
                  <option value="FIRST_MESSAGE">Primeira Mensagem</option>
                  <option value="KEYWORD">Palavra-chave</option>
                  <option value="NO_RESPONSE">Sem Resposta</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Prioridade (1 - 100)</label>
                <input
                  type="number" min="1" max="100"
                  value={localAutomation.priority}
                  onChange={e => setLocalAutomation({ ...localAutomation, priority: parseInt(e.target.value) || 1 })}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  }}
                />
              </div>
            </div>

            {localAutomation.triggerType !== 'FIRST_MESSAGE' && (
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  {localAutomation.triggerType === 'KEYWORD' ? 'Palavras-chave (separe com | para OR)' : 'Tempo de Espera (ex: 24h, 2h)'}
                </label>
                <input
                  type="text" required placeholder={localAutomation.triggerType === 'KEYWORD' ? "ex: preço|quanto custa|valor" : "ex: 24h"}
                  value={localAutomation.triggerValue}
                  onChange={e => setLocalAutomation({ ...localAutomation, triggerValue: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  }}
                />
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Ação Executada</label>
              <select
                value={localAutomation.actionType}
                onChange={e => setLocalAutomation({ ...localAutomation, actionType: e.target.value as any, actions: [e.target.value] })}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="SEND_MESSAGE">Enviar Mensagem</option>
                <option value="TRANSFER_HUMAN">Transferir para Humano</option>
                <option value="CHANGE_LEAD_STATUS">Alterar Status do Lead</option>
                <option value="ASSIGN_TAG">Atribuir Tag</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                {localAutomation.actionType === 'SEND_MESSAGE' ? 'Conteúdo da Mensagem'
                  : localAutomation.actionType === 'TRANSFER_HUMAN' ? 'Mensagem de Transferência'
                  : localAutomation.actionType === 'CHANGE_LEAD_STATUS' ? 'Novo Status do Lead (ex: QUALIFIED)'
                  : 'Nome da Tag (ex: Interesse)'}
              </label>
              <textarea
                required placeholder="Insira o valor correspondente à ação..."
                value={localAutomation.actionValue}
                onChange={e => setLocalAutomation({ ...localAutomation, actionValue: e.target.value })}
                rows={3}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  resize: 'none', fontFamily: 'inherit', lineHeight: 1.5,
                }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '8px' }}>
              Salvar Regra de Automação
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
