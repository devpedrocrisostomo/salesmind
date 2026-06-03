import React, { useState, useEffect } from 'react';
import {
  Bot, MessageSquare, Zap, Users, ArrowRight, Heart, Menu, X,
  CheckCircle, TrendingUp, Clock, Target, Brain, BarChart3,
  ChevronDown, Star, Play, Shield, Cpu,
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
    metrics: [{ label: 'Leads reativados/mês', value: '+340%' }],
    tags: ['Prospecção Ativa', 'Follow-up Automático', 'Segmentação Inteligente'],
  },
  {
    icon: Brain,
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.25)',
    name: 'Agente Consultor',
    role: 'Qualificação & Atendimento',
    desc: 'Responde dúvidas, qualifica o cliente com perguntas estratégicas e transiciona para o humano no momento ideal. Treinado com o conhecimento da sua empresa.',
    metrics: [{ label: 'Tempo de resposta', value: '< 3s' }],
    tags: ['Base de Conhecimento', 'Handoff Inteligente', 'Multi-idioma'],
  },
  {
    icon: BarChart3,
    color: '#10b981',
    glow: 'rgba(16,185,129,0.25)',
    name: 'Agente Analista',
    role: 'Métricas & Inteligência',
    desc: 'Monitora cada interação, gera relatórios de conversão, aponta gargalos no funil e sugere melhorias baseadas em dados reais do seu negócio.',
    metrics: [{ label: 'Aumento em conversão', value: '+180%' }],
    tags: ['Dashboard em Tempo Real', 'ROI por Agente', 'Relatórios Automáticos'],
  },
];

