import type { Translations } from "./pt"

export const en: Translations = {
  nav: {
    home: "home",
    projects: "projects",
    experience: "experience",
    stack: "stack",
    clients: "clients",
    contact: "contact",
    cv: "resume",
  },
  status: { motion: "motion", on: "on", off: "off" },
  hero: {
    name: "Lucas Pedro da Hora",
    title: "Senior Full Stack Developer",
    cta_projects: "View projects",
    cta_contact: "Get in touch",
    cta_cv: "View resume",
    location: "São Paulo, SP",
    languages: "PT Native · EN Intermediate (reading and writing)",
    proof:
      "Owns the Workflow platform from architecture to operation. Delivery throughput went up about 5x.",
    clients_label: "Systems I helped deliver",
    portrait_alt: "Portrait of Lucas Pedro da Hora",
  },
  about: {
    title: "About me",
    subtitle: "$ cat about.md",
    outcomes: {
      throughput: "delivery throughput on the Workflow platform",
      response: "less response time after a core package refactor",
      years: "years of professional experience",
    },
    formation: "Graduated in Systems Analysis and Development from FAM.",
    beyond: {
      title: "Beyond code",
      running: "Running — 5km and 10km",
      coffee: "Specialty coffee",
      gaming: "Indie games",
    },
  },
  experience: {
    title: "Experience",
    subtitle: "$ git log --oneline --career",
    present: "present",
    level: {
      intern: "Intern",
      junior: "Junior",
      mid: "Mid-Level",
      senior: "Senior",
    },
    stack_label: "Stack:",
    timeline_chart: "$ git log --graph --career",
    view_all: "View full timeline",
  },
  projects: {
    filter_all: "all",
    filter_label: "Filter by technology",
    filter_empty: "No process uses that technology.",
    preview: {
      demo: "demonstration",
      price: "The price dropped: time to alert",
      ticket: "Ticket: I can’t access the system since this morning.",
      reply:
        "Local AI suggestion: ask when the error started and check the sign-in status.",
    },
    title: "Projects",
    subtitle: "$ ls -la ~/projects",
    view_all: "View all projects",
    view_github: "View on GitHub",
    view_demo: "View demo",
    status: {
      active: "in production",
      delivered: "delivered",
      released: "released",
      wip: "evolving",
    },
    featured_title: "Featured Projects",
    language_chart: "$ du -h --by-language",
    context: {
      professional: "Internal project",
      personal: "Personal project",
    },
    problem: "Problem",
    built: "What was built",
    result: "Result",
    architecture: "Architecture",
    private_note:
      "Simplified view. This is an internal system, so its code and screens are not public.",
    case_study: "case study",
    read_case: "Read the case",
    view_release: "Download",
    next: "Next project",
    origin: "Origin",
    previous: "Previous project",
    group: {
      professional: "At work",
      personal: "Personal projects",
    },
  },
  stack: {
    title: "Stack",
    subtitle: "$ cat package.json | jq .dependencies",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
      cloud: "Cloud & Infra",
      ai: "Artificial Intelligence",
      architecture: "Architecture",
      tools: "Tools",
    },
  },
  clients: {
    title: "Clients",
    subtitle: "$ ls -la ~/clients",
    note: "Companies whose systems I helped deliver. Only the name and the type of system are listed: internal details stay with each company.",
  },
  contact: {
    copy: "copy",
    copied: "copied",
    title: "Contact",
    subtitle: "$ send --message",
    description: "You can reach me by email, LinkedIn or GitHub.",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Send email",
    cta_cv: "View resume",
    topics_title: "Topics I care about",
    topics: ["Software architecture", "AI integration", "Open source"],
    form: {
      name_label: "Name",
      name_placeholder: "Your name",
      email_label: "Email",
      email_placeholder: "your@email.com",
      message_label: "Message",
      message_placeholder: "Hi Lucas, I'd like to talk about...",
      submit: "Send message",
      submitting: "Sending...",
      success_title: "Message sent!",
      success_message: "Thanks for reaching out. I'll get back to you soon.",
      error_title: "Failed to send",
      error_message:
        "Something went wrong. Try again or use the email directly.",
      rate_limited_message:
        "Too many attempts. Please wait a moment before sending again.",
      retry: "Try again",
    },
  },
  cv: {
    title: "Resume",
    subtitle: "$ cat resume.md",
    print: "Print / Save as PDF",
    download: "Download PDF",
    download_loading: "Generating PDF...",
    summary: {
      title: "Professional Summary",
      text: "Senior Full Stack Developer with {years} of experience building high-performance web systems. Specialist in React, TypeScript, Node.js, NestJS, and PostgreSQL, with solid expertise in microservices architecture, DDD, Clean Architecture, and AI integration. Worked as Tech Lead, guiding teams and defining technical governance standards.",
    },
    education: {
      title: "Education",
      degree: "Associate Degree in Systems Analysis and Development",
      institution: "FAM — Centro Universitário das Américas",
      period: "2021 — 2023",
    },
    skills: {
      title: "Technical Skills",
    },
    languages: {
      title: "Languages",
      portuguese: "Portuguese — Native",
      english:
        "English — Intermediate reading and writing, conversation in development",
    },
    experience: {
      title: "Professional Experience",
    },
  },
  footer: {
    recording: "This site records visits with Microsoft Clarity to improve it.",
    privacy: "Privacy",
    built_with: "Built with",
    and: "and",
    source: "Source code on GitHub",
  },
  theme: {
    label: "Theme",
    toggle: "Switch theme",
  },
  language: {
    toggle: "PT",
  },
  terminal: {
    hint: "type 'help' to see available commands",
    output_label: "Terminal output",
    input_label: "Terminal command",
    placeholder: "type a command...",
    navigating: "navigating to",
    home: "home",
    not_found: "command not found",
    not_found_hint: "type 'help' for available commands",
    of_experience: "of experience",
    location: "São Paulo, Brazil (UTC-3)",
    deploy: {
      online: "online",
      commit: "commit",
      pages: "pages",
      languages: "languages",
      checks: "checks",
      checks_value: "tests · contrast · budget",
    },
    theme: { available: "themes", unknown: "unknown theme" },
    help: {
      filter: "filter by technology",
      theme: "list or switch themes",
      deploy: "status of the running site",
      help: "show this message",
      whoami: "about this person",
      skills: "technical stack",
      contact: "contact information",
      go_to: "go to",
      ls: "list pages",
      clear: "clear terminal",
      secrets: "...and a few secrets",
    },
    eggs: {
      denied: "Permission denied.",
      reported: "This incident will be reported.",
      connecting: "[CONNECTING] target: mainframe...",
      firewall: "Bypassing firewall...",
      encryption: "Cracking encryption... done",
      granted: "[ACCESS GRANTED]",
      kidding: "Just kidding. Clean code > hacking.",
      fuel: "Fuel loaded. Ready to code.",
      matrix: "enter the matrix",
      hack: "i'm in",
      coffee: "fuel up",
      fortune: "words of wisdom",
      sudo: "try rm -rf /",
    },
  },
  not_found: {
    title: "Page not found",
    error: "No such file or directory",
    home: "← back to home",
  },
  seo: {
    home: {
      description:
        "{role} in São Paulo with {years} of experience in React, TypeScript, Node.js, NestJS and PostgreSQL. Clean Architecture, DDD and AI automation.",
    },
    projects: {
      title: "Projects",
      description:
        "Projects by Lucas Pedro da Hora: the problem, what was built, the stack and the result, from the Workflow platform to open source tools in React, Rust and Tauri.",
    },
    experience: {
      title: "Experience",
      description:
        "Career path of Lucas Pedro da Hora, Senior Full Stack Developer: from intern to senior at Class Solutions and HUB Brasil, with React, NestJS, PostgreSQL and DDD.",
    },
    stack: {
      title: "Stack",
      description:
        "The stack Lucas Pedro da Hora works with: React, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, RabbitMQ and AI integrations.",
    },
    clients: {
      title: "Clients",
      description:
        "Systems Lucas Pedro da Hora helped deliver for Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, Nubank and C6 Bank.",
    },
    contact: {
      title: "Contact",
      description:
        "Get in touch with Lucas Pedro da Hora about software architecture, React and Node.js platforms, AI automation and open source.",
    },
    cv: {
      title: "Resume / CV",
      description:
        "Resume of Lucas Pedro da Hora, Senior Full Stack Developer: professional experience, education and technical skills. Available as a PDF.",
    },
    privacy: {
      title: "Privacy",
      description:
        "What lucaspedro.dev records about a visit and why: Microsoft Clarity, Vercel analytics, the contact form and what stays in your browser.",
    },
    project: "{tagline} Built with {stack} by Lucas Pedro da Hora, {role}.",
    breadcrumb_home: "Home",
  },
  common: {
    skip: "Skip to content",
    loading: "Loading...",
    error: "Error loading",
    stars: "stars",
    forks: "forks",
    see_more: "See more",
  },
}
