import { en } from "@/i18n/en"
import type { Locale } from "./types"

export const locale: Locale = {
  language: "en",
  t: en,
  content: {
    projects: {
      "workflow-platform": {
        tagline:
          "An agency's internal operations system, with approvals and AI.",
        problem:
          "Work goes through several areas and needed one system to follow the whole path.",
        built: [
          "NestJS modular backend with DDD and Clean Architecture",
          "AI in a separate FastAPI service, over Google Pub/Sub",
          "Configurable approvals and role-based access",
          "React and TypeScript front end, types shared with the back end",
        ],
        result: "Delivery throughput on the platform went up by about 5x.",
        outcome: "delivery throughput",
        layers: [
          [
            "Screens",
            "Where each area of the agency follows and updates its work.",
          ],
          [
            "Business rules",
            "The brain: it approves, calculates and decides who sees what.",
          ],
          [
            "Artificial intelligence",
            "Reads documents in the background, without freezing anyone's screen.",
          ],
          ["Where it all lives", "Data and files, kept safe."],
        ],
      },
      "hub-crm": {
        tagline: "An internal CRM with a WhatsApp bot and human support.",
        problem: "Bringing customer conversations into a system of our own.",
        built: [
          "Bot flows as JSON, validated by Zod and drawn as a flowchart",
          "A bot engine where each block is its own tool",
          "Asynchronous sending that does not lose messages",
          "Handoff from the bot to human agents",
        ],
        result: "The bot and human support are built.",
        layers: [
          ["Screens", "Where the team designs the bot and talks to customers."],
          [
            "Bot and support",
            "The bot answers on its own and hands over to a person when needed.",
          ],
          [
            "Record",
            "Every message is written down before it leaves, so none gets lost.",
          ],
          [
            "Delivery",
            "Takes the message to WhatsApp and brings the reply back.",
          ],
        ],
      },
      baixou: {
        tagline:
          "A price tracker that lives in the system tray and tells you when a product gets cheaper.",
        problem:
          "Watching prices across stores is manual work, and services that do it usually want an account and keep your data on their servers.",
        built: [
          "A Tauri 2 and Rust desktop app with a React interface, no server and no account: everything lives in one SQLite file on the machine",
          "Gentle store reads: one request at a time, a gap with jitter and a circuit breaker when a store pushes back",
          "Alerts that only fire from a fresh, sane read, through desktop notifications and optionally Telegram",
          "Same-product search in other stores and route watching on Google Flights",
        ],
        result:
          "Released as open source (MIT), with Linux installers as AppImage, .deb and .rpm.",
        layers: [
          ["Screens", "Where you paste a product link and see its price."],
          ["App", "Sits quietly in the system tray, next to the clock."],
          [
            "Engine",
            "Decides when to check a price without bothering the store.",
          ],
          [
            "Stores and alerts",
            "Reads the stores and tells you when a price drops.",
          ],
          ["Your computer", "The whole history lives in a file that is yours."],
        ],
        shots: [
          "Baixou's watchlist with eight demo products, their current price, 7-day change and goal status (interface in Portuguese)",
          "Baixou's alerts screen with demo data (interface in Portuguese)",
        ],
      },
      "nexus-helpdesk": {
        tagline: "Multi-tenant helpdesk with AI that runs locally.",
        problem:
          "AI support tools usually send customer data to cloud APIs. The challenge was serving several companies from one database, isolated from each other, without that data leaving the infrastructure.",
        built: [
          "Rust backend on Axum and SQLx, split into domain contexts with a shared Unit of Work",
          "Asynchronous AI worker: opening a ticket never blocks the API, and an AI failure rolls the transaction back",
          "Local RAG with Ollama and Qdrant over the knowledge base",
          "A Turborepo, pnpm and Cargo monorepo with its own design system and theming",
        ],
        result:
          "The gateway, live updates and the web app are in place; the project is still in development.",
        layers: [
          ["Screens", "Where a company signs up, answers and manages."],
          ["Front door", "Takes requests and keeps screens up to date live."],
          [
            "Tickets",
            "Looks after companies, people, tickets and the knowledge base.",
          ],
          ["Local AI", "Suggests answers without sending data away."],
          ["Database", "Each company's data, kept apart."],
        ],
      },
      conduit: {
        tagline:
          "Local-first developer environment orchestrator with webhook tunneling.",
        problem:
          "Booting a modern stack takes five terminals: API, front end, worker, Docker and a tunnel. Checking logs, restarting a service or replaying a webhook turns into friction.",
        built: [
          "A two-binary architecture: the Tauri desktop app and relay, a Rust daemon meant to receive webhooks",
          "A monorepo on Cargo workspaces, pnpm and Turborepo",
          "Domain types and error handling shared between the binaries",
          "A SQLite schema with migrations and the app shell with React routing",
        ],
        result:
          "The foundation is in place and the design is documented. Process orchestration and the tunnel come next.",
        layers: [
          ["App", "One window to watch your development environment."],
          ["Shared base", "The concepts the app and the service will share."],
          [
            "Webhook service",
            "Will receive calls from the internet and retry failures.",
          ],
          ["Tunnel", "Will link a public server to your computer."],
          ["History", "Will keep every delivery attempt."],
        ],
      },
      "component-libraries": {
        tagline: "React component libraries on a private npm registry.",
        problem:
          "Corporate projects kept needing the same interface pieces, and every copy cost time and consistency.",
        built: [
          "Reusable components in React, TypeScript and Tailwind CSS",
          "Component documentation in Storybook",
          "Publishing to a private npm registry",
        ],
        result:
          "One shared interface base for internal projects. The packages are private.",
        layers: [
          ["Who uses it", "The company's projects."],
          [
            "Distribution",
            "Components reach each project through a private registry.",
          ],
          ["The components", "Ready, documented buttons, forms and screens."],
        ],
      },
      "ai-chatbot-platform": {
        tagline: "Azure OpenAI chatbots inside SharePoint.",
        problem:
          "Answers that already existed in company content still depended on someone going to look for them.",
        built: [
          "Azure OpenAI chatbots integrated with SharePoint",
          "Response automation",
          "Advanced search with MongoDB Atlas Search",
        ],
        result:
          "Answers and search available where people already worked. The system is internal.",
        layers: [
          [
            "Where people chat",
            "A chat inside the portal the company already uses.",
          ],
          ["Service", "Takes the question and builds the answer."],
          ["AI and search", "Finds the information and writes the reply."],
        ],
      },
      "power-platform-monitor": {
        tagline: "Real-time analysis and monitoring of automated flows.",
        problem:
          "Automated flows needed to be analysed, edited and followed from one place.",
        built: [
          "An application integrated with the Power Platform API",
          "Real-time analysis, editing and monitoring of data and flows",
        ],
        result:
          "A single view over the automated flows. The system is internal.",
        layers: [
          ["Screens", "A panel to follow what is running."],
          ["Service", "Fetches and organizes the information."],
          ["Data source", "Microsoft's own platform."],
        ],
      },
    },
    experiences: {
      "hub-brasil-senior": {
        role: "Senior Full Stack Developer",
        location: "São Paulo, Brazil",
        modality: "Hybrid",
        description:
          "Promoted to Senior in August 2026. Owns the Workflow platform from architecture to operation and helps build the agency's internal system.",
        highlights: [
          "Delivery throughput on the Workflow platform raised by about 5x",
          "The agency's complete flow of work being mapped into a single internal system, built together with the team",
        ],
        outcome: "delivery throughput on the Workflow platform",
      },
      "hub-brasil-mid": {
        role: "Mid-Level Full Stack Developer",
        location: "São Paulo, Brazil",
        modality: "Hybrid",
        description:
          "Strategic role in the development and continuous evolution of the Workflow platform, responsible from architecture definition to implementation and sustainment of the Frontend (React) and Backend (NestJS) ecosystem.",
        highlights: [
          "Microservices implementation with NestJS and FastAPI applying DDD for decoupled systems",
          "Asynchronous flow structuring with Google Pub/Sub and PostgreSQL query optimization",
          "Complex interface development with React and TypeScript focusing on componentization",
          "Development of cost management systems and automation with AI orchestrators",
          "Full creation of ticket booking systems and technical standardization projects",
        ],
      },
      "class-solutions-mid": {
        role: "Mid-Level Web Developer",
        location: "São Paulo, Brazil",
        modality: "Hybrid",
        description:
          "Development of high-complexity enterprise solutions focused on the SharePoint Framework (SPFx) ecosystem, serving large clients in Logistics, Agribusiness, Legal, and Cybersecurity sectors.",
        highlights: [
          "Tech Lead on Power Automate front, guiding the team and defining governance standards",
          "Strategic focus on cost reduction through creation and optimization of scalable workflows",
          "Created application integrated with Power Platform API for real-time analysis and monitoring",
          "Collaborated on chatbots and apps using Azure OpenAI to optimize productivity",
        ],
      },
      "class-solutions-junior": {
        role: "Junior Web Developer",
        location: "São Paulo, Brazil",
        modality: "Hybrid",
        description:
          "Focused on developing dynamic and scalable corporate solutions within the SharePoint Framework (SPFx) ecosystem, with strong emphasis on performance and user experience.",
        highlights: [
          "Core package refactoring that reduced response time by approximately 70%",
          "Building and maintaining complex SPAs with React.js and TypeScript",
          "Collaboration on projects with Azure OpenAI and Azure Cognitive Search for process automation",
          "Delivery of solutions for Logistics, Agribusiness, Legal, and Cybersecurity sectors",
        ],
        outcome: "less response time after refactoring a core package",
      },
      "class-solutions-intern": {
        role: "Web Developer (Intern)",
        location: "São Paulo, Brazil",
        modality: "On-site",
        description:
          "Support in developing corporate solutions and custom components in the Microsoft 365 ecosystem and modern React.js interfaces.",
        highlights: [
          "Interface component creation with SPFx and React.js ensuring responsiveness",
          "Consumption and integration of RESTful APIs with Microsoft Graph and SharePoint API",
          "Endpoint configuration and preventive maintenance of integrated services",
          "Study and application of Clean Code, Clean Architecture, and Refactoring",
        ],
      },
    },
    interludes: {
      "study-2025": "Study and personal projects",
    },
    clients: {
      "siemens-healthineers":
        "Request process for building medical systems (e.g. MRI machines)",
      "nubank-ironman": "Ticket system for bikes",
      "c6-bank": "Landing page for broker promotion",
      ajinomoto: "Checklist system",
      nsk: "Support ticket management system",
      "maxion-wheels": "Incident ticket system",
      vedacit: "E-learning platform",
    },
  },
}
