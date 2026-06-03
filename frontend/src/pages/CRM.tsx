import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Mail, TrendingUp, ChevronRight, Search, Filter, Plus } from 'lucide-react';
import type { Lead } from '../context/mockData';

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  NEW_LEAD: { label: 'Novo Lead', color: '#7c3aed', bg: 'rgba(124,58,237,0.15)' },
  CONTACTED: { label: 'Contactado', color: '#06b6d4', bg: 'rgba(6,182,212,0.15)' },
  QUALIFIED: { label: 'Qualificado', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  CONVERTED: { label: 'Convertido', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  LOST: { label: 'Perdido', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
};

const kanbanOrder = ['NEW_LEAD', 'CONTACTED', 'QUALIFIED', 'CONVERTED'];

const LeadCard: React.FC<{ lead: Lead; onClick: () => void }> = ({ lead, onClick }) => {
  const st = statusConfig[lead.status] || statusConfig.NEW_LEAD;
  return (
    <div
      className="glass"
      onClick={onClick}
      style={{
        padding: '14px', borderRadius: 'var(--radius-sm)',
        cursor: 'pointer', marginBottom: '10px',
        transition: 'var(--transition)',
        border: '1px solid var(--border)',
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = st.color + '60')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lead.name}</span>
        <ChevronRight size={14} color="var(--text-muted)" />
      </div>
      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{lead.phone}</p>
      {lead.email && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>📧 {lead.email}</p>
      )}
      {lead.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
          {lead.tags.map((tag, i) => (
            <span key={i} style={{
              fontSize: '0.65rem', padding: '2px 8px',
              background: 'var(--bg-tertiary)', borderRadius: '20px',
              color: 'var(--text-muted)',
            }}>
              {tag}
            </span>
          ))}
        </div>
      )}
      {lead.score !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
          <TrendingUp size={11} color={lead.score > 70 ? 'var(--success)' : 'var(--warning)'} />
          <div style={{ flex: 1, height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}>
            <div style={{
              height: '100%', width: `${lead.score}%`,
              background: lead.score > 70 ? 'var(--success)' : 'var(--warning)',
              borderRadius: '2px', transition: 'width 0.6s',
            }} />
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{lead.score}%</span>
        </div>
      )}
    </div>
  );
};

