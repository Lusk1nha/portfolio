import { es } from "@/i18n/es"
import type { Locale } from "./types"

export const locale: Locale = {
  language: "es",
  t: es,
  content: {
    projects: {
      "workflow-platform": {
        tagline:
          "Sistema interno de operación de una agencia, con aprobaciones e IA.",
        problem:
          "El trabajo pasa por varias áreas y necesitaba un sistema único para seguir todo el camino.",
        built: [
          "Backend modular en NestJS con DDD y Clean Architecture",
          "IA en un servicio FastAPI separado, vía Google Pub/Sub",
          "Aprobaciones configurables y control de acceso por rol",
          "Front en React y TypeScript, con tipos compartidos con el back",
        ],
        result:
          "La capacidad de entrega de la plataforma aumentó cerca de 5 veces.",
        outcome: "más capacidad de entrega",
        layers: [
          [
            "Pantallas",
            "Donde cada área de la agencia sigue y actualiza su trabajo.",
          ],
          [
            "Reglas del negocio",
            "El cerebro: aprueba, calcula y decide quién ve cada cosa.",
          ],
          [
            "Inteligencia artificial",
            "Lee documentos en segundo plano, sin trabar la pantalla de nadie.",
          ],
          [
            "Donde todo se guarda",
            "Datos y archivos, guardados con seguridad.",
          ],
        ],
      },
      "hub-crm": {
        tagline: "CRM interno con bot de WhatsApp y atención humana.",
        problem: "Reunir la conversación con clientes en un sistema propio.",
        built: [
          "Flujos del bot en JSON, validados con Zod y dibujados como diagrama",
          "Motor en el que cada bloque es una herramienta aislada",
          "Envío asíncrono, sin perder mensajes",
          "Traspaso del bot a agentes",
        ],
        result: "Bot y atención humana construidos.",
        layers: [
          [
            "Pantallas",
            "Donde el equipo diseña el bot y habla con los clientes.",
          ],
          [
            "Bot y atención",
            "El bot responde solo y pasa a una persona cuando hace falta.",
          ],
          [
            "Registro",
            "Cada mensaje se anota antes de salir, para que nada se pierda.",
          ],
          ["Entrega", "Lleva el mensaje a WhatsApp y trae la respuesta."],
        ],
      },
      baixou: {
        tagline:
          "Monitor de precios que vive en la bandeja del sistema y avisa cuando un producto baja de precio.",
        problem:
          "Seguir precios en varias tiendas es un trabajo manual, y los servicios que lo hacen suelen pedir una cuenta y guardar tus datos en sus servidores.",
        built: [
          "App de escritorio en Tauri 2 y Rust con interfaz en React, sin servidor y sin cuenta: todo queda en un archivo SQLite en la máquina",
          "Lectura cuidadosa de las tiendas: una solicitud a la vez, intervalo con jitter y circuit breaker cuando la tienda reacciona",
          "Alertas solo a partir de una lectura reciente y plausible, por notificación del sistema y, opcionalmente, Telegram",
          "Búsqueda del mismo producto en otras tiendas y seguimiento de rutas en Google Flights",
        ],
        result:
          "Publicado como código abierto (MIT), con instaladores para Linux en AppImage, .deb y .rpm.",
        layers: [
          ["Pantallas", "Donde pegas el enlace del producto y ves el precio."],
          ["Aplicación", "Se queda en la bandeja del sistema, junto al reloj."],
          ["Motor", "Decide cuándo mirar el precio sin molestar a la tienda."],
          [
            "Tiendas y avisos",
            "Consulta las tiendas y avisa cuando el precio baja.",
          ],
          ["Tu computadora", "Todo el historial queda en un archivo tuyo."],
        ],
        shots: [
          "Lista de Baixou con ocho productos de demostración, precio actual, variación en 7 días y estado de la meta (interfaz en portugués)",
          "Pantalla de alertas de Baixou con datos de demostración (interfaz en portugués)",
        ],
      },
      "nexus-helpdesk": {
        tagline: "Helpdesk multi-tenant con IA que se ejecuta localmente.",
        problem:
          "Las herramientas de soporte con IA suelen enviar datos de clientes a APIs en la nube. El reto fue atender a varias empresas en la misma base de datos, aisladas entre sí, sin que esos datos salieran de la infraestructura.",
        built: [
          "Backend en Rust con Axum y SQLx, dividido en contextos de dominio, con un Unit of Work compartido",
          "Worker de IA asíncrono: abrir un ticket no bloquea la API, y un fallo de la IA revierte la transacción",
          "RAG local con Ollama y Qdrant sobre la base de conocimiento",
          "Monorepo con Turborepo, pnpm y Cargo, con design system propio y varios temas",
        ],
        result:
          "El gateway, la actualización en tiempo real y la app web ya existen; el proyecto sigue en desarrollo.",
        layers: [
          ["Pantallas", "Donde la empresa se registra, atiende y administra."],
          [
            "Puerta de entrada",
            "Recibe las solicitudes y actualiza las pantallas al instante.",
          ],
          [
            "Tickets",
            "Cuida empresas, personas, tickets y base de conocimiento.",
          ],
          ["IA local", "Sugiere respuestas sin enviar datos fuera."],
          ["Base de datos", "Los datos de cada empresa, separados."],
        ],
      },
      conduit: {
        tagline:
          "Orquestador local de entornos de desarrollo, con túnel para webhooks.",
        problem:
          "Levantar un stack moderno pide cinco terminales: API, frontend, worker, Docker y túnel. Ver logs, reiniciar un servicio o repetir un webhook se vuelve fricción.",
        built: [
          "Arquitectura de dos binarios: la app de escritorio en Tauri y relay, un daemon en Rust para recibir webhooks",
          "Monorepo con Cargo workspaces, pnpm y Turborepo",
          "Tipos de dominio y manejo de errores compartidos entre los binarios",
          "Esquema SQLite con migraciones y la base de la app con rutas en React",
        ],
        result:
          "La base está lista y el diseño, documentado. La orquestación de procesos y el túnel son los próximos pasos.",
        layers: [
          [
            "Aplicación",
            "Una sola ventana para seguir el entorno de desarrollo.",
          ],
          [
            "Base común",
            "Los conceptos que la app y el servicio van a compartir.",
          ],
          [
            "Servicio de webhooks",
            "Recibirá avisos de internet y reintentará si fallan.",
          ],
          ["Túnel", "Conectará un servidor público con tu computadora."],
          ["Historial", "Guardará cada intento de entrega."],
        ],
      },
      "component-libraries": {
        tagline: "Bibliotecas de componentes React en un registro npm privado.",
        problem:
          "Los proyectos corporativos repetían las mismas piezas de interfaz, y cada repetición costaba tiempo y consistencia.",
        built: [
          "Componentes reutilizables en React, TypeScript y Tailwind CSS",
          "Documentación de los componentes en Storybook",
          "Publicación en un registro npm privado",
        ],
        result:
          "Una base de interfaz común para los proyectos internos. Los paquetes son privados.",
        layers: [
          ["Quién las usa", "Los proyectos de la empresa."],
          [
            "Distribución",
            "Las piezas llegan a cada proyecto por un registro privado.",
          ],
          [
            "Las piezas",
            "Botones, formularios y pantallas listos y documentados.",
          ],
        ],
      },
      "ai-chatbot-platform": {
        tagline: "Chatbots con Azure OpenAI dentro de SharePoint.",
        problem:
          "Respuestas que ya existían en los documentos de la empresa todavía dependían de que alguien las buscara.",
        built: [
          "Chatbots con Azure OpenAI integrados en SharePoint",
          "Automatización de respuestas",
          "Búsqueda avanzada con MongoDB Atlas Search",
        ],
        result:
          "Respuestas y búsqueda disponibles en el entorno que las personas ya usaban. El sistema es interno.",
        layers: [
          [
            "Donde la gente conversa",
            "Un chat dentro del portal que la empresa ya usa.",
          ],
          ["Servicio", "Recibe la pregunta y arma la respuesta."],
          ["IA y búsqueda", "Encuentra la información y escribe la respuesta."],
        ],
      },
      "power-platform-monitor": {
        tagline: "Análisis y monitoreo de flujos automatizados en tiempo real.",
        problem:
          "Los flujos automatizados debían analizarse, editarse y seguirse desde un solo lugar.",
        built: [
          "Aplicación integrada con la API de Power Platform",
          "Análisis, edición y monitoreo en tiempo real de datos y flujos",
        ],
        result:
          "Una vista única de los flujos automatizados. El sistema es interno.",
        layers: [
          ["Pantallas", "Un panel para seguir lo que está corriendo."],
          ["Servicio", "Busca y organiza la información."],
          ["Fuente de datos", "La propia plataforma de Microsoft."],
        ],
      },
    },
    experiences: {
      "hub-brasil-senior": {
        role: "Desarrollador Full Stack Senior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Ascendido a Senior en agosto de 2026. Responde por la plataforma Workflow, de la arquitectura a la operación, y participa en la construcción del sistema interno de la agencia.",
        highlights: [
          "Capacidad de entrega de la plataforma Workflow aumentada cerca de 5 veces",
          "Flujo de trabajo completo de la agencia en proceso de mapeo hacia un único sistema interno, construido junto con el equipo",
        ],
        outcome: "más capacidad de entrega en la plataforma Workflow",
      },
      "hub-brasil-mid": {
        role: "Desarrollador Full Stack Semi-Senior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Rol estratégico en el desarrollo y la evolución continua de la plataforma Workflow, responsable desde la definición de la arquitectura hasta la implementación y el mantenimiento del ecosistema Frontend (React) y Backend (NestJS).",
        highlights: [
          "Implementación de microservicios con NestJS y FastAPI aplicando DDD para sistemas desacoplados",
          "Estructuración de flujos asíncronos con Google Pub/Sub y optimización de consultas en PostgreSQL",
          "Desarrollo de interfaces complejas con React y TypeScript con foco en la componentización",
          "Desarrollo de sistemas de gestión de costos y automatización con orquestadores de IA",
          "Creación integral de sistemas de reserva de tickets y proyectos de estandarización técnica",
        ],
      },
      "class-solutions-mid": {
        role: "Desarrollador Web Semi-Senior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Desarrollo de soluciones empresariales de alta complejidad centradas en el ecosistema SharePoint Framework (SPFx), para grandes clientes de los sectores de Logística, Agronegocios, Legal y Ciberseguridad.",
        highlights: [
          "Tech Lead en el frente de Power Automate, orientando al equipo y definiendo estándares de gobernanza",
          "Foco estratégico en la reducción de costos mediante la creación y optimización de workflows escalables",
          "Creación de una aplicación integrada con la API de Power Platform para análisis y monitoreo en tiempo real",
          "Colaboración en chatbots y aplicaciones con Azure OpenAI para optimizar la productividad",
        ],
      },
      "class-solutions-junior": {
        role: "Desarrollador Web Junior",
        location: "São Paulo, Brasil",
        modality: "Híbrido",
        description:
          "Enfocado en el desarrollo de soluciones corporativas dinámicas y escalables dentro del ecosistema SharePoint Framework (SPFx), con fuerte énfasis en el rendimiento y la experiencia de usuario.",
        highlights: [
          "Refactorización de un paquete central que redujo el tiempo de respuesta en aproximadamente un 70%",
          "Construcción y mantenimiento de SPAs complejas con React.js y TypeScript",
          "Colaboración en proyectos con Azure OpenAI y Azure Cognitive Search para la automatización de procesos",
          "Entrega de soluciones para los sectores de Logística, Agronegocios, Legal y Ciberseguridad",
        ],
        outcome:
          "menos tiempo de respuesta tras refactorizar un paquete central",
      },
      "class-solutions-intern": {
        role: "Desarrollador Web (Prácticas)",
        location: "São Paulo, Brasil",
        modality: "Presencial",
        description:
          "Apoyo en el desarrollo de soluciones corporativas y componentes personalizados en el ecosistema Microsoft 365 e interfaces modernas en React.js.",
        highlights: [
          "Creación de componentes de interfaz con SPFx y React.js garantizando la adaptabilidad a cada pantalla",
          "Consumo e integración de APIs RESTful con Microsoft Graph y SharePoint API",
          "Configuración de endpoints y mantenimiento preventivo de servicios integrados",
          "Estudio y aplicación de Clean Code, Clean Architecture y Refactoring",
        ],
      },
    },
    interludes: {
      "study-2025": "Estudio y proyectos personales",
    },
    clients: {
      "siemens-healthineers":
        "Proceso de solicitud para la construcción de sistemas médicos (p. ej., máquinas de resonancia magnética)",
      "nubank-ironman": "Sistema de tickets para bicicletas",
      "c6-bank": "Landing page de promoción de corredores",
      ajinomoto: "Sistema de checklist",
      nsk: "Sistema de gestión de tickets de soporte",
      "maxion-wheels": "Sistema de tickets de incidentes",
      vedacit: "Plataforma de e-learning",
    },
  },
}
