interface PageSeo {
  title: string
  description: string
}

export interface Translations {
  nav: {
    home: string
    projects: string
    experience: string
    stack: string
    clients: string
    contact: string
    cv: string
  }
  hero: {
    badge: string
    greeting: string
    name: string
    /** Transliteration, decorative only: the name itself is never translated. */
    name_note?: string
    title: string
    subtitle: string
    description: string
    cta_projects: string
    cta_contact: string
    cta_cv: string
    location: string
    languages: string
  }
  about: {
    title: string
    subtitle: string
    outcomes: {
      throughput: string
      response: string
      years: string
    }
    pillars: {
      quality: { title: string; description: string }
      performance: { title: string; description: string }
      leadership: { title: string; description: string }
    }
    formation: string
    beyond: {
      title: string
      running: string
      coffee: string
      gaming: string
    }
  }
  experience: {
    title: string
    subtitle: string
    present: string
    level: {
      intern: string
      junior: string
      mid: string
      senior: string
    }
    stack_label: string
    timeline_chart: string
    view_all: string
  }
  projects: {
    title: string
    subtitle: string
    view_all: string
    view_github: string
    view_demo: string
    status: {
      active: string
      delivered: string
      released: string
      wip: string
    }
    featured_title: string
    language_chart: string
    context: {
      professional: string
      personal: string
    }
    problem: string
    built: string
    result: string
    architecture: string
    private_note: string
    case_study: string
    read_case: string
    view_release: string
    next: string
    origin: string
    previous: string
    group: {
      professional: string
      personal: string
    }
  }
  stack: {
    title: string
    subtitle: string
    proficiency: string
    radar: string
    groups: {
      frontend: string
      backend: string
      cloud: string
      ai: string
      architecture: string
      tools: string
    }
  }
  clients: {
    title: string
    subtitle: string
    note: string
  }
  contact: {
    title: string
    subtitle: string
    description: string
    email_label: string
    linkedin_label: string
    github_label: string
    cta: string
    cta_cv: string
    open_to: string
    opportunities: string[]
    form: {
      name_label: string
      name_placeholder: string
      email_label: string
      email_placeholder: string
      message_label: string
      message_placeholder: string
      submit: string
      submitting: string
      success_title: string
      success_message: string
      error_title: string
      error_message: string
      rate_limited_message: string
      retry: string
    }
  }
  cv: {
    title: string
    subtitle: string
    print: string
    download: string
    download_loading: string
    summary: {
      title: string
      text: string
    }
    education: {
      title: string
      degree: string
      institution: string
      period: string
    }
    skills: {
      title: string
    }
    languages: {
      title: string
      portuguese: string
      english: string
    }
    experience: {
      title: string
    }
  }
  footer: {
    recording: string
    privacy: string
    built_with: string
    and: string
    source: string
  }
  theme: {
    label: string
    toggle: string
    shuffle: string
    shuffle_stop: string
  }
  language: {
    toggle: string
  }
  terminal: {
    hint: string
    output_label: string
    input_label: string
    placeholder: string
    navigating: string
    home: string
    not_found: string
    not_found_hint: string
    of_experience: string
    location: string
    help: {
      help: string
      whoami: string
      skills: string
      contact: string
      go_to: string
      ls: string
      clear: string
      secrets: string
    }
    eggs: {
      denied: string
      reported: string
      connecting: string
      firewall: string
      encryption: string
      granted: string
      kidding: string
      fuel: string
      matrix: string
      hack: string
      coffee: string
      fortune: string
      sudo: string
    }
  }
  not_found: {
    title: string
    error: string
    home: string
  }
  seo: {
    home: { description: string }
    projects: PageSeo
    experience: PageSeo
    stack: PageSeo
    clients: PageSeo
    contact: PageSeo
    cv: PageSeo
    privacy: PageSeo
    project: string
    breadcrumb_home: string
  }
  common: {
    skip: string
    loading: string
    error: string
    stars: string
    forks: string
    see_more: string
  }
}