export const CRM: React.FC = () => {
  const {
    leads,
    addLead,
    updateLeadStatus,
    updateLeadNotes,
    conversations,
    setActiveTab,
    setActiveChatId,
  } = useApp();

  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // New Lead Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadStatus, setNewLeadStatus] = useState<Lead['status']>('NEW_LEAD');
  const [newLeadScore, setNewLeadScore] = useState(50);
  const [newLeadNotes, setNewLeadNotes] = useState('');
  const [newLeadTags, setNewLeadTags] = useState('');

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.phone.includes(searchTerm)
  );

  const currentLead = leads.find(l => l.id === selectedLead?.id) || selectedLead;

  const handleAddLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadPhone) return;

    addLead({
      name: newLeadName,
      phone: newLeadPhone,
      email: newLeadEmail || null,
      status: newLeadStatus,
      score: newLeadScore,
      notes: newLeadNotes || null,
      tags: newLeadTags ? newLeadTags.split(',').map(t => t.trim()).filter(t => t) : [],
      source: 'WhatsApp',
    });

    // Reset
    setNewLeadName('');
    setNewLeadPhone('');
    setNewLeadEmail('');
    setNewLeadStatus('NEW_LEAD');
    setNewLeadScore(50);
    setNewLeadNotes('');
    setNewLeadTags('');
    setShowAddModal(false);
  };

  const handleVerConversas = (lead: Lead) => {
    const cleanPhone = lead.phone.replace(/\D/g, '');
    const found = conversations.find(c => 
      c.customerPhone.replace(/\D/g, '') === cleanPhone ||
      c.leadName.toLowerCase() === lead.name.toLowerCase()
    );

    if (found) {
      setActiveChatId(found.id);
    } else {
      setActiveChatId(conversations[0]?.id || null);
    }
    setActiveTab('chat');
    setSelectedLead(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 120px)' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '340px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar leads por nome ou telefone..."
            style={{
              width: '100%', padding: '10px 12px 10px 36px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
            }}
          />
        </div>
        <button className="btn-icon"><Filter size={16} /></button>

        <button
          className="btn-primary"
          onClick={() => setShowAddModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px' }}
        >
          <Plus size={15} /> Novo Lead
        </button>

        <div style={{ display: 'flex', marginLeft: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          {(['kanban', 'table'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: '8px 16px', fontSize: '0.82rem', fontWeight: 600,
                cursor: 'pointer', border: 'none',
                background: view === v ? 'var(--accent)' : 'transparent',
                color: view === v ? '#fff' : 'var(--text-muted)',
                transition: 'var(--transition)',
              }}
            >
              {v === 'kanban' ? '⠿ Kanban' : '☰ Lista'}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban view */}
      {view === 'kanban' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${kanbanOrder.length}, 1fr)`,
          gap: '14px',
          overflowX: 'auto',
          flex: 1,
        }}>
          {kanbanOrder.map(status => {
            const st = statusConfig[status];
            const col = filtered.filter(l => l.status === status);
            return (
              <div key={status} style={{ display: 'flex', flexDirection: 'column', minWidth: '220px' }}>
                <div style={{
                  padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                  background: st.bg, border: `1px solid ${st.color}30`,
                  marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: st.color }}>{st.label}</span>
                  <span style={{
                    background: st.color, color: '#fff',
                    width: '22px', height: '22px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.72rem', fontWeight: 700,
                  }}>
                    {col.length}
                  </span>
                </div>
                <div style={{ overflowY: 'auto', flex: 1 }}>
                  {col.map(lead => (
                    <LeadCard key={lead.id} lead={lead} onClick={() => setSelectedLead(lead)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table view */
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Nome', 'Telefone', 'Email', 'Status', 'Score', 'Tags', ''].map(h => (
                  <th key={h} style={{
                    padding: '12px 16px', textAlign: 'left',
                    fontSize: '0.75rem', color: 'var(--text-muted)',
                    fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(lead => {
                const st = statusConfig[lead.status] || statusConfig.NEW_LEAD;
                return (
                  <tr
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    style={{
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          background: 'var(--accent-gradient)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.8rem', fontWeight: 700, color: '#fff', flexShrink: 0,
                        }}>
                          {lead.name.charAt(0)}
                        </div>
                        {lead.name}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{lead.phone}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{lead.email || '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                        color: st.color, background: st.bg,
                      }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {lead.score !== undefined && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '60px', height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}>
                            <div style={{ height: '100%', width: `${lead.score}%`, background: 'var(--accent)', borderRadius: '2px' }} />
                          </div>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lead.score}%</span>
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {lead.tags.map((t, i) => (
                          <span key={i} style={{
                            fontSize: '0.68rem', padding: '2px 8px',
                            background: 'var(--bg-tertiary)', borderRadius: '20px', color: 'var(--text-muted)',
                          }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <ChevronRight size={14} color="var(--text-muted)" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddLeadSubmit}
            className="glass"
            onClick={e => e.stopPropagation()}
            style={{
              width: '440px', borderRadius: 'var(--radius-md)', padding: '28px',
              border: '1px solid var(--border)', position: 'relative',
              display: 'flex', flexDirection: 'column', gap: '16px',
              maxHeight: '90vh', overflowY: 'auto',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              ✕
            </button>

            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>👤 Novo Lead</h3>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Nome Completo *</label>
              <input
                type="text" required placeholder="Ex: Rodrigo Mendes"
                value={newLeadName} onChange={e => setNewLeadName(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Telefone (WhatsApp) *</label>
              <input
                type="text" required placeholder="Ex: +55 11 99999-9999"
                value={newLeadPhone} onChange={e => setNewLeadPhone(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>E-mail (Opcional)</label>
              <input
                type="email" placeholder="Ex: rodrigo@email.com"
                value={newLeadEmail} onChange={e => setNewLeadEmail(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Status Inicial</label>
                <select
                  value={newLeadStatus}
                  onChange={e => setNewLeadStatus(e.target.value as any)}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {Object.entries(statusConfig).map(([key, value]) => (
                    <option key={key} value={key}>{value.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Score Inicial ({newLeadScore}%)</label>
                <input
                  type="range" min="0" max="100"
                  value={newLeadScore} onChange={e => setNewLeadScore(parseInt(e.target.value))}
                  style={{ width: '100%', height: '38px', accentColor: 'var(--accent)' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Tags (Separadas por vírgula)</label>
              <input
                type="text" placeholder="Ex: Check-up, Particular, Prioridade"
                value={newLeadTags} onChange={e => setNewLeadTags(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Observações</label>
              <textarea
                value={newLeadNotes} onChange={e => setNewLeadNotes(e.target.value)}
                placeholder="Anotações sobre o lead..."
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
              Salvar Lead
            </button>
          </form>
        </div>
      )}

      {/* Lead Detail Modal */}
      {currentLead && selectedLead && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="glass"
            onClick={e => e.stopPropagation()}
            style={{
              width: '420px', borderRadius: 'var(--radius-md)', padding: '28px',
              border: '1px solid var(--border)', position: 'relative',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <button
              onClick={() => setSelectedLead(null)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              ✕
            </button>

            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '50%',
                background: 'var(--accent-gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.3rem', fontWeight: 700, color: '#fff',
              }}>
                {currentLead.name.charAt(0)}
              </div>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentLead.name}</h3>
                <span style={{
                  padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                  color: statusConfig[currentLead.status]?.color,
                  background: statusConfig[currentLead.status]?.bg,
                }}>
                  {statusConfig[currentLead.status]?.label}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Status do Lead</label>
                <select
                  value={currentLead.status}
                  onChange={e => updateLeadStatus(currentLead.id, e.target.value as any)}
                  style={{
                    width: '100%', padding: '8px 10px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {Object.entries(statusConfig).map(([key, value]) => (
                    <option key={key} value={key}>{value.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                <Phone size={15} color="var(--accent)" />
                <span style={{ fontSize: '0.88rem' }}>{currentLead.phone}</span>
              </div>
              {currentLead.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                  <Mail size={15} color="var(--accent)" />
                  <span style={{ fontSize: '0.88rem' }}>{currentLead.email}</span>
                </div>
              )}
              {currentLead.score !== undefined && (
                <div style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Score de Qualificação</span>
                    <span style={{ fontWeight: 700 }}>{currentLead.score}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '3px' }}>
                    <div style={{
                      height: '100%', width: `${currentLead.score}%`,
                      background: currentLead.score > 70 ? 'var(--success)' : 'var(--warning)',
                      borderRadius: '3px', transition: 'width 0.6s',
                    }} />
                  </div>
                </div>
              )}
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Observações</label>
                <textarea
                  value={currentLead.notes || ''}
                  onChange={e => updateLeadNotes(currentLead.id, e.target.value)}
                  placeholder="Sem anotações. Digite para adicionar..."
                  rows={3}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                    resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5,
                  }}
                />
              </div>
              {currentLead.tags.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {currentLead.tags.map((t, i) => (
                    <span key={i} style={{
                      padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem',
                      background: 'rgba(124,58,237,0.15)', color: 'var(--accent)',
                      border: '1px solid rgba(124,58,237,0.2)',
                    }}>
                      🏷 {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => handleVerConversas(currentLead)}
              className="btn-primary"
              style={{ width: '100%', marginTop: '20px', justifyContent: 'center' }}
            >
              Ver Conversas do Lead
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
