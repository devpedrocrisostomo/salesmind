import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Bot,
  Zap,
  Settings,
  Sparkles,
  LogOut,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, user, logout } = useApp();

  const getMenuItems = () => {
    if (!user) return [];
    if (user.role === 'ADMIN') {
      return [
        { id: 'dashboard', label: 'Dashboard Geral', icon: LayoutDashboard },
        { id: 'companies', label: 'Empresas', icon: Users },
      ];
    }
    if (user.role === 'OPERATOR') {
      return [
        { id: 'chat', label: 'Conversas', icon: MessageSquare },
        { id: 'crm', label: 'CRM / Leads', icon: Users },
      ];
    }
    // Company Owner
    return [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'chat', label: 'Conversas', icon: MessageSquare },
      { id: 'crm', label: 'CRM / Leads', icon: Users },
      { id: 'assistants', label: 'Assistentes', icon: Bot },
      { id: 'automations', label: 'Automações', icon: Zap },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <aside className="glass" style={{
      width: '260px',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border)',
      zIndex: 10,
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border)',
      }}>
        <img
          src="logo.png"
          alt="SalesMind CRM"
          style={{
            height: '52px',
            width: 'auto',
            objectFit: 'contain',
            mixBlendMode: 'screen',
            filter: 'brightness(1.1) contrast(1.1)',
          }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
            (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
          }}
        />
        {/* Fallback when image not found */}
        <div style={{ display: 'none', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'var(--accent-gradient)',
            width: '36px', height: '36px',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px var(--accent-glow)',
          }}>
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>
              Sales<span style={{ color: 'var(--accent)' }}>Mind</span>
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
              {user?.role === 'ADMIN' ? 'Painel de Controle' : 'WhatsApp SaaS'}
            </span>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <nav style={{
        flex: 1,
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: isActive ? 'var(--accent-gradient)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.95rem',
                fontWeight: isActive ? 600 : 500,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'var(--transition)',
                boxShadow: isActive ? '0 4px 12px var(--accent-glow)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                   e.currentTarget.style.background = 'transparent';
                   e.currentTarget.style.color = 'var(--text-secondary)';
                   e.currentTarget.style.transform = 'translateX(0)';
                }
              }}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* User profile footer */}
      <div style={{
        padding: '20px 24px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          color: 'var(--accent)',
          overflow: 'hidden',
          fontSize: '0.9rem',
          flexShrink: 0,
        }}>
          {user?.name.charAt(0) || 'U'}
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name || 'Usuário'}
          </h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {user?.company || (user?.role === 'ADMIN' ? 'Administrador' : 'Acesso Geral')}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {user?.role !== 'ADMIN' && (
            <button 
              className="btn-icon" 
              style={{ width: '30px', height: '30px' }}
              title="Configurações"
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={13} />
            </button>
          )}
          <button 
            className="btn-icon" 
            style={{ width: '30px', height: '30px', color: 'var(--danger)' }}
            title="Sair"
            onClick={logout}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
};