/* ── testimonials ────────────────────────────────── */
const TESTIMONIALS = [
  {
    name: 'Fernanda Carvalho',
    role: 'Diretora Comercial',
    company: 'MedClin Saúde',
    text: 'Em 30 dias aumentamos o agendamento de consultas em 220%. O agente consultor é impressionante — os pacientes nem percebem que é IA.',
    stars: 5,
  },
  {
    name: 'Rafael Moura',
    role: 'CEO',
    company: 'Advocacia Moura & Silva',
    text: 'Conseguimos triplicar a captação de clientes sem contratar mais ninguém. A IA qualifica melhor que muitos atendentes humanos.',
    stars: 5,
  },
  {
    name: 'Beatriz Alves',
    role: 'Gestora de Vendas',
    company: 'ConstruFlex',
    text: 'O follow-up automático recuperou contratos que achávamos perdidos. ROI acima de 800% no primeiro mês.',
    stars: 5,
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
            <Cpu size={12} /> Powered by GPT-4o & Claude 3.5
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

          <div className="lp-hero-social animate-fade-in">
            <div className="lp-avatar-stack">
              {['FC', 'RM', 'BA', 'JP'].map((i, n) => (
                <div key={n} className="lp-avatar" style={{ zIndex: 4 - n, left: `${n * 24}px` }}>{i}</div>
              ))}
            </div>
            <div className="lp-hero-social-text">
              <div className="lp-stars">{'★'.repeat(5)}</div>
              <span><strong>+2.000 empresas</strong> já escalam com a SalesMind</span>
            </div>
          </div>

          {/* Floating metrics */}
          <div className="lp-floating-metrics">
            <FloatCard value="+340%" label="Leads reativados" color="#7c3aed" />
            <FloatCard value="24/7" label="Disponibilidade" color="#06b6d4" />
            <FloatCard value="+180%" label="Conversão" color="#10b981" />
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
          <span className="lp-logos-label">Integrado com as principais plataformas</span>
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

              <div className="lp-agent-metric" style={{ background: `${agent.color}10`, borderColor: `${agent.color}30` }}>
                <TrendingUp size={16} color={agent.color} />
                <span style={{ color: agent.color, fontWeight: 800, fontSize: '1.4rem' }}>{agent.metrics[0].value}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{agent.metrics[0].label}</span>
              </div>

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
          RESULTS / METRICS STRIP
      ══════════════════════════════════════ */}
      <div className="lp-results-strip">
        <div className="lp-container lp-results-inner">
          {[
            { value: '2.847', suffix: '+', label: 'Empresas Ativas', icon: Users },
            { value: '12', suffix: 'M+', label: 'Mensagens Processadas', icon: MessageSquare },
            { value: '98', suffix: '%', label: 'Satisfação dos Clientes', icon: Star },
            { value: '4.2', suffix: 'x', label: 'ROI Médio em 60 dias', icon: TrendingUp },
          ].map((m, i) => (
            <div key={i} className="lp-result-item">
              <m.icon size={20} color="var(--accent)" style={{ marginBottom: '8px' }} />
              <div className="lp-result-value">
                {m.value}<span className="lp-result-suffix">{m.suffix}</span>
              </div>
              <div className="lp-result-label">{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════ */}
      <section className="lp-testimonials-section">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-badge"><Star size={12} /> Cases Reais</div>
            <h2 className="lp-section-title" style={{ marginTop: '16px' }}>
              Empresas que já <span className="gradient-text">transformaram</span> seus resultados
            </h2>
          </div>

          <div className="lp-testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="lp-testimonial glass">
                <div className="lp-testimonial-stars">{'★'.repeat(t.stars)}</div>
                <p className="lp-testimonial-text">"{t.text}"</p>
                <div className="lp-testimonial-author">
                  <div className="lp-testimonial-avatar">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="lp-testimonial-name">{t.name}</p>
                    <p className="lp-testimonial-role">{t.role} · {t.company}</p>
                  </div>
                </div>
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
                features: ['Agentes ilimitados', 'Mensagens ilimitadas', 'API dedicada + Webhooks', 'Integrações personalizadas', 'SLA 99,9% garantido', 'CSM dedicado + Onboarding'],
                cta: 'Falar com especialista',
                popular: false,
              },
            ].map((plan, i) => (
              <div key={i} className={`lp-plan-card glass${plan.popular ? ' lp-plan-popular' : ''}`}
                style={{ '--plan-color': plan.color } as React.CSSProperties}>
                {plan.popular && <span className="lp-plan-badge">Mais escolhido 🔥</span>}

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
          <div className="lp-about-grid">
            <div className="lp-about-text">
              <div className="lp-badge" style={{ alignSelf: 'flex-start' }}>
                <Brain size={12} /> Sobre a SalesMind
              </div>
              <h2 className="lp-section-title" style={{ textAlign: 'left', marginTop: '20px' }}>
                Construída por quem entende de <span className="gradient-text">vendas e tecnologia</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginTop: '16px', fontSize: '0.95rem' }}>
                A <strong style={{ color: '#fff' }}>SalesMind</strong> nasceu da frustração de ver equipes inteiras perdendo tempo com tarefas repetitivas enquanto oportunidades escapavam. Reunimos especialistas em IA, vendas e produto para criar a solução que toda empresa merece ter.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginTop: '12px', fontSize: '0.95rem' }}>
                Nossa plataforma não é um chatbot. É uma equipe de agentes inteligentes, cada um treinado para uma função específica no seu funil, trabalhando de forma coordenada para gerar resultados reais e mensuráveis.
              </p>
              <div className="lp-about-pillars">
                {[
                  { icon: Shield, title: 'LGPD Compliant', desc: 'Dados criptografados e em conformidade total.' },
                  { icon: Zap, title: 'Setup em 24h', desc: 'Configuração guiada, sem necessidade de TI.' },
                  { icon: Clock, title: 'Uptime 99,9%', desc: 'Infraestrutura robusta com SLA garantido.' },
                ].map((p, i) => (
                  <div key={i} className="lp-about-pillar glass">
                    <p.icon size={18} color="var(--accent)" />
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.title}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{p.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lp-about-visual">
              {[
                { label: 'Tempo médio de resposta', value: '< 2s', pct: 95, color: '#7c3aed' },
                { label: 'Taxa de resolução autônoma', value: '87%', pct: 87, color: '#06b6d4' },
                { label: 'Satisfação do cliente final', value: '98%', pct: 98, color: '#10b981' },
                { label: 'Redução de custos de atendimento', value: '65%', pct: 65, color: '#f59e0b' },
              ].map((bar, i) => (
                <div key={i} className="lp-about-bar-item">
                  <div className="lp-about-bar-header">
                    <span className="lp-about-bar-label">{bar.label}</span>
                    <span className="lp-about-bar-value" style={{ color: bar.color }}>{bar.value}</span>
                  </div>
                  <div className="lp-about-bar-track">
                    <div className="lp-about-bar-fill" style={{ width: `${bar.pct}%`, background: bar.color }} />
                  </div>
                </div>
              ))}
            </div>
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
            7 dias grátis. Sem cartão de crédito. Configuração guiada em menos de 24 horas.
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
            ✓ Cancele quando quiser &nbsp;·&nbsp; ✓ Suporte em português &nbsp;·&nbsp; ✓ LGPD Compliant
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
const FloatCard: React.FC<{ value: string; label: string; color: string }> = ({ value, label, color }) => (
  <div className="lp-float-card glass">
    <span className="lp-float-value" style={{ color }}>{value}</span>
    <span className="lp-float-label">{label}</span>
  </div>
);
