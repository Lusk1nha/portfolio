import type { ExperimentId } from "@/domain/lab/experiments"
interface PageSeo {
  title: string
  description: string
}

export type ToolId = "limpaLog" | "rastro"

interface ToolText {
  tagline: string
  text: string
  points: string[]
  open: string
}

export interface Translations {
  nav: {
    home: string
    projects: string
    experience: string
    stack: string
    lab: string
    tools: string
    clients: string
    contact: string
    cv: string
  }
  menu: {
    journey: string
    submenu: string
    open: string
    allTools: string
    /** What each tool turns a value into, in this language. */
    samples: Record<ToolId, string>
    hints: Record<"experience" | "stack" | "clients" | "cv" | ToolId, string>
  }
  palette: {
    label: string
    placeholder: string
    empty: string
    pages: string
    actions: string
    projects: string
    themes: string
    languages: string
    copy_email: string
    download_cv: string
    open: string
  }
  status: { motion: string; on: string; off: string }
  hero: {
    name: string
    /** Transliteration, decorative only: the name itself is never translated. */
    name_note?: string
    title: string
    cta_projects: string
    cta_contact: string
    cta_cv: string
    location: string
    languages: string
    proof: string
    clients_label: string
    hole: string
    dust: string
    portrait_alt: string
  }
  about: {
    title: string
    subtitle: string
    outcomes: {
      throughput: string
      response: string
      years: string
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
    filter_all: string
    filter_label: string
    filter_empty: string
    preview: { demo: string; price: string; ticket: string; reply: string }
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
    planned: string
    private_note: string
    case_study: string
    read_case: string
    view_release: string
    next: string
    origin: string
    previous: string
    user: { professional: string; personal: string }
  }
  stack: {
    title: string
    subtitle: string
    groups: {
      frontend: string
      backend: string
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
    copy: string
    copied: string
    title: string
    subtitle: string
    description: string
    email_label: string
    linkedin_label: string
    whatsapp_label: string
    github_label: string
    cta: string
    cta_cv: string
    topics_title: string
    topics: string[]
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
    man: { name: string; see_also: string }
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
    all: string
    less: string
    dark: string
    light: string
    close: string
  }
  language: {
    toggle: string
    title: string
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
    deploy: {
      online: string
      commit: string
      pages: string
      languages: string
      checks: string
      checks_value: string
    }
    theme: { available: string; unknown: string }
    help: {
      filter: string
      theme: string
      deploy: string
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
      startx: string
    }
  }
  not_found: {
    title: string
    error: string
    home: string
  }
  lab: {
    title: string
    subtitle: string
    intro: string
    experiments: Record<
      ExperimentId,
      {
        title: string
        text: string
        /** What is not real physics, or not part of the race. */
        limits: string
        hint: string
        unit: string
        action: string
      }
    >
    spotlight: string
    open: string
    worlds: string
    dive: string
    run: string
    pause: string
    resume: string
    failed: string
    /** Says what does not run and what does. */
    without_rust: string
    /** How fair the race is: the same for every experiment. */
    method: string
    fullscreen: string
    leave_fullscreen: string
    split: string
    restart: string
    auto: string
    hud: {
      size: string
      step: string
      time: string
      thread: string
      worker: string
      main_thread: string
    }
  }
  tools: {
    title: string
    subtitle: string
  } & Record<ToolId, ToolText>
  seo: {
    tools: { title: string; description: string }
    lab: PageSeo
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
    lab: "lab",
    tools: "ferramentas",
    clients: "clientes",
    contact: "contato",
    cv: "currículo",
  },
  menu: {
    journey: "trajetória",
    submenu: "Submenu de {name}",
    open: "Abrir a ferramenta",
    allTools: "todas as ferramentas",
    samples: { limpaLog: "[SENHA_1]", rastro: "seu e-mail" },
    hints: {
      experience: "cargos, empresas e datas",
      stack: "o que uso, com evidência",
      clients: "onde o trabalho rodou",
      cv: "currículo em uma página, em PDF",
      limpaLog: "Tire segredos de um log antes de colar numa IA",
      rastro: "Veja quem recebe o e-mail que você digita num site",
    },
  },
  palette: {
    label: "Paleta de comandos",
    placeholder: "buscar ou executar...",
    empty: "Nada encontrado.",
    pages: "páginas",
    actions: "ações",
    projects: "projetos",
    themes: "temas",
    languages: "idiomas",
    copy_email: "copiar e-mail",
    download_cv: "baixar currículo (PDF)",
    open: "comandos",
  },
  status: { motion: "movimento", on: "ligado", off: "desligado" },
  hero: {
    name: "Lucas Pedro da Hora",
    title: "Desenvolvedor Full Stack Sênior",
    cta_projects: "Ver projetos",
    cta_contact: "Entrar em contato",
    cta_cv: "Ver currículo",
    location: "São Paulo, SP",
    languages: "PT Nativo · EN Intermediário (leitura e escrita)",
    proof:
      "Responde pela plataforma Workflow, da arquitetura à sustentação. A vazão de entrega subiu cerca de 5x.",
    clients_label: "Sistemas que ajudei a entregar",
    hole: "Cair neste buraco negro",
    dust: "Aqui a poeira é puxada de mais longe do que na gravidade real.",
    portrait_alt: "Retrato de Lucas Pedro da Hora",
  },
  about: {
    title: "Sobre mim",
    subtitle: "$ cat about.md",
    outcomes: {
      throughput: "mais vazão de entrega na plataforma Workflow",
      response: "menos tempo de resposta após refatorar um pacote core",
      years: "anos de experiência profissional",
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
    filter_all: "tudo",
    filter_label: "Filtrar por tecnologia",
    filter_empty: "Nenhum processo com essa tecnologia.",
    preview: {
      demo: "demonstração",
      price: "O preço caiu: hora do alerta",
      ticket: "Chamado: não consigo acessar o sistema desde hoje cedo.",
      reply:
        "Sugestão da IA local: peça o horário do erro e confira o status do login.",
    },
    title: "Projetos",
    subtitle: "$ ls -la ~/projects",
    view_all: "Ver todos os projetos",
    view_github: "Ver no GitHub",
    view_demo: "Ver demo",
    status: {
      active: "em produção",
      delivered: "entregue",
      released: "publicado",
      wip: "em evolução",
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
    planned: "planejado",
    private_note:
      "Visão simplificada. É um sistema interno, então código e telas não são públicos.",
    case_study: "estudo de caso",
    read_case: "Ver o caso",
    view_release: "Baixar",
    next: "Próximo projeto",
    origin: "Origem",
    previous: "Projeto anterior",
    user: { professional: "trabalho", personal: "pessoal" },
  },
  stack: {
    title: "Stack",
    subtitle: "$ cat package.json | jq .dependencies",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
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
    copy: "copiar",
    copied: "copiado",
    title: "Contato",
    subtitle: "$ send --message",
    description: "Fale comigo por e-mail, WhatsApp, LinkedIn ou GitHub.",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    whatsapp_label: "WhatsApp comercial",
    github_label: "GitHub",
    cta: "Enviar email",
    cta_cv: "Ver currículo",
    topics_title: "Assuntos que me interessam",
    topics: ["Arquitetura de software", "Integração de IA", "Open source"],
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
    man: { name: "Nome", see_also: "Ver também" },
    title: "Currículo",
    subtitle: "$ man lucas",
    print: "Imprimir / Salvar PDF",
    download: "Baixar PDF",
    download_loading: "Gerando PDF...",
    summary: {
      title: "Resumo Profissional",
      text: "Desenvolvedor Full Stack Sênior com {years} de experiência na criação de sistemas web de alta performance. Especialista em React, TypeScript, Node.js, NestJS e PostgreSQL, com sólida experiência em arquitetura de microsserviços, DDD, Clean Architecture e integração de IA. Atuei como Tech Lead, orientando times e definindo padrões de governança técnica.",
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
    built_with: "Projetado e feito por Lucas Pedro da Hora com",
    and: "e",
    source: "Código fonte no GitHub",
  },
  theme: {
    label: "Tema",
    toggle: "Trocar tema",
    all: "Ver todos",
    less: "Ver menos",
    dark: "Escuros",
    light: "Claros",
    close: "Fechar",
  },
  language: {
    toggle: "EN",
    title: "Idioma",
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
    deploy: {
      online: "no ar",
      commit: "commit",
      pages: "páginas",
      languages: "idiomas",
      checks: "checagens",
      checks_value: "testes · contraste · orçamento",
    },
    theme: { available: "temas", unknown: "tema desconhecido" },
    help: {
      filter: "filtra por tecnologia",
      theme: "lista ou troca o tema",
      deploy: "status do site no ar",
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
      startx: "veja o sistema por dentro",
    },
  },
  not_found: {
    title: "Página não encontrada",
    error: "Arquivo ou diretório inexistente",
    home: "← voltar ao início",
  },
  lab: {
    title: "Lab",
    subtitle: "$ ls ~/lab",
    intro:
      "Experimentos com data, abertos para mexer. Nada aqui é baixado antes de você mandar rodar.",
    experiments: {
      galaxies: {
        title: "Colisão de galáxias",
        text: "Cada estrela é puxada por 60 grandes massas, mais os buracos negros que você lançar: com 262 mil estrelas, são quase 16 milhões de atrações por quadro. É uma colisão só, cortada ao meio: de um lado a física em TypeScript, do outro em Rust (WebAssembly com SIMD), largando no mesmo instante. Arraste a linha e veja quem fica para trás.",
        limits:
          "O que é simplificado: as estrelas não se atraem entre si, cada galáxia pesa como poucas dezenas de pontos, e a fusão dos dois centros segue uma fórmula de atrito.",
        hint: "Toque ou arraste no espaço para lançar um buraco negro nos dois universos.",
        unit: "estrelas",
        action: "lançar um buraco negro",
      },
      planet: {
        title: "Nasce um planeta",
        text: "Um mundo de pedra recebe chuva. A cada quadro a água corre de célula em célula, arranca o solo e o deposita mais adiante, até surgirem rios, lagos e deltas. Depois vêm o verde e as luzes das cidades. A erosão roda em TypeScript de um lado e em Rust do outro: repare qual mundo ganha vida primeiro. O relevo é exagerado para dar para ver.",
        limits:
          "O que é simplificado: só a água e o solo são calculados. O verde, as cidades, as nuvens e o fogo do impacto são desenho.",
        hint: "Arraste para girar o planeta. Toque para lançar um meteoro nos dois mundos; segure antes de soltar para um maior.",
        unit: "células",
        action: "lançar um meteoro",
      },
      "black-hole": {
        title: "Buraco negro de perto",
        text: "Cada raio de luz é seguido do olho até onde ele termina, curvado pela gravidade: por isso o disco de gás aparece por cima e por baixo da sombra ao mesmo tempo. No mergulho, é a mesma conta que fecha o céu inteiro num círculo acima de você. A cada quadro todos os raios são traçados de novo, em TypeScript de um lado e em Rust do outro. Este não gira, ao contrário dos reais, e a luz dos jatos segue em linha reta.",
        limits:
          "O que é simplificado: a estrela que você joga são 5 mil pedaços sob uma gravidade aproximada, calculados em TypeScript nos dois lados. O que se compara são só os raios de luz. A poeira do mergulho é desenho.",
        hint: "Arraste para girar a visão. Toque para jogar uma estrela, segure para uma maior, ou mergulhe você mesmo.",
        unit: "raios",
        action: "jogar uma estrela",
      },
    },
    spotlight:
      "Até 524 mil estrelas em duas galáxias que se rasgam e se fundem. A mesma física roda em TypeScript e em Rust, cada uma em metade da tela, e dá para lançar buracos negros nas duas.",
    open: "Ver a colisão",
    worlds: "Mundos do lab",
    dive: "mergulhar",
    run: "rodar",
    pause: "pausar",
    resume: "continuar",
    failed: "A simulação não pôde iniciar neste navegador.",
    without_rust:
      "O lado em Rust não iniciou neste navegador. O TypeScript está rodando sozinho.",
    method:
      "Sobre a comparação: Rust faz as contas em precisão simples (f32), quatro por instrução; TypeScript faz as mesmas em precisão dupla (f64), como toda conta em JavaScript, e guarda o resultado em f32. No modo auto, o tamanho é o que cabe em um quadro para o Rust, então o TypeScript fica para trás de propósito. Os dois aquecem o mesmo número de passos antes de largar.",
    fullscreen: "tela cheia",
    leave_fullscreen: "sair da tela cheia",
    split: "Linha entre TypeScript e Rust",
    restart: "reiniciar",
    auto: "auto",
    hud: {
      size: "tamanho do .wasm",
      step: "um passo",
      time: "tempo",
      thread: "onde roda",
      worker: "worker",
      main_thread: "thread principal",
    },
  },
  tools: {
    title: "Ferramentas",
    subtitle: "$ ls ~/ferramentas",
    limpaLog: {
      tagline: "Cole o log. Os segredos ficam aqui.",
      text: "Tokens, senhas, CPF, CNPJ e e-mails saem do texto antes de ele ir para uma IA ou um chamado. Tudo roda no seu aparelho.",
      points: [
        "Nada é enviado nem salvo",
        "Sem cadastro, anúncio ou analytics",
        "Cinco idiomas",
      ],
      open: "Abrir o limpa-log",
    },
    rastro: {
      tagline: "Digite num site. Veja quem recebeu.",
      text: "Grave uma visita com um e-mail inventado e solte o arquivo. O rastro mostra quais empresas receberam, até quando ele vai em código.",
      points: [
        "A gravação não sai do navegador",
        "Sem cadastro, anúncio ou analytics",
        "Grava no Chrome do computador",
      ],
      open: "Abrir o rastro",
    },
  },
  seo: {
    tools: {
      title: "Ferramentas",
      description:
        "Ferramentas gratuitas de Lucas Pedro da Hora que rodam no navegador. O limpa-log tira segredos e dados pessoais de um log antes de você colar numa IA. O rastro mostra quem recebe o e-mail que você digita num site.",
    },
    lab: {
      title: "Lab",
      description:
        "Experimentos de Lucas Pedro da Hora: galáxias em colisão, um planeta esculpido pela chuva e um buraco negro, com a mesma física em TypeScript e em Rust.",
    },
    home: {
      description:
        "{role} em São Paulo com {years} de experiência em React, TypeScript, Node.js, NestJS e PostgreSQL. Clean Architecture, DDD e automação com IA.",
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
        "A stack com que Lucas Pedro da Hora trabalha: React, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Google Pub/Sub e integrações com IA.",
    },
    clients: {
      title: "Clientes",
      description:
        "Sistemas que Lucas Pedro da Hora ajudou a entregar para Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, Nubank e C6 Bank.",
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
