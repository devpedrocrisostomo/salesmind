# SalesMind

[![CI](https://github.com/devpedrocrisostomo/salesmind/actions/workflows/ci.yml/badge.svg)](https://github.com/devpedrocrisostomo/salesmind/actions/workflows/ci.yml)

**[Ver demonstração](https://devpedrocrisostomo.github.io/salesmind/)**

> **Estado do projeto:** protótipo. A demonstração publicada roda só o frontend, com dados fictícios em memória. O backend tem a API e o banco modelados, mas ainda não está ligado ao frontend.

O **SalesMind** (antigo FollowAI) é uma plataforma SaaS premium para atendimento inteligente no WhatsApp, automações de chat e CRM de vendas orientado a agentes de Inteligência Artificial. A plataforma permite que empresas conectem o WhatsApp a agentes de IA especializados (Prospector, Consultor e Analista) treinados com a base de conhecimento específica do negócio para atuar no funil de vendas e qualificação de leads 24/7.

---

## 🚀 Funcionalidades Principais

* **Landing Page Premium:** Design responsivo, moderno e de alta fidelidade com efeitos de glassmorfismo, gradientes dinâmicos e showcase interativo dos agentes de IA.
* **Telas de Acesso Dedicadas:**
  * **Painel Administrativo Geral (SaaS):** Gestão consolidada de todas as empresas cadastradas, faturamento e logs de atividade global.
  * **Painel do Dono da Empresa (Dashboard & Configurações):** Criação e customização de assistentes de IA, upload de documentos RAG para a base de conhecimento e regras de automação.
  * **Painel do Atendente (Operador):** Chat em tempo real, acompanhamento do funil de vendas/leads e opção de assumir ou transferir chats da IA para atendimento humano.
* **Chat em Tempo Real:** Interface interativa para envio de mensagens, desativação/ativação rápida da IA por conversa, gerenciamento de filas e finalização de atendimentos.
* **CRM / Kanban de Leads:** Funil de leads visual dividido em colunas com pontuação de score de qualificação, anotações de progresso e atalho para ver conversas ativas.
* **Módulo de Assistentes RAG:** Configuração do modelo LLM (GPT-4o, Claude 3.5, etc.), temperatura do comportamento, prompt do sistema e upload de múltiplos formatos de documentos (PDF, FAQ, Word, URL) convertidos em vetores (RAG).
* **Módulo de Automações:** Interface para criação de gatilhos automáticos (ex: primeira mensagem, palavras-chave específicas, tempo de ausência) associados a ações automáticas.

---

## 🛠️ Stack Tecnológica

### Frontend
* **Core:** React 19, TypeScript, Vite.
* **Ícones:** Lucide-React.
* **Estilização:** Vanilla CSS moderno com variáveis customizáveis, animações personalizadas e breakpoints responsivos.

### Backend (em desenvolvimento)
* **Core:** Node.js, Express, TypeScript.
* **Banco de Dados & ORM:** PostgreSQL com Prisma ORM (14 modelos relacionais).
* **Autenticação:** JWT com Refresh Tokens e hash de senhas via Bcrypt.
* **Logs & Segurança:** Winston Logger, Helmet, Express Rate Limit, CORS.
* **Integrações de API:** OpenAI SDK, Evolution API (WhatsApp) e Meta Cloud API.

---

## 📂 Estrutura do Repositório

```text
├── .github/          # Configurações CI/CD (GitHub Actions)
├── frontend/         # Cliente React + Vite + TypeScript
│   ├── src/
│   │   ├── components/  # Componentes reutilizáveis (Sidebar, Header)
│   │   ├── context/     # Gerenciamento de estado (AppContext)
│   │   ├── pages/       # Telas (Landing, Login, Dashboard, Chat, CRM, etc.)
│   │   └── index.css    # Design System e estilos globais
├── backend/          # API REST Node.js + Express
│   ├── src/
│   │   ├── modules/     # Módulos da API (auth, users, assistants, etc.)
│   │   ├── services/    # Serviços externos (OpenAI, Email, WhatsApp)
│   │   └── server.ts    # Inicialização do servidor Express
└── README.md         # Documentação do projeto
```

---

## ⚙️ Instalação e Execução Local

### Pré-requisitos
* Node.js (v18 ou superior)
* npm ou yarn

### 1. Frontend

Para executar o painel frontend interativo com dados mockados em memória:

```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

O frontend estará disponível em: **[http://localhost:5173/](http://localhost:5173/)** (ou na porta seguinte, como `5174`, se ela estiver ocupada).

### 2. Backend (Desenvolvimento futuro)

Para configurar e rodar o servidor de API:

```bash
# Entre na pasta do backend
cd backend

# Instale as dependências
npm install

# Renomeie o arquivo .env.example para .env e configure as variáveis
cp .env.example .env

# Gere os arquivos do cliente Prisma
npx prisma generate

# Execute as migrações do banco (com PostgreSQL rodando)
npx prisma migrate dev

# Execute as seeds iniciais
npm run db:seed

# Rode o backend em modo desenvolvimento
npm run dev
```

---

## 🔐 Credenciais de Teste (Frontend)

Para facilitar a navegação do protótipo no frontend, as seguintes contas estão mockadas e possuem botões de login rápido na tela de login:

| Perfil | E-mail | Senha | Acesso |
| :--- | :--- | :--- | :--- |
| **Administrador Geral** | `admin@salesmind.com.br` | `Admin@123456` | Painel Geral SaaS |
| **Dono de Empresa** | `owner@clinicacoracao.com.br` | `Demo@123456` | Painel Completo (Dashboard, Chat, CRM, Assistentes, Automações) |
| **Atendente Operador** | `operator@clinicacoracao.com.br` | `Demo@123456` | Painel de Atendimento (Chat e CRM) |

---

## 📄 Licença

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para obter mais informações.
