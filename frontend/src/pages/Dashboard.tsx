import React from 'react';
import { useApp } from '../context/AppContext';
import {
  MessageSquare, Users, TrendingUp, DollarSign,
  ArrowUpRight, ArrowDownRight, Bot, Clock
} from 'lucide-react';

const MetricCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
  trend?: { value: string; up: boolean };
}> = ({ title, value, subtitle, icon: Icon, color, trend }) => (
  <div className="glass animate-fade-in" style={{
    borderRadius: 'var(--radius-md)',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    transition: 'var(--transition)',
    cursor: 'default',
  }}
    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
    onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
  >
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {title}
        </p>
        <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '6px', letterSpacing: '-1px' }}>
          {value}
        </h3>
        {subtitle && (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {subtitle}
          </p>
        )}
      </div>
      <div style={{
        width: '46px', height: '46px', borderRadius: 'var(--radius-sm)',
        background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 4px 15px ${color}55`,
      }}>
        <Icon size={22} color="#fff" />
      </div>
    </div>
    {trend && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {trend.up
          ? <ArrowUpRight size={14} color="var(--success)" />
          : <ArrowDownRight size={14} color="var(--danger)" />}
        <span style={{ fontSize: '0.8rem', color: trend.up ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
          {trend.value}
        </span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs. semana anterior</span>
      </div>
    )}
  </div>
);

/*
const MiniChart: React.FC<{ data: { date: string; messages: number }[] }> = ({ data }) => {
  const max = Math.max(...data.map(d => d.messages));
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '60px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
          <div
            style={{
              width: '100%',
              height: `${(d.messages / max) * 52}px`,
              borderRadius: '4px 4px 0 0',
              background: i === data.length - 1
                ? 'var(--accent-gradient)'
                : 'var(--bg-tertiary)',
              transition: 'var(--transition)',
            }}
            title={`${d.date}: ${d.messages} msgs`}
          />
        </div>
      ))}
    </div>
  );
};
*/

export const Dashboard: React.FC = () => {
  const { metrics, conversations, leads } = useApp();

  const openChats = conversations.filter(c => c.status === 'OPEN').length;
  const inProgress = conversations.filter(c => c.status === 'IN_PROGRESS').length;
  const newLeads = leads.filter(l => l.status === 'NEW_LEAD').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Greeting */}
      <div className="animate-fade-in">
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          Bom dia, Ana! 👋
        </h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '0.95rem' }}>
          Aqui está o resumo de hoje para a <strong style={{ color: 'var(--text-secondary)' }}>Clínica do Coração</strong>.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <MetricCard
          title="Conversas Ativas"
          value={metrics.activeConversations}
          subtitle={`${openChats} abertas · ${inProgress} em andamento`}
          icon={MessageSquare}
          color="var(--accent)"
          trend={{ value: '+12%', up: true }}
        />
        <MetricCard
          title="Total de Mensagens"
          value={metrics.totalMessages.toLocaleString('pt-BR')}
          subtitle="Neste mês"
          icon={TrendingUp}
          color="#06b6d4"
          trend={{ value: '+8%', up: true }}
        />
        <MetricCard
          title="Leads Gerados"
          value={metrics.totalLeads}
          subtitle={`${newLeads} novos leads aguardando`}
          icon={Users}
          color="#10b981"
          trend={{ value: '+23%', up: true }}
        />
        <MetricCard
          title="Custo OpenAI"
          value={`R$ ${metrics.openaiCost.toFixed(2)}`}
          subtitle="Gasto com tokens de IA"
          icon={DollarSign}
          color="#f59e0b"
          trend={{ value: '-5%', up: false }}
        />
      </div>

      {/* Charts + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '16px' }}>
        {/* Messages chart */}
        <div className="glass animate-fade-in" style={{ borderRadius: 'var(--radius-md)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Volume de Mensagens</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>Últimos 8 dias</p>
            </div>
            <div style={{
              padding: '6px 12px', background: 'rgba(124,58,237,0.1)', borderRadius: '20px',
              fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600, border: '1px solid rgba(124,58,237,0.2)'
            }}>
              +18% esta semana
            </div>
          </div>

          {/* Bar Chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {metrics.dailyMetrics.map((day, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px', textAlign: 'right', flexShrink: 0 }}>
                  {day.date}
                </span>
                <div style={{ flex: 1, height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(day.messages / 800) * 100}%`,
                    background: i === metrics.dailyMetrics.length - 1
                      ? 'var(--accent-gradient)'
                      : 'linear-gradient(90deg, #4f46e5, #7c3aed)',
                    borderRadius: '4px',
                    transition: 'width 0.8s ease',
                  }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', width: '36px', textAlign: 'right', flexShrink: 0 }}>
                  {day.messages}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Status summary */}
          <div className="glass animate-fade-in" style={{ borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>Status dos Atendimentos</h3>
            {[
              { label: 'Abertas (IA ativa)', value: openChats, color: 'var(--success)', total: metrics.activeConversations },
              { label: 'Com Operador', value: inProgress, color: 'var(--warning)', total: metrics.activeConversations },
              { label: 'Fechadas Hoje', value: metrics.closedConversations, color: 'var(--text-muted)', total: metrics.totalConversations },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: i < 2 ? '14px' : 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{item.value}</span>
                </div>
                <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, (item.value / (item.total || 1)) * 100)}%`,
                    background: item.color,
                    borderRadius: '2px',
                    transition: 'width 0.8s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Assistants card */}
          <div className="glass animate-fade-in" style={{ borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <Bot size={18} color="var(--accent)" />
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Assistente Ativo</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                background: 'var(--accent-gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <span style={{ fontSize: '1.2rem' }}>🤖</span>
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Stella</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>gpt-4o-mini · temp. 0.7</p>
              </div>
              <div style={{
                marginLeft: 'auto', padding: '4px 10px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: '20px', fontSize: '0.72rem',
                color: 'var(--success)', fontWeight: 600,
              }}>
                Online
              </div>
            </div>
            <div style={{
              marginTop: '14px', padding: '10px 14px',
              background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <Clock size={12} color="var(--text-muted)" />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tempo médio de resposta: <strong style={{ color: 'var(--text-primary)' }}>1.2s</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
