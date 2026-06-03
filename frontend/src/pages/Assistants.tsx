import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bot, Book, Plus, Trash2, Save, Settings, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import type { Assistant } from '../context/mockData';

const modelOptions = ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'];

export const Assistants: React.FC = () => {
  const {
    assistants,
    saveAssistant,
    addAssistant,
    deleteAssistant,
    addKnowledgeItem,
    deleteKnowledgeItem,
  } = useApp();

  const [selectedId, setSelectedId] = useState<string>(assistants[0]?.id || '');
  const [expandedSection, setExpandedSection] = useState<string | null>('general');
  const [saved, setSaved] = useState(false);
  const [localAssistant, setLocalAssistant] = useState<Assistant | null>(null);

  // KB Form states
  const [showKBModal, setShowKBModal] = useState(false);
  const [kbTitle, setKbTitle] = useState('');
  const [kbContent, setKbContent] = useState('');
  const [kbType, setKbType] = useState<'TEXT' | 'PDF' | 'DOCX' | 'FAQ' | 'URL'>('TEXT');

  React.useEffect(() => {
    if (selectedId) {
      const found = assistants.find(a => a.id === selectedId);
      if (found) {
        setLocalAssistant({ ...found });
      }
    } else if (assistants.length > 0) {
      setSelectedId(assistants[0].id);
      setLocalAssistant({ ...assistants[0] });
    } else {
      setLocalAssistant(null);
    }
  }, [selectedId, assistants]);

  const handleSelect = (a: Assistant) => {
    setSelectedId(a.id);
    setLocalAssistant({ ...a });
    setExpandedSection('general');
    setSaved(false);
  };

  const handleSave = () => {
    if (localAssistant) {
      saveAssistant(localAssistant);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleAddAssistant = () => {
    const nextNum = assistants.length + 1;
    addAssistant({
      name: `Stella Custom ${nextNum}`,
      avatar: nextNum % 2 === 0 ? '💼' : '🤖',
      description: 'Assistente virtual customizado para a clínica.',
      systemPrompt: 'Você é um assistente virtual empático da Clínica do Coração.',
      temperature: 0.7,
      model: 'gpt-4o-mini',
      isActive: false,
    });
  };

  const handleDeleteAssistant = (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este assistente?')) {
      deleteAssistant(id);
      if (selectedId === id) {
        const remaining = assistants.filter(a => a.id !== id);
        if (remaining.length > 0) {
          setSelectedId(remaining[0].id);
        } else {
          setSelectedId('');
          setLocalAssistant(null);
        }
      }
    }
  };

  const handleAddKBSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbTitle || !kbContent || !localAssistant) return;

    addKnowledgeItem(localAssistant.id, {
      title: kbTitle,
      type: kbType,
      content: kbContent,
      chunks: Math.ceil(kbContent.length / 150) || 1,
      updatedAt: new Date().toLocaleDateString('pt-BR'),
    });

    setKbTitle('');
    setKbContent('');
    setKbType('TEXT');
    setShowKBModal(false);
  };

  const Section: React.FC<{ id: string; title: string; icon: React.ElementType; children: React.ReactNode }> =
    ({ id, title, icon: Icon, children }) => (
      <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
        <button
          onClick={() => setExpandedSection(expandedSection === id ? null : id)}
          style={{
            width: '100%', padding: '14px 18px',
            background: expandedSection === id ? 'rgba(124,58,237,0.08)' : 'var(--bg-secondary)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '10px',
            color: 'var(--text-primary)', transition: 'var(--transition)',
          }}
        >
          <Icon size={16} color={expandedSection === id ? 'var(--accent)' : 'var(--text-muted)'} />
          <span style={{ fontWeight: 600, fontSize: '0.9rem', flex: 1, textAlign: 'left' }}>{title}</span>
          {expandedSection === id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {expandedSection === id && (
          <div style={{ padding: '18px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
            {children}
          </div>
        )}
      </div>
    );

  const selected = localAssistant;

  return (
    <div style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 120px)' }}>
      {/* Assistants list */}
      <div style={{
        width: '260px', flexShrink: 0, borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        background: 'rgba(13,14,24,0.7)',
      }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>Assistentes</span>
          <button className="btn-icon" style={{ padding: '4px' }} onClick={handleAddAssistant}>
            <Plus size={14} />
          </button>
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {assistants.map(a => (
            <div
              key={a.id}
              onClick={() => handleSelect(a)}
              style={{
                padding: '14px 16px', cursor: 'pointer',
                borderBottom: '1px solid var(--border)',
                borderLeft: selectedId === a.id ? '3px solid var(--accent)' : '3px solid transparent',
                background: selectedId === a.id ? 'rgba(124,58,237,0.1)' : 'transparent',
                transition: 'var(--transition)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', minWidth: 0, flex: 1 }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'var(--accent-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', flexShrink: 0,
                }}>
                  {a.avatar}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name}</p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.model}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {a.isActive && (
                  <span style={{
                    width: '6px', height: '6px', borderRadius: '50%',
                    background: 'var(--success)', display: 'inline-block'
                  }} title="Ativo" />
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteAssistant(a.id); }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', display: 'flex', padding: '4px'
                  }}
                  onMouseEnter={el => el.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={el => el.currentTarget.style.color = 'var(--text-muted)'}
                  title="Excluir Assistente"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          {assistants.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              Nenhum assistente cadastrado.
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      {selected ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
          {/* Header */}
          <div className="glass" style={{
            borderRadius: 'var(--radius-md)', padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0,
          }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '50%',
              background: 'var(--accent-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.4rem',
            }}>
              {selected.avatar}
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{selected.name}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {selected.model} · temperatura {selected.temperature}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary"
                style={{ padding: '8px 12px', color: selected.isActive ? 'var(--success)' : 'var(--text-muted)', borderColor: selected.isActive ? 'rgba(16,185,129,0.3)' : 'var(--border)' }}
                onClick={() => setLocalAssistant({ ...selected, isActive: !selected.isActive })}
                title="Ativar/Pausar Assistente no WhatsApp"
              >
                ● {selected.isActive ? 'Online' : 'Offline'}
              </button>
              <button
                className="btn-primary"
                onClick={handleSave}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px' }}
              >
                <Save size={14} />
                {saved ? 'Salvo! ✓' : 'Salvar'}
              </button>
            </div>
          </div>

          {/* Sections */}
          <Section id="general" title="Configurações Gerais" icon={Settings}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
                  Nome do Assistente
                </label>
                <input
                  value={selected.name}
                  onChange={e => setLocalAssistant({ ...selected, name: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px',
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                    fontSize: '0.9rem', outline: 'none',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
                  Modelo OpenAI
                </label>
                <select
                  value={selected.model}
                  onChange={e => setLocalAssistant({ ...selected, model: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px',
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                    fontSize: '0.9rem', outline: 'none', cursor: 'pointer',
                  }}
                >
                  {modelOptions.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
                  Temperatura: <strong style={{ color: 'var(--text-primary)' }}>{selected.temperature}</strong>
                </label>
                <input
                  type="range" min="0" max="1" step="0.1"
                  value={selected.temperature}
                  onChange={e => setLocalAssistant({ ...selected, temperature: parseFloat(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--accent)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>Preciso (0)</span>
                  <span>Criativo (1)</span>
                </div>
              </div>
            </div>
          </Section>

          <Section id="prompt" title="Prompt do Sistema" icon={Bot}>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                Define a personalidade e comportamento do assistente.
              </p>
              <textarea
                value={selected.systemPrompt}
                onChange={e => setLocalAssistant({ ...selected, systemPrompt: e.target.value })}
                rows={8}
                style={{
                  width: '100%', padding: '12px 14px',
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                  fontSize: '0.88rem', outline: 'none', resize: 'vertical',
                  fontFamily: 'inherit', lineHeight: 1.7,
                }}
              />
            </div>
          </Section>

          <Section id="knowledge" title="Base de Conhecimento" icon={Book}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {selected.knowledgeBase.map((kb, i) => (
                <div key={i} style={{
                  padding: '12px 14px', background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', gap: '10px',
                }}>
                  <FileText size={14} color="var(--accent)" />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{kb.title}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {kb.type} · {kb.chunks} chunks · {kb.updatedAt}
                    </p>
                  </div>
                  <button
                    className="btn-icon"
                    style={{ padding: '4px', color: 'var(--danger)' }}
                    onClick={() => deleteKnowledgeItem(selected.id, kb.id)}
                    title="Excluir Documento"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                className="btn-secondary"
                onClick={() => setShowKBModal(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
              >
                <Plus size={14} /> Adicionar Documento
              </button>
            </div>
          </Section>
        </div>
      ) : (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: '12px',
          color: 'var(--text-muted)',
        }}>
          <Bot size={48} style={{ opacity: 0.3 }} />
          <p>Selecione ou crie um assistente</p>
        </div>
      )}

      {/* KB Add Document Modal */}
      {showKBModal && selected && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={() => setShowKBModal(false)}
        >
          <form
            onSubmit={handleAddKBSubmit}
            className="glass"
            onClick={e => e.stopPropagation()}
            style={{
              width: '420px', borderRadius: 'var(--radius-md)', padding: '28px',
              border: '1px solid var(--border)', position: 'relative',
              display: 'flex', flexDirection: 'column', gap: '16px',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <button
              type="button"
              onClick={() => setShowKBModal(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              ✕
            </button>

            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>📂 Adicionar Documento</h3>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Título do Documento</label>
              <input
                type="text" required placeholder="Ex: Tabela de Preços Convênios"
                value={kbTitle} onChange={e => setKbTitle(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Formato</label>
              <select
                value={kbType}
                onChange={e => setKbType(e.target.value as any)}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="TEXT">Texto Livre</option>
                <option value="PDF">Arquivo PDF</option>
                <option value="DOCX">Documento Word</option>
                <option value="FAQ">Perguntas & Respostas (FAQ)</option>
                <option value="URL">Página Web (URL)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Conteúdo</label>
              <textarea
                required placeholder="Insira o texto completo que a IA utilizará como base de conhecimento RAG..."
                value={kbContent} onChange={e => setKbContent(e.target.value)}
                rows={6}
                style={{
                  width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  resize: 'none', fontFamily: 'inherit', lineHeight: 1.5,
                }}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '8px' }}>
              Processar e Salvar RAG
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
