import type { Translations } from "./pt"

export const es: Translations = {
  nav: {
    home: "inicio",
    projects: "proyectos",
    experience: "experiencia",
    stack: "stack",
    lab: "lab",
    tools: "herramientas",
    clients: "clientes",
    contact: "contacto",
    cv: "cv",
  },
  menu: {
    journey: "trayectoria",
    submenu: "Submenú de {name}",
    open: "Abrir la herramienta",
    allTools: "todas las herramientas",
    marker: "[CONTRASEÑA_1]",
    hints: {
      experience: "puestos, empresas y fechas",
      stack: "lo que uso, con evidencia",
      clients: "dónde funcionó el trabajo",
      cv: "currículum en una página, en PDF",
      limpaLog: "Quita secretos de un log antes de pegarlo en una IA",
    },
  },
  palette: {
    label: "Paleta de comandos",
    placeholder: "buscar o ejecutar...",
    empty: "No se encontró nada.",
    pages: "páginas",
    actions: "acciones",
    projects: "proyectos",
    themes: "temas",
    languages: "idiomas",
    copy_email: "copiar correo",
    download_cv: "descargar currículum (PDF)",
    open: "comandos",
  },
  status: { motion: "movimiento", on: "activado", off: "desactivado" },
  hero: {
    name: "Lucas Pedro da Hora",
    title: "Desarrollador Full Stack Senior",
    cta_projects: "Ver proyectos",
    cta_contact: "Contactar",
    cta_cv: "Ver currículum",
    location: "São Paulo, SP",
    languages: "PT Nativo · EN Intermedio (lectura y escritura)",
    proof:
      "Responsable de la plataforma Workflow, de la arquitectura al mantenimiento. La capacidad de entrega subió cerca de 5 veces.",
    clients_label: "Sistemas que ayudé a entregar",
    hole: "Caer en este agujero negro",
    dust: "Aquí el polvo es atraído desde más lejos que en la realidad.",
    portrait_alt: "Retrato de Lucas Pedro da Hora",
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
    filter_all: "todo",
    filter_label: "Filtrar por tecnología",
    filter_empty: "Ningún proceso usa esa tecnología.",
    preview: {
      demo: "demostración",
      price: "El precio bajó: momento de avisar",
      ticket: "Ticket: no puedo acceder al sistema desde esta mañana.",
      reply:
        "Sugerencia de la IA local: pide la hora del error y revisa el estado del acceso.",
    },
    title: "Proyectos",
    subtitle: "$ ls -la ~/proyectos",
    view_all: "Ver todos los proyectos",
    view_github: "Ver en GitHub",
    view_demo: "Ver demo",
    status: {
      active: "en producción",
      delivered: "entregado",
      released: "publicado",
      wip: "en evolución",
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
    case_study: "caso de estudio",
    read_case: "Ver el caso",
    view_release: "Descargar",
    next: "Siguiente proyecto",
    origin: "Origen",
    previous: "Proyecto anterior",
    user: { professional: "trabajo", personal: "personal" },
  },
  stack: {
    title: "Stack",
    subtitle: "$ cat package.json | jq .dependencies",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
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
    copy: "copiar",
    copied: "copiado",
    title: "Contacto",
    subtitle: "$ send --message",
    description: "Puede escribirme por correo, LinkedIn o GitHub.",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Enviar email",
    cta_cv: "Ver currículum",
    topics_title: "Temas que me interesan",
    topics: ["Arquitectura de software", "Integración de IA", "Open source"],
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
    man: { name: "Nombre", see_also: "Véase también" },
    title: "Currículum",
    subtitle: "$ man lucas",
    print: "Imprimir / Guardar como PDF",
    download: "Descargar PDF",
    download_loading: "Generando PDF...",
    summary: {
      title: "Resumen Profesional",
      text: "Desarrollador Full Stack Senior con {years} de experiencia construyendo sistemas web de alto rendimiento. Especialista en React, TypeScript, Node.js, NestJS y PostgreSQL, con sólida experiencia en arquitectura de microservicios, DDD, Clean Architecture e integración de IA. Trabajé como Tech Lead, guiando equipos y definiendo estándares de gobernanza técnica.",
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
      english:
        "Inglés — Lectura y escritura intermedias, conversación en desarrollo",
    },
    experience: {
      title: "Experiencia Profesional",
    },
  },
  footer: {
    recording:
      "Este sitio graba las visitas con Microsoft Clarity para mejorar.",
    privacy: "Privacidad",
    built_with: "Diseñado y creado por Lucas Pedro da Hora con",
    and: "y",
    source: "Código fuente en GitHub",
  },
  theme: {
    label: "Tema",
    toggle: "Cambiar tema",
  },
  language: {
    toggle: "PT",
  },
  terminal: {
    hint: "escribe 'help' para ver los comandos",
    output_label: "Salida de la terminal",
    input_label: "Comando de la terminal",
    placeholder: "escribe un comando...",
    navigating: "yendo a",
    home: "inicio",
    not_found: "comando no encontrado",
    not_found_hint: "escribe 'help' para ver los comandos",
    of_experience: "de experiencia",
    location: "São Paulo, Brasil (UTC-3)",
    deploy: {
      online: "en línea",
      commit: "commit",
      pages: "páginas",
      languages: "idiomas",
      checks: "controles",
      checks_value: "pruebas · contraste · presupuesto",
    },
    theme: { available: "temas", unknown: "tema desconocido" },
    help: {
      filter: "filtra por tecnología",
      theme: "lista o cambia el tema",
      deploy: "estado del sitio en línea",
      help: "muestra este mensaje",
      whoami: "sobre mí",
      skills: "stack técnico",
      contact: "información de contacto",
      go_to: "ir a",
      ls: "lista las páginas",
      clear: "limpia la terminal",
      secrets: "...y algunos secretos",
    },
    eggs: {
      denied: "Permiso denegado.",
      reported: "Este incidente será reportado.",
      connecting: "[CONECTANDO] objetivo: mainframe...",
      firewall: "Evadiendo el firewall...",
      encryption: "Rompiendo el cifrado... listo",
      granted: "[ACCESO CONCEDIDO]",
      kidding: "Es broma. Código limpio > hackear.",
      fuel: "Tanque lleno. Listo para programar.",
      matrix: "entra en la matrix",
      hack: "estoy dentro",
      coffee: "recargar energía",
      fortune: "palabras de sabiduría",
      sudo: "prueba rm -rf /",
      startx: "mira el sistema por dentro",
    },
  },
  not_found: {
    title: "Página no encontrada",
    error: "No existe el archivo o el directorio",
    home: "← volver al inicio",
  },
  lab: {
    title: "Lab",
    subtitle: "$ ls ~/lab",
    intro:
      "Experimentos con fecha, abiertos para jugar. Nada se descarga antes de que pidas ejecutarlo.",
    experiments: {
      galaxies: {
        title: "Colisión de galaxias",
        text: "A cada estrella la atraen 60 grandes masas, más los agujeros negros que lances: con 262 mil estrellas son casi 16 millones de atracciones por fotograma. Es una sola colisión cortada por la mitad: de un lado la física en TypeScript, del otro en Rust (WebAssembly con SIMD), saliendo en el mismo instante. Arrastra la línea y mira cuál se queda atrás.",
        limits:
          "Qué está simplificado: las estrellas no se atraen entre sí, cada galaxia pesa como unas decenas de puntos, y la fusión de los dos centros sigue una fórmula de fricción.",
        hint: "Toca o arrastra en el espacio para lanzar un agujero negro en los dos universos.",
        unit: "estrellas",
        action: "lanzar un agujero negro",
      },
      planet: {
        title: "Nace un planeta",
        text: "Llueve sobre un mundo de roca desnuda. En cada fotograma el agua corre de celda en celda, arranca el suelo y lo deposita más adelante, hasta que aparecen ríos, lagos y deltas. Después llegan el verde y las luces de las ciudades. La erosión corre en TypeScript de un lado y en Rust del otro: mira qué mundo cobra vida primero. El relieve está exagerado para que se vea.",
        limits:
          "Qué está simplificado: solo se calculan el agua y el suelo. El verde, las ciudades, las nubes y el fuego del impacto son dibujo.",
        hint: "Arrastra para girar el planeta. Toca para lanzar un meteorito a los dos mundos; mantén pulsado antes de soltar para uno mayor.",
        unit: "celdas",
        action: "lanzar un meteorito",
      },
      "black-hole": {
        title: "Un agujero negro de cerca",
        text: "Cada rayo de luz se sigue desde el ojo hasta donde termina, curvado por la gravedad: por eso el disco de gas aparece por encima y por debajo de la sombra a la vez. Al sumergirse, el mismo cálculo cierra el cielo entero en un círculo sobre ti. En cada fotograma se trazan de nuevo todos los rayos, en TypeScript a un lado y en Rust al otro. Este no gira, como sí hacen los reales, y la luz de sus chorros va en línea recta.",
        limits:
          "Qué está simplificado: la estrella que lanzas son 5 mil pedazos bajo una gravedad aproximada, calculados en TypeScript en los dos lados. Solo se comparan los rayos de luz. El polvo de la caída es dibujo.",
        hint: "Arrastra para girar la vista. Toca para lanzar una estrella, mantén pulsado para una mayor, o sumérgete tú.",
        unit: "rayos",
        action: "lanzar una estrella",
      },
    },
    spotlight:
      "Hasta 524 mil estrellas en dos galaxias que se desgarran y se fusionan. La misma física corre en TypeScript y en Rust, cada una en media pantalla, y puedes lanzar agujeros negros en las dos.",
    open: "Ver la colisión",
    worlds: "Mundos del lab",
    dive: "sumergirse",
    run: "ejecutar",
    pause: "pausar",
    resume: "continuar",
    failed: "La simulación no pudo iniciarse en este navegador.",
    without_rust:
      "El lado en Rust no se inició en este navegador. TypeScript está funcionando solo.",
    method:
      "Sobre la comparación: Rust calcula en precisión simple (f32), de cuatro en cuatro; TypeScript hace las mismas cuentas en precisión doble (f64), como todo JavaScript, y guarda el resultado en f32. En modo auto, el tamaño es el que cabe en un fotograma para Rust, así que TypeScript se queda atrás a propósito. Los dos calientan el mismo número de pasos antes de salir.",
    fullscreen: "pantalla completa",
    leave_fullscreen: "salir de pantalla completa",
    split: "Línea entre TypeScript y Rust",
    restart: "reiniciar",
    auto: "auto",
    hud: {
      size: "tamaño del .wasm",
      step: "un paso",
      time: "tiempo",
      thread: "se ejecuta en",
      worker: "worker",
      main_thread: "hilo principal",
    },
  },
  tools: {
    title: "Herramientas",
    subtitle: "$ ls ~/herramientas",
    tagline: "Pega el log. Los secretos se quedan aquí.",
    text: "Tokens, contraseñas, CPF, CNPJ y correos salen del texto antes de que vaya a una IA o a un ticket. Todo se ejecuta en tu dispositivo.",
    points: [
      "No se envía ni se guarda nada",
      "Sin cuenta, anuncios ni analítica",
      "Cinco idiomas",
    ],
    open: "Abrir limpa-log",
  },
  seo: {
    tools: {
      title: "Herramientas",
      description:
        "Herramientas gratuitas de Lucas Pedro da Hora que funcionan en el navegador. limpa-log quita secretos y datos personales de un log antes de pegarlo en una IA.",
    },
    lab: {
      title: "Lab",
      description:
        "Experimentos de Lucas Pedro da Hora: galaxias en colisión, un planeta tallado por la lluvia y un agujero negro, con la misma física en TypeScript y en Rust.",
    },
    home: {
      description:
        "{role} en São Paulo con {years} de experiencia en React, TypeScript, Node.js, NestJS y PostgreSQL. Clean Architecture, DDD y automatización con IA.",
    },
    projects: {
      title: "Proyectos",
      description:
        "Proyectos de Lucas Pedro da Hora: el problema, lo que se construyó, el stack y el resultado, de la plataforma Workflow a herramientas open source en React, Rust y Tauri.",
    },
    experience: {
      title: "Experiencia",
      description:
        "Trayectoria de Lucas Pedro da Hora, Desarrollador Full Stack Senior: de pasante a senior en Class Solutions y HUB Brasil, con React, NestJS, PostgreSQL y DDD.",
    },
    stack: {
      title: "Stack",
      description:
        "El stack con el que trabaja Lucas Pedro da Hora: React, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, RabbitMQ e integraciones con IA.",
    },
    clients: {
      title: "Clientes",
      description:
        "Sistemas que Lucas Pedro da Hora ayudó a entregar para Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, Nubank y C6 Bank.",
    },
    contact: {
      title: "Contacto",
      description:
        "Contacta con Lucas Pedro da Hora sobre arquitectura de software, plataformas en React y Node.js, automatización con IA y open source.",
    },
    cv: {
      title: "Currículum",
      description:
        "Currículum de Lucas Pedro da Hora, Desarrollador Full Stack Senior: experiencia profesional, formación y competencias técnicas. Disponible en PDF.",
    },
    privacy: {
      title: "Privacidad",
      description:
        "Lo que lucaspedro.dev registra sobre una visita y por qué: Microsoft Clarity, métricas de Vercel, formulario de contacto y lo que queda en tu navegador.",
    },
    project: "{tagline} Hecho con {stack} por Lucas Pedro da Hora, {role}.",
    breadcrumb_home: "Inicio",
  },
  common: {
    skip: "Saltar al contenido",
    loading: "Cargando...",
    error: "Error al cargar",
    stars: "estrellas",
    forks: "forks",
    see_more: "Ver más",
  },
}
