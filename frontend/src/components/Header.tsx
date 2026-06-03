import React from 'react';
import { useApp } from '../context/AppContext';
import { Bell, Wifi } from 'lucide-react';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Visão geral do atendimento' },
  chat: { title: 'Conversas', subtitle: 'Atendimento em tempo real' },
  crm: { title: 'CRM / Leads', subtitle: 'Gestão de oportunidades' },
  assistants: { title: 'Assistentes IA', subtitle: 'Configuração e base de conhecimento' },
  automations: { title: 'Automações', subtitle: 'Regras de resposta automática' },
  settings: { title: 'Configurações', subtitle: 'Configurações da conta e integração' },
};

export const Header: React.FC = () => {
  const { activeTab, conversations, metrics } = useApp();
  const page = pageTitles[activeTab] || { title: 'SalesMind', subtitle: '' };
  const openCount = conversations.filter(c => c.status === 'OPEN' || c.status === 'IN_PROGRESS').length;

  return (
    <header style={{
      height: '72px',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--border)',
      background: 'rgba(11, 12, 20, 0.6)',
      backdropFilter: 'blur(8px)',
      flexShrink: 0,
      zIndex: 5,
    }}>
      {/* Page title */}
      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.2 }}>
          {page.title}
        </h2>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {page.subtitle}
        </p>
      </div>

      {/* Right section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          background: 'var(--bg-tertiary)',
          borderRadius: '20px',
          border: '1px solid var(--border)',
          fontSize: '0.8rem',
        }}>
          <Wifi size={14} color="var(--success)" />
          <span style={{ color: 'var(--text-secondary)' }}>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>{openCount}</span> ativos
          </span>
          <span style={{ color: 'var(--border)', margin: '0 2px' }}>·</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{metrics.totalMessages.toLocaleString('pt-BR')}</span> msgs
          </span>
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button className="btn-icon">
            <Bell size={16} />
          </button>
          {openCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: 'var(--accent)',
              color: '#fff',
              fontSize: '0.6rem',
              fontWeight: 700,
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {openCount}
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
