import type { Translations } from "./pt"

export const fr: Translations = {
  nav: {
    home: "accueil",
    projects: "projets",
    experience: "expérience",
    stack: "stack",
    clients: "clients",
    contact: "contact",
    cv: "cv",
  },
  hero: {
    badge: "passionné par l'architecture & le code",
    greeting: "Bonjour, je suis",
    name: "Lucas Pedro da Hora",
    title: "Développeur Full Stack Senior",
    subtitle: "React · Next.js · TypeScript · Node.js · NestJS · PostgreSQL",
    description:
      "Je conçois et livre des plateformes web de bout en bout, avec {years} d'expérience, Clean Architecture et DDD comme socle, et l'automatisation par IA là où elle apporte de la valeur.",
    cta_projects: "Voir les projets",
    cta_contact: "Me contacter",
    cta_cv: "Voir le CV",
    location: "São Paulo, SP",
    languages: "PT Maternel · EN Intermédiaire (lu et écrit)",
  },
  about: {
    title: "À propos de moi",
    subtitle: "$ cat a_propos.md",
    outcomes: {
      throughput: "de débit de livraison en plus sur la plateforme Workflow",
      response:
        "de temps de réponse en moins après la refonte d'un package central",
      years: "ans d'expérience professionnelle",
    },
    pillars: {
      quality: {
        title: "Code de Qualité",
        description:
          "Adepte du Clean Code et de la Clean Architecture. J'applique les principes SOLID et les Design Patterns pour concevoir des logiciels évolutifs, testables et maintenables.",
      },
      performance: {
        title: "Performance & Impact",
        description:
          "Je cherche des résultats mesurables : environ 5x plus de débit de livraison sur la plateforme Workflow et environ 70 % de temps de réponse en moins après la refonte d'un package central.",
      },
      leadership: {
        title: "Leadership Technique",
        description:
          "En tant que Tech Lead, j'ai développé des compétences pour guider les équipes et définir des normes de gouvernance, en reliant la technologie aux besoins métier.",
      },
    },
    formation: "Diplômé en Analyse et Développement de Systèmes de la FAM.",
    beyond: {
      title: "Au-delà du code",
      running: "Course à pied — 5 km et 10 km",
      coffee: "Café de spécialité",
      gaming: "Jeux indépendants",
    },
  },
  experience: {
    title: "Expérience",
    subtitle: "$ git log --oneline --carriere",
    present: "présent",
    level: {
      intern: "Stagiaire",
      junior: "Junior",
      mid: "Confirmé",
      senior: "Senior",
    },
    stack_label: "Stack :",
    timeline_chart: "$ git log --graph --carriere",
    view_all: "Voir le parcours complet",
  },
  projects: {
    title: "Projets",
    subtitle: "$ ls -la ~/projets",
    view_all: "Voir tous les projets",
    view_github: "Voir sur GitHub",
    view_demo: "Voir la démo",
    status: {
      active: "actif",
      delivered: "livré",
      released: "publié",
      wip: "en cours",
    },
    featured_title: "Projets Phares",
    language_chart: "$ du -h --by-language",
    context: {
      professional: "Projet interne",
      personal: "Projet personnel",
    },
    problem: "Problème",
    built: "Ce qui a été construit",
    result: "Résultat",
    architecture: "Architecture",
    private_note:
      "Vue simplifiée. C'est un système interne : son code et ses écrans ne sont pas publics.",
    case_study: "étude de cas",
    read_case: "Voir le cas",
    view_release: "Télécharger",
    next: "Projet suivant",
    origin: "Origine",
    previous: "Projet précédent",
    group: {
      professional: "Au travail",
      personal: "Projets personnels",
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
      ai: "Intelligence Artificielle",
      architecture: "Architecture",
      tools: "Outils",
    },
  },
  clients: {
    title: "Clients",
    subtitle: "$ ls -la ~/clients",
    note: "Entreprises dont j'ai aidé à livrer les systèmes. Seuls le nom et le type de système sont indiqués : les détails internes restent dans chaque entreprise.",
  },
  contact: {
    title: "Contact",
    subtitle: "$ send --message",
    description:
      "Je suis toujours ouvert pour discuter de nouvelles technologies, d'architecture logicielle et de solutions basées sur l'IA. On en parle ?",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Envoyer un email",
    cta_cv: "Voir le CV",
    open_to: "Intéressé par",
    opportunities: [
      "Architecture logicielle",
      "Intégration de l'IA",
      "Open source",
    ],
    form: {
      name_label: "Nom",
      name_placeholder: "Votre nom",
      email_label: "Email",
      email_placeholder: "votre@email.com",
      message_label: "Message",
      message_placeholder: "Bonjour Lucas, je souhaiterais parler de...",
      submit: "Envoyer le message",
      submitting: "Envoi en cours...",
      success_title: "Message envoyé !",
      success_message: "Merci de m'avoir contacté. Je vous répondrai bientôt.",
      error_title: "Échec de l'envoi",
      error_message:
        "Une erreur est survenue. Réessayez ou utilisez l'email directement.",
      rate_limited_message:
        "Trop de tentatives. Veuillez patienter avant d'envoyer à nouveau.",
      retry: "Réessayer",
    },
  },
  cv: {
    title: "CV",
    subtitle: "$ cat cv.md",
    print: "Imprimer / Enregistrer en PDF",
    download: "Télécharger le PDF",
    download_loading: "Génération du PDF...",
    summary: {
      title: "Résumé Professionnel",
      text: "Développeur Full Stack Senior avec {years} d'expérience dans la création de systèmes web haute performance. Spécialiste en React, Next.js, TypeScript, Node.js, NestJS et PostgreSQL, avec une solide expertise en architecture de microservices, DDD, Clean Architecture et intégration de l'IA. A travaillé en tant que Tech Lead, guidant les équipes et définissant les normes de gouvernance technique.",
    },
    education: {
      title: "Formation",
      degree: "Diplôme en Analyse et Développement de Systèmes",
      institution: "FAM — Centro Universitário das Américas",
      period: "2021 — 2023",
    },
    skills: {
      title: "Compétences Techniques",
    },
    languages: {
      title: "Langues",
      portuguese: "Portugais — Maternel",
      english:
        "Anglais — Lecture et écriture intermédiaires, conversation en cours d'apprentissage",
    },
    experience: {
      title: "Expérience Professionnelle",
    },
  },
  footer: {
    recording:
      "Ce site enregistre les visites avec Microsoft Clarity pour s'améliorer.",
    privacy: "Confidentialité",
    built_with: "Développé avec",
    and: "et",
    source: "Code source sur GitHub",
  },
  theme: {
    label: "Thème",
    toggle: "Changer de thème",
    shuffle: "Alterner les thèmes",
    shuffle_stop: "Arrêter l'alternance",
  },
  language: {
    toggle: "PT",
  },
  terminal: {
    hint: "tapez 'help' pour voir les commandes",
    output_label: "Sortie du terminal",
    input_label: "Commande du terminal",
    placeholder: "tapez une commande...",
    navigating: "direction",
    home: "accueil",
    not_found: "commande introuvable",
    not_found_hint: "tapez 'help' pour voir les commandes",
    of_experience: "d'expérience",
    location: "São Paulo, Brésil (UTC-3)",
    help: {
      help: "affiche ce message",
      whoami: "à propos de moi",
      skills: "stack technique",
      contact: "coordonnées",
      go_to: "aller à",
      ls: "liste les pages",
      clear: "efface le terminal",
      secrets: "...et quelques secrets",
    },
    eggs: {
      denied: "Permission refusée.",
      reported: "Cet incident sera signalé.",
      connecting: "[CONNEXION] cible : mainframe...",
      firewall: "Contournement du pare-feu...",
      encryption: "Déchiffrement... terminé",
      granted: "[ACCÈS AUTORISÉ]",
      kidding: "Je plaisante. Code propre > piratage.",
      fuel: "Plein d'énergie. Prêt à coder.",
      matrix: "entrez dans la matrice",
      hack: "je suis dedans",
      coffee: "faire le plein",
      fortune: "paroles de sagesse",
      sudo: "essayez rm -rf /",
    },
  },
  not_found: {
    title: "Page introuvable",
    error: "Aucun fichier ou dossier de ce nom",
    home: "← retour à l'accueil",
  },
  seo: {
    home: {
      description:
        "{role} à São Paulo avec {years} d'expérience en React, Next.js, TypeScript, Node.js, NestJS et PostgreSQL. Clean Architecture, DDD et automatisation par IA.",
    },
    projects: {
      title: "Projets",
      description:
        "Projets de Lucas Pedro da Hora : le problème, ce qui a été construit, la stack et le résultat, de la plateforme Workflow aux outils open source en React, Rust et Tauri.",
    },
    experience: {
      title: "Expérience",
      description:
        "Parcours de Lucas Pedro da Hora, Développeur Full Stack Senior : de stagiaire à senior chez Class Solutions et HUB Brasil, avec React, NestJS, PostgreSQL et DDD.",
    },
    stack: {
      title: "Stack",
      description:
        "La stack de Lucas Pedro da Hora : React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Docker, GCP, RabbitMQ et intégrations d'IA.",
    },
    clients: {
      title: "Clients",
      description:
        "Systèmes que Lucas Pedro da Hora a aidé à livrer pour Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, HUB Brasil, Nubank et C6 Bank.",
    },
    contact: {
      title: "Contact",
      description:
        "Contactez Lucas Pedro da Hora au sujet d'architecture logicielle, de plateformes React et Node.js, d'automatisation par IA et d'open source.",
    },
    cv: {
      title: "CV",
      description:
        "CV de Lucas Pedro da Hora, Développeur Full Stack Senior : expérience professionnelle, formation et compétences techniques. Disponible en PDF.",
    },
    privacy: {
      title: "Confidentialité",
      description:
        "Ce que lucaspedro.dev enregistre lors d'une visite, et pourquoi : Microsoft Clarity, mesures de Vercel, formulaire de contact et ce qui reste dans votre navigateur.",
    },
    project: "{tagline} Réalisé avec {stack} par Lucas Pedro da Hora, {role}.",
    breadcrumb_home: "Accueil",
  },
  common: {
    skip: "Aller au contenu",
    loading: "Chargement...",
    error: "Erreur de chargement",
    stars: "étoiles",
    forks: "forks",
    see_more: "Voir plus",
  },
}
