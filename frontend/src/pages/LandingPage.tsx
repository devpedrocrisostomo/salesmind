import React, { useState, useEffect } from 'react';
import {
  Bot, MessageSquare, Zap, ArrowRight, Heart, Menu, X,
  CheckCircle, TrendingUp, Target, Brain, BarChart3,
  ChevronDown, Play, Shield, Cpu,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (view: 'login' | 'register') => void;
}



/* ── agents data ─────────────────────────────────── */
const AGENTS = [
  {
    icon: Target,
    color: '#7c3aed',
    glow: 'rgba(124,58,237,0.25)',
    name: 'Agente Prospector',
    role: 'Captação de Leads',
    desc: 'Identifica oportunidades na sua base de contatos, reativa leads inativos e inicia conversas personalizadas no momento certo — 24h por dia, sem descanso.',
    tags: ['Prospecção Ativa', 'Follow-up Automático', 'Segmentação Inteligente'],
  },
  {
    icon: Brain,
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.25)',
    name: 'Agente Consultor',
    role: 'Qualificação & Atendimento',
    desc: 'Responde dúvidas, qualifica o cliente com perguntas estratégicas e transiciona para o humano no momento ideal. Treinado com o conhecimento da sua empresa.',
    tags: ['Base de Conhecimento', 'Handoff Inteligente', 'Multi-idioma'],
  },
  {
    icon: BarChart3,
    color: '#10b981',
    glow: 'rgba(16,185,129,0.25)',
    name: 'Agente Analista',
    role: 'Métricas & Inteligência',
    desc: 'Monitora cada interação, gera relatórios de conversão, aponta gargalos no funil e sugere melhorias baseadas em dados reais do seu negócio.',
    tags: ['Dashboard em Tempo Real', 'ROI por Agente', 'Relatórios Automáticos'],
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeAgent, setActiveAgent] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navLinks = [
    { label: 'Agentes IA', id: 'agents' },
    { label: 'Como Funciona', id: 'how' },
    { label: 'Planos', id: 'pricing' },
    { label: 'Sobre', id: 'about' },
  ];

  const agent = AGENTS[activeAgent];

  return (
    <div className="lp-root">

      {/* ═══════════════════════════════════════
          NAVBAR
      ══════════════════════════════════════ */}
      <nav className={`lp-nav${scrolled ? ' lp-nav-scrolled' : ''}`}>
        <div className="lp-logo" onClick={() => scrollTo('hero')} style={{ cursor: 'pointer' }}>
          <img
            src="logo.png"
            alt="SalesMind CRM"
            style={{ height: '44px', width: 'auto', objectFit: 'contain' }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
              (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
            }}
          />
          <div style={{ display: 'none', alignItems: 'center', gap: '10px' }}>
            <div className="lp-logo-icon"><Bot size={20} color="#fff" /></div>
            <span className="lp-logo-text">Sales<span className="gradient-text">Mind</span></span>
          </div>
        </div>

        <div className="lp-nav-links">
          {navLinks.map(l => (
            <button key={l.id} className="lp-nav-link" onClick={() => scrollTo(l.id)}>{l.label}</button>
          ))}
        </div>

        <div className="lp-nav-auth">
          <button className="btn btn-secondary lp-btn-sm" onClick={() => onNavigate('login')}>Entrar</button>
          <button className="btn btn-primary lp-btn-sm" onClick={() => onNavigate('register')}>
            Começar Grátis
          </button>
        </div>

        <button className="lp-hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lp-mobile-menu glass">
          {navLinks.map(l => (
            <button key={l.id} className="lp-mobile-link" onClick={() => scrollTo(l.id)}>{l.label}</button>
          ))}
          <div className="lp-mobile-auth">
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { onNavigate('login'); setMenuOpen(false); }}>Entrar</button>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { onNavigate('register'); setMenuOpen(false); }}>Começar Grátis</button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section id="hero" className="lp-hero">
        {/* Background glow orbs */}
        <div className="lp-orb lp-orb-1" />
        <div className="lp-orb lp-orb-2" />

        <div className="lp-hero-inner">
          <div className="lp-badge animate-fade-in">
            <Cpu size={12} /> Projeto de portfólio · dados e planos fictícios
          </div>

          <h1 className="lp-hero-h1 animate-fade-in">
            Sua equipe de vendas trabalha.<br />
            Nossos <span className="gradient-text">Agentes de IA</span><br />
            nunca param.
          </h1>

          <p className="lp-hero-desc animate-fade-in">
            Transforme o WhatsApp no seu melhor vendedor. Agentes especializados prospectam, qualificam e convertem clientes — 24 horas por dia, 7 dias por semana, sem salário extra.
          </p>

          <div className="lp-hero-actions animate-fade-in">
            <button className="btn btn-primary lp-btn-xl" onClick={() => onNavigate('register')}>
              Ativar meus Agentes <ArrowRight size={18} />
            </button>
            <button className="btn lp-btn-ghost lp-btn-xl" onClick={() => scrollTo('agents')}>
              <Play size={15} style={{ fill: 'currentColor' }} /> Ver como funciona
            </button>
          </div>

        </div>

        <div className="lp-scroll-hint" onClick={() => scrollTo('agents')}>
          <ChevronDown size={20} />
        </div>
      </section>

      {/* ═══════════════════════════════════════
          LOGOS / SOCIAL PROOF BAR
      ══════════════════════════════════════ */}
      <div className="lp-logos-bar">
        <div className="lp-logos-inner">
          <span className="lp-logos-label">Integrações previstas no projeto</span>
          <div className="lp-logos-list">
            {['WhatsApp Business API', 'OpenAI GPT-4o', 'Claude 3.5', 'Evolution API', 'Webhooks'].map((l, i) => (
              <div key={i} className="lp-logo-pill">{l}</div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          AGENTS SHOWCASE
      ══════════════════════════════════════ */}
      <section id="agents" className="lp-agents-section">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-badge">
              <Bot size={12} /> Agentes Especializados
            </div>
            <h2 className="lp-section-title" style={{ marginTop: '16px' }}>
              Uma equipe de IA completa<br />
              <span className="gradient-text">trabalhando para você</span>
            </h2>
            <p className="lp-section-sub">
              Cada agente tem um papel estratégico no funil de vendas. Juntos, eles cobrem todo o ciclo — do primeiro contato ao fechamento.
            </p>
          </div>

          {/* Agent tabs */}
          <div className="lp-agent-tabs">
            {AGENTS.map((a, i) => (
              <button
                key={i}
                className={`lp-agent-tab${activeAgent === i ? ' lp-agent-tab-active' : ''}`}
                onClick={() => setActiveAgent(i)}
                style={{ '--agent-color': a.color } as React.CSSProperties}
              >
                <a.icon size={18} />
                <span>{a.name}</span>
              </button>
            ))}
          </div>

          {/* Agent detail card */}
          <div className="lp-agent-card glass" style={{ '--agent-color': agent.color, '--agent-glow': agent.glow } as React.CSSProperties}>
            <div className="lp-agent-card-left">
              <div className="lp-agent-icon-lg" style={{ background: `${agent.color}18`, border: `1px solid ${agent.color}40` }}>
                <agent.icon size={36} color={agent.color} />
              </div>
              <div>
                <p className="lp-agent-role" style={{ color: agent.color }}>{agent.role}</p>
                <h3 className="lp-agent-name">{agent.name}</h3>
              </div>
            </div>

            <div className="lp-agent-card-right">
              <p className="lp-agent-desc">{agent.desc}</p>

              <div className="lp-agent-tags">
                {agent.tags.map((t, i) => (
                  <span key={i} className="lp-agent-tag" style={{ borderColor: `${agent.color}30`, color: agent.color }}>
                    <CheckCircle size={12} /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════ */}
      <section id="how" className="lp-how-section">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-badge"><Zap size={12} /> Simples de Implementar</div>
            <h2 className="lp-section-title" style={{ marginTop: '16px' }}>
              Do zero ao vendendo em <span className="gradient-text">menos de 24h</span>
            </h2>
          </div>

          <div className="lp-steps">
            {[
              {
                n: '01', icon: Brain, title: 'Conecte seu WhatsApp',
                desc: 'Integre com a API Oficial do WhatsApp em menos de 5 minutos. Sem complicação técnica.',
              },
              {
                n: '02', icon: Bot, title: 'Treine seus Agentes',
                desc: 'Faça upload dos seus produtos, FAQs, scripts de vendas e regras de negócio. A IA aprende tudo.',
              },
              {
                n: '03', icon: MessageSquare, title: 'Ative e Monitore',
                desc: 'Seus agentes entram em ação imediatamente. Acompanhe tudo em tempo real no dashboard.',
              },
              {
                n: '04', icon: TrendingUp, title: 'Escale sem limites',
                desc: 'Atenda centenas de clientes simultaneamente enquanto sua equipe foca no estratégico.',
              },
            ].map((step, i) => (
              <div key={i} className="lp-step">
                <div className="lp-step-number">{step.n}</div>
                <div className="lp-step-icon-wrap glass">
                  <step.icon size={24} color="var(--accent)" />
                </div>
                <h3 className="lp-step-title">{step.title}</h3>
                <p className="lp-step-desc">{step.desc}</p>
                {i < 3 && <div className="lp-step-connector" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          PRICING
      ══════════════════════════════════════ */}
      <section id="pricing" className="lp-pricing-section">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-badge"><Shield size={12} /> Sem fidelidade · Cancele quando quiser</div>
            <h2 className="lp-section-title" style={{ marginTop: '16px' }}>
              Planos que crescem <span className="gradient-text">com o seu negócio</span>
            </h2>
          </div>

          <div className="lp-pricing-grid">
            {[
              {
                name: 'Starter', emoji: '🌱',
                price: 'R$ 97', period: '/mês',
                desc: 'Para quem está começando com automação',
                color: '#10b981',
                features: ['1 Agente IA Consultor', '1.000 mensagens/mês', 'CRM básico integrado', 'Dashboard de métricas', 'Suporte por chat'],
                cta: 'Começar agora',
                popular: false,
              },
              {
                name: 'Growth', emoji: '🚀',
                price: 'R$ 297', period: '/mês',
                desc: 'Para empresas em aceleração de vendas',
                color: '#7c3aed',
                features: ['3 Agentes IA (Prospector + Consultor + Analista)', '10.000 mensagens/mês', 'CRM avançado + Kanban', 'Follow-up automático', 'RAG com base de conhecimento', 'Suporte prioritário 12h'],
                cta: 'Escalar minhas vendas',
                popular: true,
              },
              {
                name: 'Enterprise', emoji: '🏢',
                price: 'Sob consulta', period: '',
                desc: 'Para operações de grande escala',
                color: '#06b6d4',
                features: ['Agentes ilimitados', 'Mensagens ilimitadas', 'API dedicada + Webhooks', 'Integrações personalizadas', 'CSM dedicado + Onboarding'],
                cta: 'Falar com especialista',
                popular: false,
              },
            ].map((plan, i) => (
              <div key={i} className={`lp-plan-card glass${plan.popular ? ' lp-plan-popular' : ''}`}
                style={{ '--plan-color': plan.color } as React.CSSProperties}>
                {plan.popular && <span className="lp-plan-badge">Plano intermediário</span>}

                <div className="lp-plan-header">
                  <span className="lp-plan-emoji">{plan.emoji}</span>
                  <div>
                    <h3 className="lp-plan-name">{plan.name}</h3>
                    <p className="lp-plan-desc">{plan.desc}</p>
                  </div>
                </div>

                <div className="lp-plan-price-row">
                  <span className="lp-plan-price-value">{plan.price}</span>
                  {plan.period && <span className="lp-plan-price-period">{plan.period}</span>}
                </div>

                <button
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%', padding: '13px' }}
                  onClick={() => onNavigate('register')}
                >
                  {plan.cta} {plan.popular && <ArrowRight size={14} />}
                </button>

                <div className="lp-plan-divider" />

                <ul className="lp-plan-features">
                  {plan.features.map((f, fi) => (
                    <li key={fi} className="lp-plan-feature-item">
                      <CheckCircle size={14} color={plan.color} style={{ flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          ABOUT
      ══════════════════════════════════════ */}
      <section id="about" className="lp-about-section">
        <div className="lp-container">
            <div className="lp-about-text">
              <div className="lp-badge" style={{ alignSelf: 'flex-start' }}>
                <Brain size={12} /> Sobre a SalesMind
              </div>
              <h2 className="lp-section-title" style={{ textAlign: 'left', marginTop: '20px' }}>
                Um protótipo de <span className="gradient-text">atendimento com IA</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginTop: '16px', fontSize: '0.95rem' }}>
                A <strong style={{ color: '#fff' }}>SalesMind</strong> é um projeto de portfólio de Pedro Crisóstomo. Ele mostra como uma empresa poderia atender pelo WhatsApp com agentes de IA e acompanhar os contatos em um CRM.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginTop: '12px', fontSize: '0.95rem' }}>
                A demonstração roda só no navegador, com dados fictícios. A empresa, os planos e os preços desta página também são fictícios.
              </p>
            </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════ */}
      <section className="lp-cta-section">
        <div className="lp-cta-orb" />
        <div className="lp-container lp-cta-inner">
          <div className="lp-badge">
            <Zap size={12} /> Começe hoje mesmo
          </div>
          <h2 className="lp-cta-title">
            Seus concorrentes já estão usando IA.<br />
            <span className="gradient-text">E você?</span>
          </h2>
          <p className="lp-cta-desc">
            Entre com uma das contas de teste e explore o painel.
          </p>
          <div className="lp-hero-actions">
            <button className="btn btn-primary lp-btn-xl" onClick={() => onNavigate('register')}>
              Ativar meus Agentes <ArrowRight size={18} />
            </button>
            <button className="btn btn-secondary lp-btn-xl" onClick={() => onNavigate('login')}>
              Já tenho conta
            </button>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            ✓ Cancele quando quiser &nbsp;·&nbsp; ✓ Suporte em português &nbsp;·&nbsp; ✓ Dados fictícios
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <div className="lp-logo">
              <img
                src="logo.png"
                alt="SalesMind CRM"
                style={{ height: '36px', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                }}
              />
              <div style={{ display: 'none', alignItems: 'center', gap: '8px' }}>
                <div className="lp-logo-icon"><Bot size={18} color="#fff" /></div>
                <span className="lp-logo-text">Sales<span style={{ color: 'var(--accent)' }}>Mind</span></span>
              </div>
            </div>
            <span className="lp-footer-copy">© 2026 SalesMind. Todos os direitos reservados.</span>
          </div>

          <div className="lp-footer-links">
            {navLinks.map(l => (
              <button key={l.id} className="lp-nav-link" onClick={() => scrollTo(l.id)} style={{ fontSize: '0.82rem' }}>
                {l.label}
              </button>
            ))}
          </div>

          <div className="lp-footer-made">
            Feito com <Heart size={11} color="var(--danger)" /> no Brasil
          </div>
        </div>
      </footer>
    </div>
  );
};

/* ── Float Card sub-component ─────────────────── */
