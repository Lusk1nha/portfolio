import type { Translations } from "./pt"

export const es: Translations = {
  nav: {
    home: "inicio",
    projects: "proyectos",
    experience: "experiencia",
    stack: "stack",
    clients: "clientes",
    contact: "contacto",
    cv: "cv",
  },
  hero: {
    badge: "apasionado por la arquitectura y el código",
    greeting: "Hola, soy",
    name: "Lucas Pedro da Hora",
    title: "Desarrollador Full Stack Senior",
    subtitle: "React · Next.js · TypeScript · Node.js · NestJS · PostgreSQL",
    description:
      "Diseño y entrego plataformas web de principio a fin, con {years} de experiencia, Clean Architecture y DDD como base y automatización con IA donde aporta valor.",
    cta_projects: "Ver proyectos",
    cta_contact: "Contactar",
    cta_cv: "Ver currículum",
    location: "São Paulo, SP",
    languages: "PT Nativo · EN Intermedio",
  },
  about: {
    title: "Sobre mí",
    subtitle: "$ cat sobre_mi.md",
    outcomes: {
      throughput: "más capacidad de entrega en la plataforma Workflow",
      response:
        "menos tiempo de respuesta tras refactorizar un paquete central",
      years: "años de experiencia profesional",
    },
    pillars: {
      quality: {
        title: "Código de Calidad",
        description:
          "Entusiasta del Clean Code y Clean Architecture. Aplico principios SOLID y Patrones de Diseño para crear software escalable, testable y mantenible.",
      },
      performance: {
        title: "Rendimiento e Impacto",
        description:
          "Busco resultados medibles: cerca de 5x más capacidad de entrega en la plataforma Workflow y cerca de un 70% menos de tiempo de respuesta tras refactorizar un paquete central.",
      },
      leadership: {
        title: "Liderazgo Técnico",
        description:
          "Como Tech Lead, desarrollé habilidades para guiar equipos y definir estándares de gobernanza, conectando la tecnología con las necesidades del negocio.",
      },
    },
    formation: "Graduado en Análisis y Desarrollo de Sistemas por la FAM.",
    beyond: {
      title: "Más allá del código",
      running: "Running — 5km y 10km",
      coffee: "Café de especialidad",
      gaming: "Juegos indie",
    },
  },
  experience: {
    title: "Experiencia",
    subtitle: "$ git log --oneline --carrera",
    present: "actualidad",
    level: {
      intern: "Pasante",
      junior: "Junior",
      mid: "Semi-Senior",
      senior: "Senior",
    },
    stack_label: "Stack:",
    timeline_chart: "$ git log --graph --carrera",
    view_all: "Ver trayectoria completa",
  },
  projects: {
    title: "Proyectos",
    subtitle: "$ ls -la ~/proyectos",
    view_all: "Ver todos los proyectos",
    view_github: "Ver en GitHub",
    view_demo: "Ver demo",
    status: {
      active: "activo",
      delivered: "entregado",
      released: "publicado",
      wip: "en curso",
    },
    featured_title: "Proyectos Destacados",
    language_chart: "$ du -h --by-language",
    context: {
      professional: "Proyecto interno",
      personal: "Proyecto personal",
    },
    problem: "Problema",
    built: "Qué se construyó",
    result: "Resultado",
    architecture: "Arquitectura",
    private_note:
      "Vista simplificada. Es un sistema interno: su código y sus pantallas no son públicos.",
    read_case: "Ver el caso",
    view_release: "Descargar",
    next: "Siguiente proyecto",
    origin: "Origen",
    previous: "Proyecto anterior",
    group: {
      professional: "En el trabajo",
      personal: "Proyectos personales",
    },
  },
  stack: {
    title: "Stack",
    subtitle: "$ cat package.json | jq .dependencies",
    proficiency: "$ top --sort=level",
    radar: "$ radar --scan-groups",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
      cloud: "Cloud e Infraestructura",
      ai: "Inteligencia Artificial",
      architecture: "Arquitectura",
      tools: "Herramientas",
    },
  },
  clients: {
    title: "Clientes",
    subtitle: "$ ls -la ~/clients",
    note: "Empresas cuyos sistemas ayudé a entregar. Solo indico el nombre y el tipo de sistema: los detalles internos quedan en cada empresa.",
  },
  contact: {
    title: "Contacto",
    subtitle: "$ send --message",
    description:
      "Siempre estoy abierto a discutir sobre nuevas tecnologías, arquitectura de software y soluciones basadas en IA. ¿Hablamos?",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Enviar email",
    cta_cv: "Ver currículum",
    open_to: "Interesado en",
    opportunities: [
      "Arquitectura de software",
      "Integración de IA",
      "Open source",
    ],
    form: {
      name_label: "Nombre",
      name_placeholder: "Tu nombre",
      email_label: "Email",
      email_placeholder: "tu@email.com",
      message_label: "Mensaje",
      message_placeholder: "Hola Lucas, me gustaría hablar sobre...",
      submit: "Enviar mensaje",
      submitting: "Enviando...",
      success_title: "¡Mensaje enviado!",
      success_message: "Gracias por contactarme. Te responderé pronto.",
      error_title: "Error al enviar",
      error_message:
        "Algo salió mal. Inténtalo de nuevo o usa el email directamente.",
      rate_limited_message:
        "Demasiados intentos. Espera un momento antes de enviar de nuevo.",
      retry: "Intentar de nuevo",
    },
  },
  cv: {
    title: "Currículum",
    subtitle: "$ cat cv.md",
    print: "Imprimir / Guardar como PDF",
    download: "Descargar PDF",
    download_loading: "Generando PDF...",
    summary: {
      title: "Resumen Profesional",
      text: "Desarrollador Full Stack Senior con {years} de experiencia construyendo sistemas web de alto rendimiento. Especialista en React, Next.js, TypeScript, Node.js, NestJS y PostgreSQL, con sólida experiencia en arquitectura de microservicios, DDD, Clean Architecture e integración de IA. Trabajé como Tech Lead, guiando equipos y definiendo estándares de gobernanza técnica.",
    },
    education: {
      title: "Educación",
      degree: "Grado en Análisis y Desarrollo de Sistemas",
      institution: "FAM — Centro Universitário das Américas",
      period: "2021 — 2023",
    },
    skills: {
      title: "Habilidades Técnicas",
    },
    languages: {
      title: "Idiomas",
      portuguese: "Portugués — Nativo",
      english: "Inglés — Intermedio (lectura, escritura y conversación)",
    },
    experience: {
      title: "Experiencia Profesional",
    },
  },
  footer: {
    recording:
      "Este sitio graba las visitas con Microsoft Clarity para mejorar.",
    privacy: "Privacidad",
    built_with: "Desarrollado con",
    and: "y",
    source: "Código fuente en GitHub",
  },
  theme: {
    label: "Tema",
    toggle: "Cambiar tema",
    shuffle: "Alternar temas",
    shuffle_stop: "Dejar de alternar",
  },
  language: {
    toggle: "PT",
  },
  common: {
    loading: "Cargando...",
    error: "Error al cargar",
    stars: "estrellas",
    forks: "forks",
    see_more: "Ver más",
  },
}
