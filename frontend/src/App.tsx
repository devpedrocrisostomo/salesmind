import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Chat } from './pages/Chat';
import { CRM } from './pages/CRM';
import { Assistants } from './pages/Assistants';
import { Automations } from './pages/Automations';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Building2, Users, Bot, Layers, ArrowUpRight } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="animate-fade-in">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Painel Administrativo Geral 🌐</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '0.95rem' }}>
          Visão consolidada de todas as empresas e recursos do SalesMind SaaS.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {[
          { title: 'Empresas Ativas', value: '42', icon: Building2, color: 'var(--accent)' },
          { title: 'Usuários Totais', value: '184', icon: Users, color: '#06b6d4' },
          { title: 'Assistentes IA', value: '68', icon: Bot, color: '#10b981' },
          { title: 'Receita Recorrente (MRR)', value: 'R$ 14.850', icon: Layers, color: '#f59e0b' },
        ].map((item, i) => (
          <div key={i} className="glass animate-fade-in" style={{ padding: '24px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>{item.title}</p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '6px' }}>{item.value}</h3>
            </div>
            <div style={{ width: '46px', height: '46px', borderRadius: 'var(--radius-sm)', background: `${item.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <item.icon size={22} color={item.color} />
            </div>
          </div>
        ))}
      </div>

      <div className="glass animate-fade-in" style={{ borderRadius: 'var(--radius-md)', padding: '24px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '16px' }}>Últimas Atividades do Sistema</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { msg: 'Nova empresa cadastrada: Advocacia Ramos', time: 'Há 12 minutos', badge: 'Cadastro' },
            { msg: 'Faturamento de assinatura aprovado: Clínica do Coração (Pro)', time: 'Há 1 hora', badge: 'Financeiro' },
            { msg: 'Stella IA respondeu a 1.200 requisições nas últimas 24h', time: 'Há 2 horas', badge: 'IA Core' },
          ].map((act, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', background: 'rgba(124,58,237,0.15)', padding: '2px 8px', borderRadius: '20px' }}>
                  {act.badge}
                </span>
                <span style={{ fontSize: '0.88rem' }}>{act.msg}</span>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{act.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CompaniesAdminPage: React.FC = () => {
  const [companies] = useState([
    { name: 'Clínica do Coração', slug: 'clinica-coracao', segment: 'Saúde', plan: 'Pro', status: 'Ativo', users: 3, assistants: 1 },
    { name: 'Advocacia Ramos', slug: 'advocacia-ramos', segment: 'Jurídico', plan: 'Starter', status: 'Ativo', users: 1, assistants: 1 },
    { name: 'Ecommerce Express', slug: 'ecommerce-express', segment: 'Vendas', plan: 'Enterprise', status: 'Ativo', users: 12, assistants: 4 },
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Gestão de Empresas Clientes</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>Gerencie as contas ativas no SaaS.</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Empresa', 'Segmento', 'Plano', 'Status', 'Usuários', 'Assistentes', ''].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {companies.map((c, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: '0.88rem' }}>{c.name}</td>
                <td style={{ padding: '12px 16px', fontSize: '0.85rem' }}>{c.segment}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(124,58,237,0.15)', color: 'var(--accent)' }}>
                    {c.plan}
                  </span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>
                    {c.status}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '0.85rem' }}>{c.users}</td>
                <td style={{ padding: '12px 16px', fontSize: '0.85rem' }}>{c.assistants}</td>
                <td style={{ padding: '12px 16px' }}><button className="btn-icon" style={{ width: '28px', height: '28px' }}><ArrowUpRight size={12} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SettingsPage: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '640px' }}>
    <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '24px' }}>
      <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>🔗 Integração WhatsApp</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[
          { label: 'Token de Acesso', value: '••••••••••••••••••••••••••••••••' },
          { label: 'Número do WhatsApp', value: '+55 (11) 99999-0000' },
          { label: 'Webhook URL', value: 'https://api.salesmind.com.br/webhooks/whatsapp' },
        ].map((item, i) => (
          <div key={i}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>{item.label}</label>
            <input
              readOnly
              value={item.value}
              style={{
                width: '100%', padding: '10px 12px',
                background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)',
                fontSize: '0.88rem', outline: 'none',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const { activeTab, user } = useApp();

  const renderPage = () => {
    if (user?.role === 'ADMIN') {
      switch (activeTab) {
        case 'dashboard': return <AdminDashboard />;
        case 'companies': return <CompaniesAdminPage />;
        default: return <AdminDashboard />;
      }
    }

    switch (activeTab) {
      case 'dashboard':   return <Dashboard />;
      case 'chat':        return <Chat />;
      case 'crm':         return <CRM />;
      case 'assistants':  return <Assistants />;
      case 'automations': return <Automations />;
      case 'settings':    return <SettingsPage />;
      default:            return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header />
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', position: 'relative' }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

const AuthContainer: React.FC = () => {
  const { currentView, setCurrentView } = useApp();
  const [loginMode, setLoginMode] = useState<'login' | 'register'>('login');

  if (currentView === 'landing') {
    return <LandingPage onNavigate={(mode) => { setLoginMode(mode); setCurrentView('login'); }} />;
  }

  if (currentView === 'login') {
    return <Login onBack={() => setCurrentView('landing')} viewMode={loginMode} setViewMode={setLoginMode} />;
  }

  return <AppContent />;
};

function App() {
  return (
    <AppProvider>
      <AuthContainer />
    </AppProvider>
  );
}

export default App;
