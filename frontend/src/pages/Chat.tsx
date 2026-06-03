import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Clock, MessageSquare, Wifi } from 'lucide-react';
import type { Conversation } from '../context/mockData';

const statusLabel: Record<string, { label: string; color: string }> = {
  OPEN: { label: 'Aberta', color: 'var(--success)' },
  IN_PROGRESS: { label: 'Com Operador', color: 'var(--warning)' },
  CLOSED: { label: 'Fechada', color: 'var(--text-muted)' },
};

const ConversationItem: React.FC<{
  conv: Conversation;
  selected: boolean;
  onClick: () => void;
}> = ({ conv, selected, onClick }) => {
  const st = statusLabel[conv.status] || statusLabel.OPEN;
  return (
    <div
      onClick={onClick}
      style={{
        padding: '14px 16px',
        borderBottom: '1px solid var(--border)',
        cursor: 'pointer',
        background: selected ? 'rgba(124,58,237,0.12)' : 'transparent',
        borderLeft: selected ? '3px solid var(--accent)' : '3px solid transparent',
        transition: 'var(--transition)',
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div style={{
        width: '40px', height: '40px', borderRadius: '50%',
        background: 'var(--accent-gradient)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.9rem', fontWeight: 700, flexShrink: 0,
        color: '#fff',
      }}>
        {conv.leadName.charAt(0)}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '4px' }}>
          <span style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {conv.leadName}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>{conv.lastMessageAt}</span>
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {conv.lastMessage}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
          <span style={{
            fontSize: '0.68rem', color: st.color, fontWeight: 600,
            padding: '2px 8px', borderRadius: '20px',
            background: `${st.color}20`,
            border: `1px solid ${st.color}40`,
          }}>
            {st.label}
          </span>
        </div>
      </div>
    </div>
  );
};

