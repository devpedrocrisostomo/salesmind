# SalesMind

[![CI](https://github.com/devpedrocrisostomo/salesmind/actions/workflows/ci.yml/badge.svg)](https://github.com/devpedrocrisostomo/salesmind/actions/workflows/ci.yml)

**[Ver demonstração](https://devpedrocrisostomo.github.io/salesmind/)**

> **Estado do projeto:** protótipo. A demonstração publicada roda só o frontend, com dados fictícios em memória. O backend tem a API e o banco modelados, mas ainda não está ligado ao frontend.

![Painel do SalesMind com conversas, leads e volume de mensagens](docs/painel.png)

O SalesMind é um projeto de portfólio que simula o atendimento de uma empresa pelo WhatsApp com agentes de IA e CRM de vendas.

## Funcionalidades

- **Três perfis de acesso:** administrador geral, dono da empresa e atendente.
- **Conversas:** troca de mensagens, com opção de pausar a IA e assumir o atendimento.
- **CRM:** funil de leads em colunas, com pontuação e anotações.
- **Assistentes de IA:** escolha do modelo, da temperatura, do prompt e dos documentos de apoio.
- **Automações:** gatilhos por primeira mensagem, palavra-chave ou tempo sem resposta.

Na demonstração, as respostas da IA e os números são simulados.

## Stack Tecnológica

### Frontend
* **Core:** React 19, TypeScript, Vite.
* **Ícones:** Lucide-React.
* **Estilização:** CSS puro, com variáveis e layout responsivo.

### Backend (em desenvolvimento)
* **Core:** Node.js, Express, TypeScript.
* **Banco de Dados & ORM:** PostgreSQL com Prisma ORM (14 modelos relacionais).
* **Autenticação:** JWT com Refresh Tokens e hash de senhas via Bcrypt.
* **Logs & Segurança:** Winston Logger, Helmet, Express Rate Limit, CORS.
* **Integrações de API:** OpenAI SDK, Evolution API (WhatsApp) e Meta Cloud API.

## Estrutura do Repositório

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

## Instalação e Execução Local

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

## Credenciais de Teste (Frontend)

Para facilitar a navegação do protótipo no frontend, as seguintes contas estão mockadas e possuem botões de login rápido na tela de login:

| Perfil | E-mail | Senha | Acesso |
| :--- | :--- | :--- | :--- |
| **Administrador Geral** | `admin@salesmind.com.br` | `Admin@123456` | Painel Geral SaaS |
| **Dono de Empresa** | `owner@clinicacoracao.com.br` | `Demo@123456` | Painel Completo (Dashboard, Chat, CRM, Assistentes, Automações) |
| **Atendente Operador** | `operator@clinicacoracao.com.br` | `Demo@123456` | Painel de Atendimento (Chat e CRM) |

## Autor

Pedro Crisóstomo · [LinkedIn](https://www.linkedin.com/in/pedro-cris%C3%B3stomo-190191326) · [GitHub](https://github.com/devpedrocrisostomo)

## Licença

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para obter mais informações.
