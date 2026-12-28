import { pt } from "@/i18n/pt"
import type { Locale } from "./types"

export const locale: Locale = {
  language: "pt",
  t: pt,
  content: {
    projects: {
      "workflow-platform": {
        tagline:
          "Plataforma corporativa de automação de workflows, com gestão de tickets e orquestração de IA.",
        problem:
          "Fluxos de trabalho e tickets da empresa precisavam rodar em uma única plataforma, capaz de evoluir sem que cada serviço dependesse de todos os outros.",
        built: [
          "Microsserviços em NestJS e FastAPI, separados por domínio com DDD",
          "Fluxos assíncronos com RabbitMQ e queries otimizadas em PostgreSQL",
          "Interfaces complexas em React e TypeScript, montadas com componentes reutilizáveis",
          "Gestão de custos e automação com orquestradores de IA",
          "Um sistema completo de reserva de tickets",
        ],
        result: "A vazão de entrega da plataforma aumentou em cerca de 5x.",
        outcome: "mais vazão de entrega",
        layers: ["Interface", "Serviços", "Mensageria", "Dados"],
      },
      baixou: {
        tagline:
          "Monitor de preços que vive na bandeja do sistema e avisa quando o produto baixa.",
        problem:
          "Acompanhar preço em várias lojas é manual, e os serviços que fazem isso costumam pedir conta e guardar seus dados em um servidor.",
        built: [
          "App desktop em Tauri 2 e Rust com interface em React, sem servidor e sem conta: tudo fica em um arquivo SQLite na máquina",
          "Leitura cuidadosa das lojas: uma requisição por vez, intervalo com jitter e circuit breaker quando a loja reage",
          "Alertas só a partir de uma leitura recente e plausível, por notificação do sistema e, opcionalmente, Telegram",
          "Busca do mesmo produto em outras lojas e monitoramento de rotas no Google Flights",
        ],
        result:
          "Publicado como código aberto (MIT), com instaladores para Linux em AppImage, .deb e .rpm.",
        layers: ["Interface", "Desktop", "Núcleo", "Dados"],
        shots: [
          "Lista do Baixou com oito produtos de demonstração, preço atual, variação em 7 dias e situação da meta",
          "Tela de alertas do Baixou com dados de demonstração",
        ],
      },
      "nexus-helpdesk": {
        tagline: "Helpdesk multi-tenant com IA que roda localmente.",
        problem:
          "Suporte com IA costuma mandar dados de clientes para APIs na nuvem. O desafio foi atender várias empresas no mesmo banco, com isolamento, sem que esses dados saiam da infraestrutura.",
        built: [
          "Backend em Rust com Axum e SQLx, dividido em contextos de domínio, com Unit of Work compartilhado",
          "Worker de IA assíncrono: abrir um ticket não bloqueia a API, e uma falha da IA reverte a transação",
          "RAG local com Ollama e Qdrant sobre a base de conhecimento",
          "Monorepo com Turborepo, pnpm e Cargo, incluindo design system e multi-tema",
        ],
        result:
          "Arquitetura base, worker de IA e RAG prontos. O gateway HTTP e os frontends por empresa estão em andamento.",
        layers: ["Interface", "Gateway", "Domínio", "Dados"],
      },
      conduit: {
        tagline:
          "Orquestrador local de ambiente de desenvolvimento, com túnel para webhooks.",
        problem:
          "Subir uma stack moderna pede cinco terminais: API, frontend, worker, Docker e túnel. Ver logs, reiniciar um serviço ou repetir um webhook vira atrito.",
        built: [
          "Arquitetura em dois binários: o app desktop em Tauri e o relay, um daemon em Rust para receber webhooks",
          "Monorepo com Cargo workspaces, pnpm e Turborepo",
          "Tipos de domínio e tratamento de erros compartilhados entre os binários",
          "Schema SQLite com migrations e a base do app com rotas em React",
        ],
        result:
          "Fundação pronta e design documentado. A orquestração de processos e o túnel são as próximas etapas.",
        layers: ["Desktop", "Daemon", "Compartilhado", "Dados"],
      },
      "component-libraries": {
        tagline: "Bibliotecas de componentes React em registro npm privado.",
        problem:
          "Projetos corporativos repetiam as mesmas peças de interface, e cada repetição custava tempo e consistência.",
        built: [
          "Componentes reutilizáveis em React, TypeScript e Tailwind CSS",
          "Documentação dos componentes no Storybook",
          "Publicação em registro npm privado",
        ],
        result:
          "Uma base de interface comum para os projetos internos. Os pacotes são privados.",
        layers: ["Consumo", "Distribuição", "Componentes"],
      },
      "ai-chatbot-platform": {
        tagline: "Chatbots com Azure OpenAI dentro do SharePoint.",
        problem:
          "Respostas que já existiam nos documentos da empresa ainda dependiam de alguém procurar por elas.",
        built: [
          "Chatbots com Azure OpenAI integrados ao SharePoint",
          "Automação de respostas",
          "Busca avançada com MongoDB Atlas Search",
        ],
        result:
          "Respostas e busca disponíveis no ambiente que as pessoas já usavam. O sistema é interno.",
        layers: ["Interface", "Serviço", "IA e busca"],
      },
      "power-platform-monitor": {
        tagline:
          "Análise e monitoramento de fluxos automatizados em tempo real.",
        problem:
          "Fluxos automatizados precisavam ser analisados, editados e acompanhados em um só lugar.",
        built: [
          "Aplicação integrada à API do Power Platform",
          "Análise, edição e monitoramento em tempo real de dados e fluxos",
        ],
        result:
          "Uma visão única dos fluxos automatizados. O sistema é interno.",
        layers: ["Interface", "Serviço", "Integração"],
      },
    },
    experiences: {
      "hub-brasil-senior": {
        role: "Desenvolvedor Full Stack Sênior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Promovido a Sênior em agosto de 2026. Responde pela plataforma Workflow, da arquitetura à sustentação, e participa da construção do sistema interno da agência.",
        highlights: [
          "Vazão de entrega da plataforma Workflow aumentada em cerca de 5x",
          "Fluxo completo de trabalho da agência sendo mapeado em um único sistema interno, em construção com o time",
        ],
        outcome: "mais vazão de entrega na plataforma Workflow",
      },
      "hub-brasil-mid": {
        role: "Desenvolvedor Full Stack Pleno",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Atuação estratégica no desenvolvimento e evolução contínua da plataforma Workflow, sendo responsável desde a definição da arquitetura até a implementação e sustentação do ecossistema Frontend (React) e Backend (NestJS).",
        highlights: [
          "Implementação de microsserviços com NestJS e FastAPI aplicando DDD para sistemas desacoplados",
          "Estruturação de fluxos assíncronos com RabbitMQ e otimização de queries em PostgreSQL",
          "Desenvolvimento de interfaces complexas com React e TypeScript focando em componentização",
          "Desenvolvimento de sistemas para gestão de custos e automação com orquestradores de IA",
          "Criação integral de sistemas de reserva de tickets e projetos de padronização técnica",
        ],
      },
      "class-solutions-mid": {
        role: "Desenvolvedor Web Pleno",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Desenvolvimento de soluções empresariais de alta complexidade com foco no ecossistema SharePoint Framework (SPFx), atendendo clientes de grande porte nos setores de Logística, Agronegócio, Advocacia e Cibersegurança.",
        highlights: [
          "Tech Lead na frente de Power Automate, orientando o time e definindo padrões de governança",
          "Foco estratégico na redução de custos via criação e otimização de workflows escaláveis",
          "Criação de aplicação integrada à API do Power Platform para análise e monitoramento em tempo real",
          "Colaboração em chatbots e aplicativos com Azure OpenAI para otimizar produtividade",
        ],
      },
      "class-solutions-junior": {
        role: "Desenvolvedor Web Júnior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Atuação focada no desenvolvimento de soluções corporativas dinâmicas e escaláveis dentro do ecossistema SharePoint Framework (SPFx), com forte ênfase em performance e experiência do usuário.",
        highlights: [
          "Refatoração de pacote core que reduziu o tempo de resposta em aproximadamente 70%",
          "Construção e manutenção de SPAs complexas com React.js e TypeScript",
          "Colaboração em projetos com Azure OpenAI e Azure Cognitive Search para automação de processos",
          "Entrega de soluções para Logística, Agronegócio, Advocacia e Cibersegurança",
        ],
        outcome: "menos tempo de resposta após refatorar um pacote core",
      },
      "class-solutions-intern": {
        role: "Desenvolvedor Web (Estágio)",
        location: "São Paulo, Brasil",
        modality: "Presencial",
        description:
          "Suporte ao desenvolvimento de soluções corporativas e componentes customizados no ecossistema Microsoft 365 e interfaces modernas em React.js.",
        highlights: [
          "Criação de componentes de interface com SPFx e React.js garantindo responsividade",
          "Consumo e integração de APIs RESTful com Microsoft Graph e SharePoint API",
          "Configuração de endpoints e manutenção preventiva de serviços integrados",
          "Estudo e aplicação de Clean Code, Clean Architecture e Refactoring",
        ],
      },
    },
    interludes: {
      "study-2025": "Estudo e projetos pessoais",
    },
    clients: {
      "siemens-healthineers":
        "Processo de solicitação de construção de sistemas médicos (ex: máquinas de ressonância magnética)",
      "nubank-ironman": "Sistema de tickets para bicicletas",
      "c6-bank": "Landing page de promoção de corretores",
      ajinomoto: "Sistema de checklist",
      nsk: "Sistema de gerenciamento de tickets de suporte",
      "maxion-wheels": "Sistema de tickets de incidentes",
      vedacit: "Plataforma de e-learning",
    },
  },
}