export const Chat: React.FC = () => {
  const {
    conversations,
    activeChatId,
    setActiveChatId,
    sendMessage,
    toggleAi,
    assignChat,
    closeChat,
    reopenChat,
  } = useApp();

  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState<'all' | 'OPEN' | 'IN_PROGRESS' | 'CLOSED'>('all');

  const selectedId = activeChatId || conversations[0]?.id;
  const selected = conversations.find(c => c.id === selectedId);

  const filtered = conversations.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selected?.messages.length, selectedId]);

  const handleSend = () => {
    if (message.trim() && selectedId) {
      sendMessage(selectedId, message.trim());
      setMessage('');
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: 'calc(100vh - 120px)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      border: '1px solid var(--border)',
      gap: 0,
    }}>
      {/* Conversations List */}
      <div style={{
        width: '300px',
        flexShrink: 0,
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(13,14,24,0.7)',
      }}>
        <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '12px' }}>Conversas</h3>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {(['all', 'OPEN', 'IN_PROGRESS', 'CLOSED'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '5px 8px', borderRadius: '6px',
                  fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer',
                  border: '1px solid var(--border)',
                  background: filter === f ? 'var(--accent)' : 'transparent',
                  color: filter === f ? '#fff' : 'var(--text-muted)',
                  transition: 'var(--transition)',
                  flex: f === 'all' ? '1 1 100%' : '1',
                  marginTop: f !== 'all' ? '4px' : '0',
                }}
              >
                {f === 'all' ? 'Todas as Conversas' : f === 'OPEN' ? 'Abertas' : f === 'IN_PROGRESS' ? 'Operador' : 'Fechadas'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {filtered.map(conv => (
            <ConversationItem
              key={conv.id}
              conv={conv}
              selected={selectedId === conv.id}
              onClick={() => setActiveChatId(conv.id)}
            />
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              Nenhuma conversa nesta aba.
            </div>
          )}
        </div>
      </div>

      {/* Chat area */}
      {selected ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(11,12,20,0.5)' }}>
          {/* Chat header */}
          <div style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '50%',
              background: 'var(--accent-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, color: '#fff', flexShrink: 0,
            }}>
              {selected.leadName.charAt(0)}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                {selected.leadName}
                <button
                  onClick={() => toggleAi(selected.id)}
                  style={{
                    background: selected.isAiActive ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${selected.isAiActive ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: '20px', padding: '2px 10px', fontSize: '0.7rem',
                    color: selected.isAiActive ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px',
                    transition: 'var(--transition)'
                  }}
                  title={selected.isAiActive ? "Clique para desativar a IA" : "Clique para ativar a IA"}
                >
                  <span>🤖</span> {selected.isAiActive ? 'IA Ativa' : 'IA Pausada'}
                </button>
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                <Wifi size={10} color={selected.status === 'CLOSED' ? 'var(--text-muted)' : 'var(--success)'} />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  WhatsApp · {selected.status === 'CLOSED' ? 'Encerrado' : selected.status === 'OPEN' ? 'Triagem de IA' : `Atendido por ${selected.assignedToName}`}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {/* Take/Release operator assignment */}
              {selected.status !== 'CLOSED' && (
                <button
                  onClick={() => assignChat(selected.id, selected.assignedToName ? null : 'Ana Operadora')}
                  className={selected.assignedToName ? "btn btn-secondary" : "btn btn-primary"}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  👤 {selected.assignedToName ? 'Liberar Fila' : 'Assumir Chat'}
                </button>
              )}

              {/* Close/Reopen Chat Button */}
              {selected.status !== 'CLOSED' ? (
                <button
                  onClick={() => closeChat(selected.id)}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--danger)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  ⏹ Finalizar Conversa
                </button>
              ) : (
                <button
                  onClick={() => reopenChat(selected.id)}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem', borderColor: 'rgba(16,185,129,0.3)', color: 'var(--success)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  ⟲ Reabrir Conversa
                </button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {selected.messages.map((msg) => {
              if (msg.role === 'SYSTEM') {
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      margin: '6px 0',
                    }}
                  >
                    <span style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      background: 'rgba(255, 255, 255, 0.04)',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                    }}>
                      ⚙️ {msg.content}
                    </span>
                  </div>
                );
              }
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'USER' ? 'flex-start' : 'flex-end',
                  }}
                >
                  <div style={{
                    maxWidth: '68%',
                    padding: '10px 14px',
                    borderRadius: msg.role === 'USER'
                      ? '16px 16px 16px 4px'
                      : '16px 16px 4px 16px',
                    background: msg.role === 'USER'
                      ? 'var(--bg-secondary)'
                      : 'var(--accent-gradient)',
                    fontSize: '0.88rem',
                    lineHeight: 1.6,
                    border: msg.role === 'USER' ? '1px solid var(--border)' : 'none',
                  }}>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '4px',
                      marginTop: '4px', justifyContent: 'flex-end',
                    }}>
                      {msg.role !== 'USER' && (
                        <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>
                          {msg.role === 'ASSISTANT' ? '🤖 IA' : '👤 Op'}
                        </span>
                      )}
                      <Clock size={10} style={{ opacity: 0.5 }} />
                      <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>
                        {msg.timestamp || new Date(msg.sentAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border)',
            display: 'flex', gap: '10px', alignItems: 'flex-end',
          }}>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={selected.status === 'CLOSED' ? "Conversa finalizada. Reabra para mandar mensagens." : "Digite uma mensagem... (Enter para enviar)"}
              disabled={selected.status === 'CLOSED'}
              rows={1}
              style={{
                flex: 1, padding: '12px 16px',
                background: selected.status === 'CLOSED' ? 'rgba(0,0,0,0.2)' : 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                color: selected.status === 'CLOSED' ? 'var(--text-muted)' : 'var(--text-primary)',
                fontSize: '0.9rem',
                resize: 'none',
                outline: 'none',
                fontFamily: 'inherit',
                lineHeight: 1.5,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => { if (selected.status !== 'CLOSED') e.target.style.borderColor = 'var(--accent)'; }}
              onBlur={e => { if (selected.status !== 'CLOSED') e.target.style.borderColor = 'var(--border)'; }}
            />
            <button
              onClick={handleSend}
              className="btn-primary"
              disabled={selected.status === 'CLOSED' || !message.trim()}
              style={{
                padding: '12px',
                borderRadius: '12px',
                flexShrink: 0,
                opacity: (selected.status === 'CLOSED' || !message.trim()) ? 0.5 : 1,
                cursor: (selected.status === 'CLOSED' || !message.trim()) ? 'not-allowed' : 'pointer'
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: '12px',
          color: 'var(--text-muted)',
        }}>
          <MessageSquare size={48} style={{ opacity: 0.3 }} />
          <p>Selecione uma conversa</p>
        </div>
      )}
    </div>
  );
};
