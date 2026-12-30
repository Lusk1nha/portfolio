import type { Translations } from "./pt"

export const fr: Translations = {
  nav: {
    home: "accueil",
    projects: "projets",
    experience: "expérience",
    stack: "stack",
    lab: "lab",
    tools: "outils",
    clients: "clients",
    contact: "contact",
    cv: "cv",
  },
  menu: {
    journey: "parcours",
    submenu: "Sous-menu {name}",
    open: "Ouvrir l'outil",
    allTools: "tous les outils",
    marker: "[MOT_DE_PASSE_1]",
    hints: {
      experience: "postes, entreprises et dates",
      stack: "ce que j'utilise, preuves à l'appui",
      clients: "là où le travail a tourné",
      cv: "CV d'une page, en PDF",
      limpaLog: "Retirez les secrets d'un log avant de le coller dans une IA",
    },
  },
  palette: {
    label: "Palette de commandes",
    placeholder: "chercher ou lancer...",
    empty: "Aucun résultat.",
    pages: "pages",
    actions: "actions",
    projects: "projets",
    themes: "thèmes",
    languages: "langues",
    copy_email: "copier l’e-mail",
    download_cv: "télécharger le CV (PDF)",
    open: "commandes",
  },
  status: { motion: "animations", on: "activées", off: "désactivées" },
  hero: {
    name: "Lucas Pedro da Hora",
    title: "Développeur Full Stack Senior",
    cta_projects: "Voir les projets",
    cta_contact: "Me contacter",
    cta_cv: "Voir le CV",
    location: "São Paulo, SP",
    languages: "PT Maternel · EN Intermédiaire (lu et écrit)",
    proof:
      "Responsable de la plateforme Workflow, de l’architecture à la maintenance. Le débit de livraison a été multiplié par environ 5.",
    clients_label: "Systèmes que j’ai aidé à livrer",
    hole: "Tomber dans ce trou noir",
    dust: "Ici, la poussière est attirée de plus loin qu'en réalité.",
    portrait_alt: "Portrait de Lucas Pedro da Hora",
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
    filter_all: "tout",
    filter_label: "Filtrer par technologie",
    filter_empty: "Aucun processus n’utilise cette technologie.",
    preview: {
      demo: "démonstration",
      price: "Le prix a baissé : l’alerte part",
      ticket: "Ticket : je n’accède plus au système depuis ce matin.",
      reply:
        "Suggestion de l’IA locale : demander l’heure de l’erreur et vérifier la connexion.",
    },
    title: "Projets",
    subtitle: "$ ls -la ~/projets",
    view_all: "Voir tous les projets",
    view_github: "Voir sur GitHub",
    view_demo: "Voir la démo",
    status: {
      active: "en production",
      delivered: "livré",
      released: "publié",
      wip: "en évolution",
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
    user: { professional: "travail", personal: "perso" },
  },
  stack: {
    title: "Stack",
    subtitle: "$ cat package.json | jq .dependencies",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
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
    copy: "copier",
    copied: "copié",
    title: "Contact",
    subtitle: "$ send --message",
    description: "Vous pouvez me joindre par e-mail, LinkedIn ou GitHub.",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Envoyer un email",
    cta_cv: "Voir le CV",
    topics_title: "Sujets qui m'intéressent",
    topics: ["Architecture logicielle", "Intégration de l'IA", "Open source"],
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
    man: { name: "Nom", see_also: "Voir aussi" },
    title: "CV",
    subtitle: "$ man lucas",
    print: "Imprimer / Enregistrer en PDF",
    download: "Télécharger le PDF",
    download_loading: "Génération du PDF...",
    summary: {
      title: "Résumé Professionnel",
      text: "Développeur Full Stack Senior avec {years} d'expérience dans la création de systèmes web haute performance. Spécialiste en React, TypeScript, Node.js, NestJS et PostgreSQL, avec une solide expertise en architecture de microservices, DDD, Clean Architecture et intégration de l'IA. A travaillé en tant que Tech Lead, guidant les équipes et définissant les normes de gouvernance technique.",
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
    built_with: "Conçu et réalisé par Lucas Pedro da Hora avec",
    and: "et",
    source: "Code source sur GitHub",
  },
  theme: {
    label: "Thème",
    toggle: "Changer de thème",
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
    deploy: {
      online: "en ligne",
      commit: "commit",
      pages: "pages",
      languages: "langues",
      checks: "contrôles",
      checks_value: "tests · contraste · budget",
    },
    theme: { available: "thèmes", unknown: "thème inconnu" },
    help: {
      filter: "filtre par technologie",
      theme: "liste ou change le thème",
      deploy: "état du site en ligne",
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
      startx: "voir le système de l’intérieur",
    },
  },
  not_found: {
    title: "Page introuvable",
    error: "Aucun fichier ou dossier de ce nom",
    home: "← retour à l'accueil",
  },
  lab: {
    title: "Lab",
    subtitle: "$ ls ~/lab",
    intro:
      "Des expériences datées, à manipuler. Rien n'est téléchargé avant que vous ne lanciez l'exécution.",
    experiments: {
      galaxies: {
        title: "Collision de galaxies",
        text: "Chaque étoile est attirée par 60 grandes masses, plus les trous noirs que vous lancez : avec 262 000 étoiles, cela fait presque 16 millions d'attractions par image. C'est une seule collision coupée en deux : d'un côté la physique en TypeScript, de l'autre en Rust (WebAssembly avec SIMD), en partant au même instant. Faites glisser la ligne et voyez lequel prend du retard.",
        limits:
          "Ce qui est simplifié : les étoiles ne s'attirent pas entre elles, chaque galaxie pèse comme quelques dizaines de points, et la fusion des deux centres suit une formule de friction.",
        hint: "Touchez ou glissez dans l'espace pour lancer un trou noir dans les deux univers.",
        unit: "étoiles",
        action: "lancer un trou noir",
      },
      planet: {
        title: "Naissance d'une planète",
        text: "La pluie tombe sur un monde de roche nue. À chaque image, l'eau court de cellule en cellule, arrache le sol et le dépose plus loin, jusqu'à former des rivières, des lacs et des deltas. Viennent ensuite la verdure et les lumières des villes. L'érosion tourne en TypeScript d'un côté et en Rust de l'autre : voyez quel monde prend vie en premier. Le relief est exagéré pour être visible.",
        limits:
          "Ce qui est simplifié : seuls l'eau et le sol sont calculés. La verdure, les villes, les nuages et le feu de l'impact sont dessinés.",
        hint: "Glissez pour tourner la planète. Touchez pour lancer une météorite sur les deux mondes ; maintenez avant de relâcher pour une plus grosse.",
        unit: "cellules",
        action: "lancer une météorite",
      },
      "black-hole": {
        title: "Un trou noir de près",
        text: "Chaque rayon de lumière est suivi de l'œil jusqu'à son terme, courbé par la gravité : c'est pourquoi le disque de gaz apparaît à la fois au-dessus et au-dessous de l'ombre. Pendant la plongée, le même calcul referme tout le ciel en un cercle au-dessus de vous. À chaque image, tous les rayons sont retracés, en TypeScript d'un côté et en Rust de l'autre. Celui-ci ne tourne pas, contrairement aux vrais, et la lumière de ses jets va tout droit.",
        limits:
          "Ce qui est simplifié : l'étoile que vous lancez est faite de 5 000 morceaux sous une gravité approchée, calculés en TypeScript des deux côtés. Seuls les rayons de lumière sont comparés. La poussière de la plongée est dessinée.",
        hint: "Glissez pour tourner la vue. Touchez pour lancer une étoile, maintenez pour une plus grosse, ou plongez vous-même.",
        unit: "rayons",
        action: "lancer une étoile",
      },
    },
    spotlight:
      "Jusqu'à 524 000 étoiles dans deux galaxies qui se déchirent et fusionnent. La même physique tourne en TypeScript et en Rust, chacune sur une moitié de l'écran, et vous pouvez lancer des trous noirs dans les deux.",
    open: "Voir la collision",
    worlds: "Mondes du lab",
    dive: "plonger",
    run: "lancer",
    pause: "pause",
    resume: "reprendre",
    failed: "La simulation n'a pas pu démarrer dans ce navigateur.",
    without_rust:
      "Le côté Rust n'a pas démarré dans ce navigateur. TypeScript tourne seul.",
    method:
      "Sur la comparaison : Rust calcule en simple précision (f32), quatre valeurs à la fois ; TypeScript fait les mêmes calculs en double précision (f64), comme tout JavaScript, et range le résultat en f32. En mode auto, la taille est celle qui tient dans une image pour Rust : TypeScript prend donc du retard, et c'est voulu. Les deux s'échauffent pendant le même nombre de pas avant de partir.",
    fullscreen: "plein écran",
    leave_fullscreen: "quitter le plein écran",
    split: "Ligne entre TypeScript et Rust",
    restart: "recommencer",
    auto: "auto",
    hud: {
      size: "taille du .wasm",
      step: "un pas",
      time: "temps",
      thread: "s'exécute dans",
      worker: "worker",
      main_thread: "fil principal",
    },
  },
  tools: {
    title: "Outils",
    subtitle: "$ ls ~/outils",
    tagline: "Collez le log. Les secrets restent ici.",
    text: "Jetons, mots de passe, CPF, CNPJ et e-mails quittent le texte avant qu’il parte vers une IA ou un ticket. Tout tourne sur votre appareil.",
    points: [
      "Rien n’est envoyé ni enregistré",
      "Sans compte, publicité ni mesure d’audience",
      "Cinq langues",
    ],
    open: "Ouvrir limpa-log",
  },
  seo: {
    tools: {
      title: "Outils",
      description:
        "Outils gratuits de Lucas Pedro da Hora qui tournent dans le navigateur. limpa-log retire les secrets et les données personnelles d’un log avant de le coller dans une IA.",
    },
    lab: {
      title: "Lab",
      description:
        "Expériences de Lucas Pedro da Hora : des galaxies en collision, une planète sculptée par la pluie et un trou noir, avec la même physique en TypeScript et en Rust.",
    },
    home: {
      description:
        "{role} à São Paulo avec {years} d'expérience en React, TypeScript, Node.js, NestJS et PostgreSQL. Clean Architecture, DDD et automatisation par IA.",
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
        "La stack de Lucas Pedro da Hora : React, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, RabbitMQ et intégrations d'IA.",
    },
    clients: {
      title: "Clients",
      description:
        "Systèmes que Lucas Pedro da Hora a aidé à livrer pour Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, Nubank et C6 Bank.",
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
