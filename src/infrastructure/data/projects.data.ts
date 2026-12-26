import type { Project } from "@/domain/entities/Project"

/** In display order. Only list links that open for any visitor. */
export const PROJECTS: Project[] = [
  {
    slug: "workflow-platform",
    name: "Workflow Platform",
    context: "professional",
    company: "HUB Brasil",
    tagline: {
      pt: "Plataforma corporativa de automação de workflows, com gestão de tickets e orquestração de IA.",
      en: "Corporate workflow automation platform with ticket management and AI orchestration.",
    },
    problem: {
      pt: "Fluxos de trabalho e tickets da empresa precisavam rodar em uma única plataforma, capaz de evoluir sem que cada serviço dependesse de todos os outros.",
      en: "The company's workflows and tickets needed a single platform to run on, one that could keep evolving without every service depending on all the others.",
    },
    built: {
      pt: [
        "Microsserviços em NestJS e FastAPI, separados por domínio com DDD",
        "Fluxos assíncronos com RabbitMQ e queries otimizadas em PostgreSQL",
        "Interfaces complexas em React e TypeScript, montadas com componentes reutilizáveis",
        "Gestão de custos e automação com orquestradores de IA",
        "Um sistema completo de reserva de tickets",
      ],
      en: [
        "NestJS and FastAPI microservices, split by domain with DDD",
        "Asynchronous flows on RabbitMQ and tuned PostgreSQL queries",
        "Complex React and TypeScript interfaces assembled from reusable components",
        "Cost management and automation with AI orchestrators",
        "A complete ticket booking system",
      ],
    },
    result: {
      pt: "A vazão de entrega da plataforma aumentou em cerca de 5x.",
      en: "Delivery throughput on the platform went up by about 5x.",
    },
    outcome: {
      value: "~5x",
      label: { pt: "mais vazão de entrega", en: "delivery throughput" },
    },
    status: "active",
    featured: true,
    stack: [
      "React",
      "TypeScript",
      "NestJS",
      "FastAPI",
      "PostgreSQL",
      "RabbitMQ",
      "DDD",
    ],
    language: "TypeScript",
    architecture: [
      {
        label: { pt: "Interface", en: "Interface" },
        parts: ["React", "TypeScript"],
      },
      {
        label: { pt: "Serviços", en: "Services" },
        parts: ["NestJS", "FastAPI", "AI orchestration"],
      },
      { label: { pt: "Mensageria", en: "Messaging" }, parts: ["RabbitMQ"] },
      { label: { pt: "Dados", en: "Data" }, parts: ["PostgreSQL"] },
    ],
    links: {},
  },
  {
    slug: "baixou",
    name: "Baixou",
    context: "personal",
    tagline: {
      pt: "Monitor de preços que vive na bandeja do sistema e avisa quando o produto baixa.",
      en: "A price tracker that lives in the system tray and tells you when a product gets cheaper.",
    },
    problem: {
      pt: "Acompanhar preço em várias lojas é manual, e os serviços que fazem isso costumam pedir conta e guardar seus dados em um servidor.",
      en: "Watching prices across stores is manual work, and services that do it usually want an account and keep your data on their servers.",
    },
    built: {
      pt: [
        "App desktop em Tauri 2 e Rust com interface em React, sem servidor e sem conta: tudo fica em um arquivo SQLite na máquina",
        "Leitura cuidadosa das lojas: uma requisição por vez, intervalo com jitter e circuit breaker quando a loja reage",
        "Alertas só a partir de uma leitura recente e plausível, por notificação do sistema e, opcionalmente, Telegram",
        "Busca do mesmo produto em outras lojas e monitoramento de rotas no Google Flights",
      ],
      en: [
        "A Tauri 2 and Rust desktop app with a React interface, no server and no account: everything lives in one SQLite file on the machine",
        "Gentle store reads: one request at a time, a gap with jitter and a circuit breaker when a store pushes back",
        "Alerts that only fire from a fresh, sane read, through desktop notifications and optionally Telegram",
        "Same-product search in other stores and route watching on Google Flights",
      ],
    },
    result: {
      pt: "Publicado como código aberto (MIT), com instaladores para Linux em AppImage, .deb e .rpm.",
      en: "Released as open source (MIT), with Linux installers as AppImage, .deb and .rpm.",
    },
    status: "released",
    featured: true,
    stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"],
    language: "Rust",
    architecture: [
      {
        label: { pt: "Interface", en: "Interface" },
        parts: ["React", "TypeScript"],
      },
      {
        label: { pt: "Desktop", en: "Desktop" },
        parts: ["Tauri 2", "System tray"],
      },
      {
        label: { pt: "Núcleo", en: "Core" },
        parts: ["Rust", "Scheduler", "Circuit breaker"],
      },
      { label: { pt: "Dados", en: "Data" }, parts: ["SQLite"] },
    ],
    links: {
      repo: "https://github.com/Lusk1nha/baixou",
      release: "https://github.com/Lusk1nha/baixou/releases/latest",
    },
  },
  {
    slug: "nexus-helpdesk",
    name: "Nexus Helpdesk",
    context: "personal",
    tagline: {
      pt: "Helpdesk multi-tenant com IA que roda localmente.",
      en: "Multi-tenant helpdesk with AI that runs locally.",
    },
    problem: {
      pt: "Suporte com IA costuma mandar dados de clientes para APIs na nuvem. O desafio foi atender várias empresas no mesmo banco, com isolamento, sem que esses dados saiam da infraestrutura.",
      en: "AI support tools usually send customer data to cloud APIs. The challenge was serving several companies from one database, isolated from each other, without that data leaving the infrastructure.",
    },
    built: {
      pt: [
        "Backend em Rust com Axum e SQLx, dividido em contextos de domínio, com Unit of Work compartilhado",
        "Worker de IA assíncrono: abrir um ticket não bloqueia a API, e uma falha da IA reverte a transação",
        "RAG local com Ollama e Qdrant sobre a base de conhecimento de cada empresa",
        "Monorepo com Turborepo, pnpm e Cargo, incluindo design system e multi-tema",
      ],
      en: [
        "Rust backend on Axum and SQLx, split into domain contexts with a shared Unit of Work",
        "Asynchronous AI worker: opening a ticket never blocks the API, and an AI failure rolls the transaction back",
        "Local RAG with Ollama and Qdrant over the knowledge base",
        "A Turborepo, pnpm and Cargo monorepo with its own design system and theming",
      ],
    },
    result: {
      pt: "Arquitetura base, worker de IA e RAG prontos. O gateway HTTP e os frontends por empresa estão em andamento.",
      en: "The base architecture, AI worker and RAG core are done. The HTTP gateway and the per-tenant front ends are in progress.",
    },
    status: "wip",
    featured: true,
    stack: [
      "Rust",
      "Axum",
      "PostgreSQL",
      "Qdrant",
      "Ollama",
      "React",
      "TypeScript",
    ],
    language: "Rust",
    architecture: [
      {
        label: { pt: "Interface", en: "Interface" },
        parts: ["Onboarding", "Workspace", "Admin"],
      },
      { label: { pt: "Gateway", en: "Gateway" }, parts: ["Axum"] },
      {
        label: { pt: "Domínio", en: "Domain" },
        parts: ["Identity", "Ticketing", "AI engine"],
      },
      {
        label: { pt: "Dados", en: "Data" },
        parts: ["PostgreSQL", "Qdrant", "Ollama"],
      },
    ],
    links: { repo: "https://github.com/Lusk1nha/nexus-helpdesk" },
  },
  {
    slug: "conduit",
    name: "Conduit",
    context: "personal",
    tagline: {
      pt: "Orquestrador local de ambiente de desenvolvimento, com túnel para webhooks.",
      en: "Local-first developer environment orchestrator with webhook tunneling.",
    },
    problem: {
      pt: "Subir uma stack moderna pede cinco terminais: API, frontend, worker, Docker e túnel. Ver logs, reiniciar um serviço ou repetir um webhook vira atrito.",
      en: "Booting a modern stack takes five terminals: API, front end, worker, Docker and a tunnel. Checking logs, restarting a service or replaying a webhook turns into friction.",
    },
    built: {
      pt: [
        "Arquitetura em dois binários: o app desktop em Tauri e o relay, um daemon em Rust para receber webhooks",
        "Monorepo com Cargo workspaces, pnpm e Turborepo",
        "Tipos de domínio e tratamento de erros compartilhados entre os binários",
        "Schema SQLite com migrations e a base do app com rotas em React",
      ],
      en: [
        "A two-binary architecture: the Tauri desktop app and relay, a Rust daemon meant to receive webhooks",
        "A monorepo on Cargo workspaces, pnpm and Turborepo",
        "Domain types and error handling shared between the binaries",
        "A SQLite schema with migrations and the app shell with React routing",
      ],
    },
    result: {
      pt: "Fundação pronta e design documentado. A orquestração de processos e o túnel são as próximas etapas.",
      en: "The foundation is in place and the design is documented. Process orchestration and the tunnel come next.",
    },
    status: "wip",
    featured: true,
    stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"],
    language: "Rust",
    architecture: [
      { label: { pt: "Desktop", en: "Desktop" }, parts: ["Tauri", "React"] },
      { label: { pt: "Daemon", en: "Daemon" }, parts: ["relay (Rust)"] },
      {
        label: { pt: "Compartilhado", en: "Shared" },
        parts: ["Domain types", "Errors"],
      },
      { label: { pt: "Dados", en: "Data" }, parts: ["SQLite"] },
    ],
    links: { repo: "https://github.com/Lusk1nha/conduit" },
  },
  {
    slug: "component-libraries",
    name: "Component Libraries",
    context: "professional",
    tagline: {
      pt: "Bibliotecas de componentes React em registro npm privado.",
      en: "React component libraries on a private npm registry.",
    },
    problem: {
      pt: "Projetos corporativos repetiam as mesmas peças de interface, e cada repetição custava tempo e consistência.",
      en: "Corporate projects kept needing the same interface pieces, and every copy cost time and consistency.",
    },
    built: {
      pt: [
        "Componentes reutilizáveis em React, TypeScript e Tailwind CSS",
        "Documentação dos componentes no Storybook",
        "Publicação em registro npm privado",
      ],
      en: [
        "Reusable components in React, TypeScript and Tailwind CSS",
        "Component documentation in Storybook",
        "Publishing to a private npm registry",
      ],
    },
    result: {
      pt: "Uma base de interface comum para os projetos internos. Os pacotes são privados.",
      en: "One shared interface base for internal projects. The packages are private.",
    },
    status: "active",
    featured: false,
    stack: ["React", "TypeScript", "Tailwind CSS", "Storybook"],
    language: "TypeScript",
    architecture: [
      {
        label: { pt: "Consumo", en: "Consumers" },
        parts: ["Internal projects"],
      },
      {
        label: { pt: "Distribuição", en: "Distribution" },
        parts: ["Private npm registry"],
      },
      {
        label: { pt: "Componentes", en: "Components" },
        parts: ["React", "Tailwind CSS", "Storybook"],
      },
    ],
    links: {},
  },
  {
    slug: "ai-chatbot-platform",
    name: "AI Chatbot Platform",
    context: "professional",
    company: "Class Solutions",
    tagline: {
      pt: "Chatbots com Azure OpenAI dentro do SharePoint.",
      en: "Azure OpenAI chatbots inside SharePoint.",
    },
    problem: {
      pt: "Respostas que já existiam nos documentos da empresa ainda dependiam de alguém procurar por elas.",
      en: "Answers that already existed in company content still depended on someone going to look for them.",
    },
    built: {
      pt: [
        "Chatbots com Azure OpenAI integrados ao SharePoint",
        "Automação de respostas",
        "Busca avançada com MongoDB Atlas Search",
      ],
      en: [
        "Azure OpenAI chatbots integrated with SharePoint",
        "Response automation",
        "Advanced search with MongoDB Atlas Search",
      ],
    },
    result: {
      pt: "Respostas e busca disponíveis no ambiente que as pessoas já usavam. O sistema é interno.",
      en: "Answers and search available where people already worked. The system is internal.",
    },
    status: "active",
    featured: false,
    stack: ["Azure OpenAI", "React", "Node.js", "MongoDB Atlas Search", "SPFx"],
    language: "TypeScript",
    architecture: [
      {
        label: { pt: "Interface", en: "Interface" },
        parts: ["SharePoint (SPFx)", "React"],
      },
      { label: { pt: "Serviço", en: "Service" }, parts: ["Node.js"] },
      {
        label: { pt: "IA e busca", en: "AI and search" },
        parts: ["Azure OpenAI", "MongoDB Atlas Search"],
      },
    ],
    links: {},
  },
  {
    slug: "power-platform-monitor",
    name: "Power Platform Monitor",
    context: "professional",
    company: "Class Solutions",
    tagline: {
      pt: "Análise e monitoramento de fluxos automatizados em tempo real.",
      en: "Real-time analysis and monitoring of automated flows.",
    },
    problem: {
      pt: "Fluxos automatizados precisavam ser analisados, editados e acompanhados em um só lugar.",
      en: "Automated flows needed to be analysed, edited and followed from one place.",
    },
    built: {
      pt: [
        "Aplicação integrada à API do Power Platform",
        "Análise, edição e monitoramento em tempo real de dados e fluxos",
      ],
      en: [
        "An application integrated with the Power Platform API",
        "Real-time analysis, editing and monitoring of data and flows",
      ],
    },
    result: {
      pt: "Uma visão única dos fluxos automatizados. O sistema é interno.",
      en: "A single view over the automated flows. The system is internal.",
    },
    status: "active",
    featured: false,
    stack: ["React", "TypeScript", "Node.js", "Power Platform API"],
    language: "TypeScript",
    architecture: [
      {
        label: { pt: "Interface", en: "Interface" },
        parts: ["React", "TypeScript"],
      },
      { label: { pt: "Serviço", en: "Service" }, parts: ["Node.js"] },
      {
        label: { pt: "Integração", en: "Integration" },
        parts: ["Power Platform API"],
      },
    ],
    links: {},
  },
]
