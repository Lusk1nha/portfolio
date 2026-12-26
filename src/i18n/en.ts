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
  hero: {
    badge: "passionate about architecture & code",
    greeting: "Hey, I am",
    name: "Lucas Pedro da Hora",
    title: "Senior Full Stack Developer",
    subtitle: "React · Next.js · TypeScript · Node.js · NestJS · PostgreSQL",
    description:
      "I design and ship web platforms end to end, with {years} of experience, Clean Architecture and DDD at the core, and AI automation where it earns its place.",
    cta_projects: "View projects",
    cta_contact: "Get in touch",
    cta_cv: "View resume",
    location: "São Paulo, SP",
    languages: "PT Native · EN Intermediate (reading and writing)",
  },
  about: {
    title: "About me",
    subtitle: "$ cat about.md",
    outcomes: {
      throughput: "delivery throughput on the Workflow platform",
      response: "less response time after a core package refactor",
      years: "years of professional experience",
    },
    pillars: {
      quality: {
        title: "Quality Code",
        description:
          "Clean Code and Clean Architecture enthusiast. I apply SOLID and Design Patterns for scalable, testable, and maintainable software.",
      },
      performance: {
        title: "Performance & Impact",
        description:
          "I look for results that can be measured: about 5x more delivery throughput on the Workflow platform, and about 70% less response time after refactoring a core package.",
      },
      leadership: {
        title: "Technical Leadership",
        description:
          "As a Tech Lead, I developed skills to guide teams and define governance standards, connecting technology to business needs.",
      },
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
    title: "Projects",
    subtitle: "$ ls -la ~/projects",
    view_all: "View all projects",
    view_github: "View on GitHub",
    view_demo: "View demo",
    status: {
      active: "active",
      delivered: "delivered",
      released: "released",
      wip: "in progress",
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
    proficiency: "$ top --sort=level",
    radar: "$ radar --scan-groups",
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
    title: "Contact",
    subtitle: "$ send --message",
    description:
      "I'm always open to discussing new technologies, software architecture, and AI-based solutions. Let's talk?",
    email_label: "Email",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "Send email",
    cta_cv: "View resume",
    open_to: "Interested in",
    opportunities: ["Software architecture", "AI integration", "Open source"],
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
      text: "Senior Full Stack Developer with {years} of experience building high-performance web systems. Specialist in React, Next.js, TypeScript, Node.js, NestJS, and PostgreSQL, with solid expertise in microservices architecture, DDD, Clean Architecture, and AI integration. Worked as Tech Lead, guiding teams and defining technical governance standards.",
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
    shuffle: "Shuffle themes",
    shuffle_stop: "Stop shuffling",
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
    help: {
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
        "{role} in São Paulo with {years} of experience in React, Next.js, TypeScript, Node.js, NestJS and PostgreSQL. Clean Architecture, DDD and AI automation.",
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
        "The stack Lucas Pedro da Hora works with: React, Next.js, TypeScript, Node.js, NestJS, PostgreSQL, FastAPI, Rust, Docker, GCP, RabbitMQ and AI integrations.",
    },
    clients: {
      title: "Clients",
      description:
        "Systems Lucas Pedro da Hora helped deliver for Vedacit, NSK, Maxion Wheels, Ajinomoto, Siemens Healthineers, HUB Brasil, Nubank and C6 Bank.",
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