export const pt: Translations = {
  nav: {
    home: "início",
    projects: "projetos",
    experience: "experiência",
    stack: "stack",
    clients: "clientes",
    contact: "contato",
    cv: "currículo",
  },
  hero: {
    badge: "apaixonado por arquitetura e código",
    greeting: "Olá, eu sou",
    name: "Lucas Pedro da Hora",
    title: "Desenvolvedor Full Stack Sênior",
    subtitle: "React · Next.js · TypeScript · Node.js · NestJS · PostgreSQL",
    description:
      "Projeto e entrego plataformas web de ponta a ponta, com {years} de experiência, Clean Architecture e DDD na base e automação com IA onde ela faz diferença.",
    cta_projects: "Ver projetos",
    cta_contact: "Entrar em contato",
    cta_cv: "Ver currículo",
    location: "São Paulo, SP",
    languages: "PT Nativo · EN Intermediário (leitura e escrita)",
  },
  about: {
    title: "Sobre mim",
    subtitle: "$ cat about.md",
    outcomes: {
      throughput: "mais vazão de entrega na plataforma Workflow",
      response: "menos tempo de resposta após refatorar um pacote core",
      years: "anos de experiência profissional",
    },
    pillars: {
      quality: {
        title: "Código de Qualidade",
        description:
          "Entusiasta de Clean Code e Clean Architecture. Aplico SOLID e Design Patterns para software escalável, testável e de fácil manutenção.",
      },
      performance: {
        title: "Performance e Impacto",
        description:
          "Busco resultados que dá para medir: cerca de 5x mais vazão de entrega na plataforma Workflow e cerca de 70% menos tempo de resposta após refatorar um pacote core.",
      },
      leadership: {
        title: "Liderança Técnica",
        description:
          "Como Tech Lead, desenvolvi habilidade de orientar times e definir padrões de governança, conectando tecnologia às necessidades do negócio.",
      },
    },
    formation: "Graduado em Análise e Desenvolvimento de Sistemas pela FAM.",
    beyond: {
      title: "Além do código",
      running: "Corrida — 5km e 10km",
      coffee: "Café especial",
      gaming: "Jogos indie",
    },
  },
  experience: {
    title: "Experiência",
    subtitle: "$ git log --oneline --career",
    present: "o momento",
    level: {
      intern: "Estágio",
      junior: "Júnior",
      mid: "Pleno",
      senior: "Sênior",
    },
    stack_label: "Stack:",
    timeline_chart: "$ git log --graph --career",
    view_all: "Ver trajetória completa",
  },
  projects: {
    title: "Projetos",
    subtitle: "$ ls -la ~/projects",
    view_all: "Ver todos os projetos",
    view_github: "Ver no GitHub",
    view_demo: "Ver demo",
    status: {
      active: "ativo",
      delivered: "entregue",
      released: "publicado",
      wip: "em andamento",
    },
    featured_title: "Projetos em Destaque",
    language_chart: "$ du -h --by-language",
    context: {
      professional: "Projeto interno",
      personal: "Projeto pessoal",
    },
    problem: "Problema",
    built: "O que foi construído",
    result: "Resultado",
    architecture: "Arquitetura",
    private_note:
      "Visão simplificada. É um sistema interno, então código e telas não são públicos.",
    case_study: "estudo de caso",
    read_case: "Ver o caso",
    view_release: "Baixar",
    next: "Próximo projeto",
    origin: "Origem",
    previous: "Projeto anterior",
    group: {
      professional: "No trabalho",
      personal: "Projetos pessoais",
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
      cloud: "Cloud & Infra",
      ai: "Inteligência Artificial",
      architecture: "Arquitetura",
      tools: "Ferramentas",
    },
  },
  clients: {
    title: "Clientes",
    subtitle: "$ ls -la ~/clients",
    note: "Empresas cujos sistemas ajudei a entregar. Listo apenas o nome e o tipo de sistema: detalhes internos ficam com cada empresa.",
  },
  contact: {
    title: "Contato",
    subtitle: "$ send --message",
    description:
      "Estou sempre aberto a discutir novas tecnologias, arquitetura de software e soluções baseadas em IA. Vamos conversar?",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Enviar email",
    cta_cv: "Ver currículo",
    open_to: "Me interessa",
    opportunities: [
      "Arquitetura de software",
      "Integração de IA",
      "Open source",
    ],
    form: {
      name_label: "Nome",
      name_placeholder: "Seu nome",
      email_label: "Email",
      email_placeholder: "seu@email.com",
      message_label: "Mensagem",
      message_placeholder: "Olá Lucas, gostaria de conversar sobre...",
      submit: "Enviar mensagem",
      submitting: "Enviando...",
      success_title: "Mensagem enviada!",
      success_message: "Obrigado pelo contato. Responderei em breve.",
      error_title: "Erro ao enviar",
      error_message:
        "Algo deu errado. Tente novamente ou use o email diretamente.",
      rate_limited_message:
        "Muitas tentativas. Aguarde um momento antes de enviar novamente.",
      retry: "Tentar novamente",
    },
  },
  cv: {
    title: "Currículo",
    subtitle: "$ cat curriculo.md",
    print: "Imprimir / Salvar PDF",
    download: "Baixar PDF",
    download_loading: "Gerando PDF...",
    summary: {
      title: "Resumo Profissional",
      text: "Desenvolvedor Full Stack Sênior com {years} de experiência na criação de sistemas web de alta performance. Especialista em React, Next.js, TypeScript, Node.js, NestJS e PostgreSQL, com sólida experiência em arquitetura de microsserviços, DDD, Clean Architecture e integração de IA. Atuei como Tech Lead, orientando times e definindo padrões de governança técnica.",
    },
    education: {
      title: "Formação",
      degree: "Tecnólogo em Análise e Desenvolvimento de Sistemas",
      institution: "FAM — Centro Universitário das Américas",
      period: "2021 — 2023",
    },
    skills: {
      title: "Habilidades Técnicas",
    },
    languages: {
      title: "Idiomas",
      portuguese: "Português — Nativo",
      english:
        "Inglês — Leitura e escrita intermediárias, conversação em desenvolvimento",
    },
    experience: {
      title: "Experiência Profissional",
    },
  },
  footer: {
    recording:
      "Este site grava as visitas com o Microsoft Clarity para melhorar.",
    privacy: "Privacidade",
    built_with: "Feito com",
    and: "e",
    source: "Código fonte no GitHub",
  },
  theme: {
    label: "Tema",
    toggle: "Trocar tema",
    shuffle: "Alternar temas sozinho",
    shuffle_stop: "Parar de alternar",
  },
  language: {
    toggle: "EN",
  },
  terminal: {
    hint: "digite 'help' para ver os comandos",
    output_label: "Saída do terminal",
    input_label: "Comando do terminal",
    placeholder: "digite um comando...",
    navigating: "indo para",
    home: "início",
    not_found: "comando não encontrado",
    not_found_hint: "digite 'help' para ver os comandos",
    of_experience: "de experiência",
    location: "São Paulo, Brasil (UTC-3)",
    help: {
      help: "mostra esta mensagem",
      whoami: "sobre mim",
      skills: "stack técnica",
      contact: "informações de contato",
      go_to: "ir para",
      ls: "lista as páginas",
      clear: "limpa o terminal",
      secrets: "...e alguns segredos",
    },
    eggs: {
      denied: "Permissão negada.",
      reported: "Este incidente será reportado.",
      connecting: "[CONECTANDO] alvo: mainframe...",
      firewall: "Burlando o firewall...",
      encryption: "Quebrando a criptografia... pronto",
      granted: "[ACESSO LIBERADO]",
      kidding: "Brincadeira. Código limpo > hackear.",
      fuel: "Tanque cheio. Pronto para programar.",
      matrix: "entre na matrix",
      hack: "estou dentro",
      coffee: "reabastecer",
      fortune: "palavras de sabedoria",
      sudo: "tente rm -rf /",
    },
  },
  not_found: {
    title: "Página não encontrada",
    error: "Arquivo ou diretório inexistente",
    home: "← voltar ao início",
  },
  seo: {
    home: {
      description:
        "{role} em São Paulo com {years} de experiência em React, Next.js, TypeScript, Node.js, NestJS e PostgreSQL. Clean Architecture, DDD e automação com IA.",
    },
    projects: {
      title: "Projetos",
      description:
        "Projetos de Lucas Pedro da Hora: o problema, o que foi construído, a stack e o resultado, da plataforma Workflow a ferramentas open source em React, Rust e Tauri.",
    },
    experience: {
      title: "Experiência",
      description:
        "Trajetória de Lucas Pedro da Hora, Desenvolvedor Full Stack Sênior: de estagiário a sênior na Class Solutions e na HUB Brasil, com React, NestJS, PostgreSQL e DDD.",
    },
    stack: {
      title: "Stack",
      description:
        "A stack com que Lucas Pedro da Hora trabalha: React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Docker, GCP, RabbitMQ e integrações com IA.",
    },
    clients: {
      title: "Clientes",
      description:
        "Sistemas que Lucas Pedro da Hora ajudou a entregar para Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, HUB Brasil, Nubank e C6 Bank.",
    },
    contact: {
      title: "Contato",
      description:
        "Fale com Lucas Pedro da Hora sobre arquitetura de software, plataformas em React e Node.js, automação com IA e open source.",
    },
    cv: {
      title: "Currículo",
      description:
        "Currículo de Lucas Pedro da Hora, Desenvolvedor Full Stack Sênior: experiência profissional, formação e competências técnicas. Disponível em PDF.",
    },
    privacy: {
      title: "Privacidade",
      description:
        "O que o lucaspedro.dev registra sobre uma visita e por quê: Microsoft Clarity, métricas da Vercel, formulário de contato e o que fica no seu navegador.",
    },
    project: "{tagline} Feito com {stack} por Lucas Pedro da Hora, {role}.",
    breadcrumb_home: "Início",
  },
  common: {
    skip: "Pular para o conteúdo",
    loading: "Carregando...",
    error: "Erro ao carregar",
    stars: "estrelas",
    forks: "forks",
    see_more: "Ver mais",
  },
}
