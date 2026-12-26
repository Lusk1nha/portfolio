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
      es: "Plataforma corporativa de automatización de workflows, con gestión de tickets y orquestación de IA.",
      fr: "Plateforme d'entreprise d'automatisation de workflows, avec gestion de tickets et orchestration d'IA.",
    },
    problem: {
      pt: "Fluxos de trabalho e tickets da empresa precisavam rodar em uma única plataforma, capaz de evoluir sem que cada serviço dependesse de todos os outros.",
      en: "The company's workflows and tickets needed a single platform to run on, one that could keep evolving without every service depending on all the others.",
      es: "Los flujos de trabajo y los tickets de la empresa necesitaban una única plataforma, capaz de evolucionar sin que cada servicio dependiera de todos los demás.",
      fr: "Les workflows et les tickets de l'entreprise avaient besoin d'une plateforme unique, capable d'évoluer sans que chaque service dépende de tous les autres.",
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
      es: [
        "Microservicios en NestJS y FastAPI, separados por dominio con DDD",
        "Flujos asíncronos con RabbitMQ y consultas optimizadas en PostgreSQL",
        "Interfaces complejas en React y TypeScript, armadas con componentes reutilizables",
        "Gestión de costos y automatización con orquestadores de IA",
        "Un sistema completo de reserva de tickets",
      ],
      fr: [
        "Microservices en NestJS et FastAPI, découpés par domaine avec DDD",
        "Flux asynchrones avec RabbitMQ et requêtes PostgreSQL optimisées",
        "Interfaces complexes en React et TypeScript, assemblées à partir de composants réutilisables",
        "Gestion des coûts et automatisation avec des orchestrateurs d'IA",
        "Un système complet de réservation de tickets",
      ],
    },
    result: {
      pt: "A vazão de entrega da plataforma aumentou em cerca de 5x.",
      en: "Delivery throughput on the platform went up by about 5x.",
      es: "La capacidad de entrega de la plataforma aumentó cerca de 5 veces.",
      fr: "Le débit de livraison de la plateforme a été multiplié par environ 5.",
    },
    outcome: {
      value: "~5x",
      label: {
        pt: "mais vazão de entrega",
        en: "delivery throughput",
        es: "más capacidad de entrega",
        fr: "de débit de livraison en plus",
      },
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
        label: {
          pt: "Interface",
          en: "Interface",
          es: "Interfaz",
          fr: "Interface",
        },
        parts: ["React", "TypeScript"],
      },
      {
        label: {
          pt: "Serviços",
          en: "Services",
          es: "Servicios",
          fr: "Services",
        },
        parts: ["NestJS", "FastAPI", "AI orchestration"],
      },
      {
        label: {
          pt: "Mensageria",
          en: "Messaging",
          es: "Mensajería",
          fr: "Messagerie",
        },
        parts: ["RabbitMQ"],
      },
      {
        label: { pt: "Dados", en: "Data", es: "Datos", fr: "Données" },
        parts: ["PostgreSQL"],
      },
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
      es: "Monitor de precios que vive en la bandeja del sistema y avisa cuando un producto baja de precio.",
      fr: "Un suivi de prix qui vit dans la zone de notification et vous prévient quand un produit baisse.",
    },
    problem: {
      pt: "Acompanhar preço em várias lojas é manual, e os serviços que fazem isso costumam pedir conta e guardar seus dados em um servidor.",
      en: "Watching prices across stores is manual work, and services that do it usually want an account and keep your data on their servers.",
      es: "Seguir precios en varias tiendas es un trabajo manual, y los servicios que lo hacen suelen pedir una cuenta y guardar tus datos en sus servidores.",
      fr: "Suivre les prix de plusieurs boutiques se fait à la main, et les services qui s'en chargent demandent souvent un compte et gardent vos données sur leurs serveurs.",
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
      es: [
        "App de escritorio en Tauri 2 y Rust con interfaz en React, sin servidor y sin cuenta: todo queda en un archivo SQLite en la máquina",
        "Lectura cuidadosa de las tiendas: una solicitud a la vez, intervalo con jitter y circuit breaker cuando la tienda reacciona",
        "Alertas solo a partir de una lectura reciente y plausible, por notificación del sistema y, opcionalmente, Telegram",
        "Búsqueda del mismo producto en otras tiendas y seguimiento de rutas en Google Flights",
      ],
      fr: [
        "Application de bureau en Tauri 2 et Rust avec une interface React, sans serveur ni compte : tout tient dans un fichier SQLite sur la machine",
        "Lecture prudente des boutiques : une requête à la fois, un intervalle avec jitter et un circuit breaker quand la boutique réagit",
        "Des alertes envoyées seulement après une lecture récente et plausible, par notification système et, en option, Telegram",
        "Recherche du même produit dans d'autres boutiques et suivi de trajets sur Google Flights",
      ],
    },
    result: {
      pt: "Publicado como código aberto (MIT), com instaladores para Linux em AppImage, .deb e .rpm.",
      en: "Released as open source (MIT), with Linux installers as AppImage, .deb and .rpm.",
      es: "Publicado como código abierto (MIT), con instaladores para Linux en AppImage, .deb y .rpm.",
      fr: "Publié en open source (MIT), avec des installateurs Linux en AppImage, .deb et .rpm.",
    },
    status: "released",
    featured: true,
    stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"],
    language: "Rust",
    architecture: [
      {
        label: {
          pt: "Interface",
          en: "Interface",
          es: "Interfaz",
          fr: "Interface",
        },
        parts: ["React", "TypeScript"],
      },
      {
        label: { pt: "Desktop", en: "Desktop", es: "Escritorio", fr: "Bureau" },
        parts: ["Tauri 2", "System tray"],
      },
      {
        label: { pt: "Núcleo", en: "Core", es: "Núcleo", fr: "Noyau" },
        parts: ["Rust", "Scheduler", "Circuit breaker"],
      },
      {
        label: { pt: "Dados", en: "Data", es: "Datos", fr: "Données" },
        parts: ["SQLite"],
      },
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
      es: "Helpdesk multi-tenant con IA que se ejecuta localmente.",
      fr: "Helpdesk multi-tenant avec une IA qui tourne en local.",
    },
    problem: {
      pt: "Suporte com IA costuma mandar dados de clientes para APIs na nuvem. O desafio foi atender várias empresas no mesmo banco, com isolamento, sem que esses dados saiam da infraestrutura.",
      en: "AI support tools usually send customer data to cloud APIs. The challenge was serving several companies from one database, isolated from each other, without that data leaving the infrastructure.",
      es: "Las herramientas de soporte con IA suelen enviar datos de clientes a APIs en la nube. El reto fue atender a varias empresas en la misma base de datos, aisladas entre sí, sin que esos datos salieran de la infraestructura.",
      fr: "Les outils de support avec IA envoient souvent les données des clients à des API dans le cloud. Le défi : servir plusieurs entreprises depuis une même base, isolées les unes des autres, sans que ces données quittent l'infrastructure.",
    },
    built: {
      pt: [
        "Backend em Rust com Axum e SQLx, dividido em contextos de domínio, com Unit of Work compartilhado",
        "Worker de IA assíncrono: abrir um ticket não bloqueia a API, e uma falha da IA reverte a transação",
        "RAG local com Ollama e Qdrant sobre a base de conhecimento",
        "Monorepo com Turborepo, pnpm e Cargo, incluindo design system e multi-tema",
      ],
      en: [
        "Rust backend on Axum and SQLx, split into domain contexts with a shared Unit of Work",
        "Asynchronous AI worker: opening a ticket never blocks the API, and an AI failure rolls the transaction back",
        "Local RAG with Ollama and Qdrant over the knowledge base",
        "A Turborepo, pnpm and Cargo monorepo with its own design system and theming",
      ],
      es: [
        "Backend en Rust con Axum y SQLx, dividido en contextos de dominio, con un Unit of Work compartido",
        "Worker de IA asíncrono: abrir un ticket no bloquea la API, y un fallo de la IA revierte la transacción",
        "RAG local con Ollama y Qdrant sobre la base de conocimiento",
        "Monorepo con Turborepo, pnpm y Cargo, con design system propio y varios temas",
      ],
      fr: [
        "Backend en Rust avec Axum et SQLx, divisé en contextes de domaine, avec un Unit of Work partagé",
        "Worker d'IA asynchrone : ouvrir un ticket ne bloque pas l'API, et un échec de l'IA annule la transaction",
        "RAG local avec Ollama et Qdrant sur la base de connaissances",
        "Monorepo avec Turborepo, pnpm et Cargo, avec son propre design system et plusieurs thèmes",
      ],
    },
    result: {
      pt: "Arquitetura base, worker de IA e RAG prontos. O gateway HTTP e os frontends por empresa estão em andamento.",
      en: "The base architecture, AI worker and RAG core are done. The HTTP gateway and the per-tenant front ends are in progress.",
      es: "La arquitectura base, el worker de IA y el RAG están listos. El gateway HTTP y los frontends por empresa están en curso.",
      fr: "L'architecture de base, le worker d'IA et le RAG sont prêts. Le gateway HTTP et les frontends par entreprise sont en cours.",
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
        label: {
          pt: "Interface",
          en: "Interface",
          es: "Interfaz",
          fr: "Interface",
        },
        parts: ["Onboarding", "Workspace", "Admin"],
      },
      {
        label: { pt: "Gateway", en: "Gateway", es: "Gateway", fr: "Gateway" },
        parts: ["Axum"],
      },
      {
        label: { pt: "Domínio", en: "Domain", es: "Dominio", fr: "Domaine" },
        parts: ["Identity", "Ticketing", "AI engine"],
      },
      {
        label: { pt: "Dados", en: "Data", es: "Datos", fr: "Données" },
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
      es: "Orquestador local de entornos de desarrollo, con túnel para webhooks.",
      fr: "Orchestrateur local d'environnement de développement, avec tunnel pour les webhooks.",
    },
    problem: {
      pt: "Subir uma stack moderna pede cinco terminais: API, frontend, worker, Docker e túnel. Ver logs, reiniciar um serviço ou repetir um webhook vira atrito.",
      en: "Booting a modern stack takes five terminals: API, front end, worker, Docker and a tunnel. Checking logs, restarting a service or replaying a webhook turns into friction.",
      es: "Levantar un stack moderno pide cinco terminales: API, frontend, worker, Docker y túnel. Ver logs, reiniciar un servicio o repetir un webhook se vuelve fricción.",
      fr: "Lancer une stack moderne demande cinq terminaux : API, frontend, worker, Docker et tunnel. Lire les logs, relancer un service ou rejouer un webhook devient pénible.",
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
      es: [
        "Arquitectura de dos binarios: la app de escritorio en Tauri y relay, un daemon en Rust para recibir webhooks",
        "Monorepo con Cargo workspaces, pnpm y Turborepo",
        "Tipos de dominio y manejo de errores compartidos entre los binarios",
        "Esquema SQLite con migraciones y la base de la app con rutas en React",
      ],
      fr: [
        "Architecture à deux binaires : l'application de bureau en Tauri et relay, un daemon en Rust destiné à recevoir les webhooks",
        "Monorepo avec Cargo workspaces, pnpm et Turborepo",
        "Types de domaine et gestion des erreurs partagés entre les binaires",
        "Schéma SQLite avec migrations et base de l'application avec le routage React",
      ],
    },
    result: {
      pt: "Fundação pronta e design documentado. A orquestração de processos e o túnel são as próximas etapas.",
      en: "The foundation is in place and the design is documented. Process orchestration and the tunnel come next.",
      es: "La base está lista y el diseño, documentado. La orquestación de procesos y el túnel son los próximos pasos.",
      fr: "Les fondations sont en place et la conception est documentée. L'orchestration des processus et le tunnel sont les prochaines étapes.",
    },
    status: "wip",
    featured: true,
    stack: ["Rust", "Tauri", "React", "TypeScript", "SQLite"],
    language: "Rust",
    architecture: [
      {
        label: { pt: "Desktop", en: "Desktop", es: "Escritorio", fr: "Bureau" },
        parts: ["Tauri", "React"],
      },
      {
        label: { pt: "Daemon", en: "Daemon", es: "Daemon", fr: "Daemon" },
        parts: ["relay (Rust)"],
      },
      {
        label: {
          pt: "Compartilhado",
          en: "Shared",
          es: "Compartido",
          fr: "Partagé",
        },
        parts: ["Domain types", "Errors"],
      },
      {
        label: { pt: "Dados", en: "Data", es: "Datos", fr: "Données" },
        parts: ["SQLite"],
      },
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
      es: "Bibliotecas de componentes React en un registro npm privado.",
      fr: "Bibliothèques de composants React sur un registre npm privé.",
    },
    problem: {
      pt: "Projetos corporativos repetiam as mesmas peças de interface, e cada repetição custava tempo e consistência.",
      en: "Corporate projects kept needing the same interface pieces, and every copy cost time and consistency.",
      es: "Los proyectos corporativos repetían las mismas piezas de interfaz, y cada repetición costaba tiempo y consistencia.",
      fr: "Les projets d'entreprise répétaient les mêmes éléments d'interface, et chaque copie coûtait du temps et de la cohérence.",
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
      es: [
        "Componentes reutilizables en React, TypeScript y Tailwind CSS",
        "Documentación de los componentes en Storybook",
        "Publicación en un registro npm privado",
      ],
      fr: [
        "Composants réutilisables en React, TypeScript et Tailwind CSS",
        "Documentation des composants dans Storybook",
        "Publication sur un registre npm privé",
      ],
    },
    result: {
      pt: "Uma base de interface comum para os projetos internos. Os pacotes são privados.",
      en: "One shared interface base for internal projects. The packages are private.",
      es: "Una base de interfaz común para los proyectos internos. Los paquetes son privados.",
      fr: "Une base d'interface commune pour les projets internes. Les paquets sont privés.",
    },
    status: "active",
    featured: false,
    stack: ["React", "TypeScript", "Tailwind CSS", "Storybook"],
    language: "TypeScript",
    architecture: [
      {
        label: {
          pt: "Consumo",
          en: "Consumers",
          es: "Consumo",
          fr: "Consommation",
        },
        parts: ["Internal projects"],
      },
      {
        label: {
          pt: "Distribuição",
          en: "Distribution",
          es: "Distribución",
          fr: "Distribution",
        },
        parts: ["Private npm registry"],
      },
      {
        label: {
          pt: "Componentes",
          en: "Components",
          es: "Componentes",
          fr: "Composants",
        },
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
      es: "Chatbots con Azure OpenAI dentro de SharePoint.",
      fr: "Chatbots avec Azure OpenAI dans SharePoint.",
    },
    problem: {
      pt: "Respostas que já existiam nos documentos da empresa ainda dependiam de alguém procurar por elas.",
      en: "Answers that already existed in company content still depended on someone going to look for them.",
      es: "Respuestas que ya existían en los documentos de la empresa todavía dependían de que alguien las buscara.",
      fr: "Des réponses déjà présentes dans les documents de l'entreprise dépendaient encore de quelqu'un pour aller les chercher.",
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
      es: [
        "Chatbots con Azure OpenAI integrados en SharePoint",
        "Automatización de respuestas",
        "Búsqueda avanzada con MongoDB Atlas Search",
      ],
      fr: [
        "Chatbots avec Azure OpenAI intégrés à SharePoint",
        "Automatisation des réponses",
        "Recherche avancée avec MongoDB Atlas Search",
      ],
    },
    result: {
      pt: "Respostas e busca disponíveis no ambiente que as pessoas já usavam. O sistema é interno.",
      en: "Answers and search available where people already worked. The system is internal.",
      es: "Respuestas y búsqueda disponibles en el entorno que las personas ya usaban. El sistema es interno.",
      fr: "Réponses et recherche disponibles là où les gens travaillaient déjà. Le système est interne.",
    },
    status: "delivered",
    featured: false,
    stack: ["Azure OpenAI", "React", "Node.js", "MongoDB Atlas Search", "SPFx"],
    language: "TypeScript",
    architecture: [
      {
        label: {
          pt: "Interface",
          en: "Interface",
          es: "Interfaz",
          fr: "Interface",
        },
        parts: ["SharePoint (SPFx)", "React"],
      },
      {
        label: { pt: "Serviço", en: "Service", es: "Servicio", fr: "Service" },
        parts: ["Node.js"],
      },
      {
        label: {
          pt: "IA e busca",
          en: "AI and search",
          es: "IA y búsqueda",
          fr: "IA et recherche",
        },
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
      es: "Análisis y monitoreo de flujos automatizados en tiempo real.",
      fr: "Analyse et suivi en temps réel de flux automatisés.",
    },
    problem: {
      pt: "Fluxos automatizados precisavam ser analisados, editados e acompanhados em um só lugar.",
      en: "Automated flows needed to be analysed, edited and followed from one place.",
      es: "Los flujos automatizados debían analizarse, editarse y seguirse desde un solo lugar.",
      fr: "Les flux automatisés devaient être analysés, modifiés et suivis depuis un seul endroit.",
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
      es: [
        "Aplicación integrada con la API de Power Platform",
        "Análisis, edición y monitoreo en tiempo real de datos y flujos",
      ],
      fr: [
        "Application intégrée à l'API de Power Platform",
        "Analyse, édition et suivi en temps réel des données et des flux",
      ],
    },
    result: {
      pt: "Uma visão única dos fluxos automatizados. O sistema é interno.",
      en: "A single view over the automated flows. The system is internal.",
      es: "Una vista única de los flujos automatizados. El sistema es interno.",
      fr: "Une vue unique des flux automatisés. Le système est interne.",
    },
    status: "delivered",
    featured: false,
    stack: ["React", "TypeScript", "Node.js", "Power Platform API"],
    language: "TypeScript",
    architecture: [
      {
        label: {
          pt: "Interface",
          en: "Interface",
          es: "Interfaz",
          fr: "Interface",
        },
        parts: ["React", "TypeScript"],
      },
      {
        label: { pt: "Serviço", en: "Service", es: "Servicio", fr: "Service" },
        parts: ["Node.js"],
      },
      {
        label: {
          pt: "Integração",
          en: "Integration",
          es: "Integración",
          fr: "Intégration",
        },
        parts: ["Power Platform API"],
      },
    ],
    links: {},
  },
]
