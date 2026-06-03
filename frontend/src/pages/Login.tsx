import React, { useState } from 'react';
import { Bot, Mail, Lock, AlertCircle, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LoginProps {
  onBack: () => void;
  viewMode: 'login' | 'register';
  setViewMode: (mode: 'login' | 'register') => void;
}

export const Login: React.FC<LoginProps> = ({ onBack, viewMode, setViewMode }) => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (viewMode === 'login') {
        const success = login(email, password);
        if (!success) {
          setError('Credenciais inválidas. Use os atalhos de teste abaixo!');
          setLoading(false);
        }
      } else {
        // Register mock
        if (!name || !email || !password || !company) {
          setError('Preencha todos os campos.');
          setLoading(false);
          return;
        }
        // Auto login as newly registered company owner
        login('owner@clinicacoracao.com.br', 'Demo@123456');
      }
    }, 800);
  };

  const handleQuickLogin = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword(roleEmail.includes('admin') ? 'Admin@123456' : 'Demo@123456');
    setError('');
    setLoading(true);
    setTimeout(() => {
      login(roleEmail, roleEmail.includes('admin') ? 'Admin@123456' : 'Demo@123456');
    }, 500);
  };

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: 'radial-gradient(circle at 10% 20%, rgba(124, 58, 237, 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(168, 85, 247, 0.06) 0%, transparent 45%), var(--bg-primary)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      color: 'var(--text-primary)',
    }}>
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          position: 'absolute', top: '24px', left: '24px',
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px',
          fontSize: '0.9rem', fontWeight: 500, transition: 'var(--transition)',
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#fff'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <ArrowLeft size={16} /> Voltar ao Início
      </button>

      <div className="glass animate-fade-in" style={{
        width: '100%', maxWidth: '440px', borderRadius: 'var(--radius-lg)',
        padding: '36px', border: '1px solid var(--border)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      }}>
        {/* Header logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px', textAlign: 'center' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(124,58,237,0.3)', marginBottom: '12px',
          }}>
            <Bot size={26} color="#fff" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            {viewMode === 'login' ? 'Bem-vindo de volta!' : 'Crie sua conta'}
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {viewMode === 'login'
              ? 'Conecte-se com sua conta de administrador, empresa ou atendente.'
              : 'Comece a escalar o seu atendimento inteligente em minutos.'}
          </p>
        </div>

        {error && (
          <div style={{
            padding: '10px 14px', background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-sm)',
            fontSize: '0.82rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '18px',
          }}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {viewMode === 'register' && (
            <>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Seu Nome</label>
                <input
                  type="text" required placeholder="Ex: Dr. Carlos Silva"
                  value={name} onChange={e => setName(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Nome da Empresa</label>
                <input
                  type="text" required placeholder="Ex: Clínica do Coração"
                  value={company} onChange={e => setCompany(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Endereço de E-mail</label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email" required placeholder="seu@email.com"
                value={email} onChange={e => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Sua Senha</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password" required placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)', fontSize: '0.88rem', outline: 'none',
                }}
              />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px', padding: '12px' }}>
            {loading ? 'Carregando...' : viewMode === 'login' ? 'Entrar no Sistema' : 'Criar minha Conta'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px', fontSize: '0.8rem' }}>
          {viewMode === 'login' ? (
            <span style={{ color: 'var(--text-muted)' }}>
              Não tem conta?{' '}
              <span onClick={() => { setViewMode('register'); setError(''); }} style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>
                Cadastre-se gratuitamente
              </span>
            </span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>
              Já possui conta?{' '}
              <span onClick={() => { setViewMode('login'); setError(''); }} style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}>
                Fazer login
              </span>
            </span>
          )}
        </div>

        {viewMode === 'login' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0 16px 0', gap: '10px' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Atalhos para Teste</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { name: 'Conta de Administrador (Geral)', email: 'admin@salesmind.com.br', color: '#8b5cf6' },
                { name: 'Conta da Empresa (Dono)', email: 'owner@clinicacoracao.com.br', color: '#10b981' },
                { name: 'Conta do Atendente (Operador)', email: 'operator@clinicacoracao.com.br', color: '#06b6d4' },
              ].map((acc, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickLogin(acc.email)}
                  style={{
                    padding: '8px 12px', background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
                    transition: 'var(--transition)', textAlign: 'left',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(124, 58, 237, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.2)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                >
                  <Sparkles size={14} color={acc.color} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.78rem', fontWeight: 600 }}>{acc.name}</p>
                    <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{acc.email}</p>
                  </div>
                  <ArrowRight size={12} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
