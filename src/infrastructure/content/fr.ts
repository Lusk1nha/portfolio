import { fr } from "@/i18n/fr"
import type { Locale } from "./types"

export const locale: Locale = {
  language: "fr",
  t: fr,
  content: {
    projects: {
      "workflow-platform": {
        tagline:
          "Le système interne d'exploitation d'une agence, avec validations et IA.",
        problem:
          "Le travail passe par plusieurs services et il fallait un système unique pour suivre tout le parcours.",
        built: [
          "Backend NestJS modulaire, en DDD et Clean Architecture",
          "L'IA dans un service FastAPI séparé, via Google Pub/Sub",
          "Validations configurables et accès par rôle",
          "Front en React et TypeScript, types partagés avec le back",
        ],
        result:
          "Le débit de livraison de la plateforme a été multiplié par environ 5.",
        outcome: "de débit de livraison en plus",
        layers: [
          [
            "Écrans",
            "Là où chaque service de l'agence suit et met à jour son travail.",
          ],
          [
            "Règles métier",
            "Le cerveau : il valide, calcule et décide qui voit quoi.",
          ],
          [
            "Intelligence artificielle",
            "Lit les documents en arrière-plan, sans bloquer l'écran.",
          ],
          ["Là où tout est gardé", "Les données et les fichiers, en sécurité."],
        ],
      },
      "hub-crm": {
        tagline: "Un CRM interne avec bot WhatsApp et prise en charge humaine.",
        problem: "Réunir les échanges avec les clients dans un système maison.",
        built: [
          "Parcours du bot en JSON, validés par Zod et dessinés en organigramme",
          "Un moteur où chaque bloc est un outil à part",
          "Envoi asynchrone, sans perdre de messages",
          "Passage du bot à des conseillers",
        ],
        result: "Le bot et la prise en charge humaine sont construits.",
        layers: [
          ["Écrans", "Là où l'équipe dessine le bot et parle aux clients."],
          [
            "Bot et conseillers",
            "Le bot répond seul et passe la main à une personne au besoin.",
          ],
          [
            "Registre",
            "Chaque message est noté avant de partir, pour ne rien perdre.",
          ],
          [
            "Livraison",
            "Porte le message jusqu'à WhatsApp et rapporte la réponse.",
          ],
        ],
      },
      baixou: {
        tagline:
          "Un suivi de prix qui vit dans la zone de notification et vous prévient quand un produit baisse.",
        problem:
          "Suivre les prix de plusieurs boutiques se fait à la main, et les services qui s'en chargent demandent souvent un compte et gardent vos données sur leurs serveurs.",
        built: [
          "Application de bureau en Tauri 2 et Rust avec une interface React, sans serveur ni compte : tout tient dans un fichier SQLite sur la machine",
          "Lecture prudente des boutiques : une requête à la fois, un intervalle avec jitter et un circuit breaker quand la boutique réagit",
          "Des alertes envoyées seulement après une lecture récente et plausible, par notification système et, en option, Telegram",
          "Recherche du même produit dans d'autres boutiques et suivi de trajets sur Google Flights",
        ],
        result:
          "Publié en open source (MIT), avec des installateurs Linux en AppImage, .deb et .rpm.",
        layers: [
          ["Écrans", "Là où vous collez le lien du produit et voyez son prix."],
          ["Application", "Reste discrète dans la zone de notification."],
          ["Moteur", "Choisit quand vérifier un prix sans gêner la boutique."],
          [
            "Boutiques et alertes",
            "Consulte les boutiques et prévient quand le prix baisse.",
          ],
          [
            "Votre ordinateur",
            "Tout l'historique tient dans un fichier à vous.",
          ],
        ],
        shots: [
          "Liste de Baixou avec huit produits de démonstration, prix actuel, variation sur 7 jours et état de l'objectif (interface en portugais)",
          "Écran d'alertes de Baixou avec des données de démonstration (interface en portugais)",
        ],
      },
      "nexus-helpdesk": {
        tagline: "Helpdesk multi-tenant avec une IA qui tourne en local.",
        problem:
          "Les outils de support avec IA envoient souvent les données des clients à des API dans le cloud. Le défi : servir plusieurs entreprises depuis une même base, isolées les unes des autres, sans que ces données quittent l'infrastructure.",
        built: [
          "Backend en Rust avec Axum et SQLx, divisé en contextes de domaine, avec un Unit of Work partagé",
          "Worker d'IA asynchrone : ouvrir un ticket ne bloque pas l'API, et un échec de l'IA annule la transaction",
          "RAG local avec Ollama et Qdrant sur la base de connaissances",
          "Monorepo avec Turborepo, pnpm et Cargo, avec son propre design system et plusieurs thèmes",
        ],
        result:
          "La passerelle, le temps réel et l'application web existent ; le projet est toujours en développement.",
        layers: [
          ["Écrans", "Là où l'entreprise s'inscrit, répond et administre."],
          [
            "Porte d'entrée",
            "Reçoit les demandes et actualise les écrans en direct.",
          ],
          [
            "Tickets",
            "Gère entreprises, personnes, tickets et base de connaissances.",
          ],
          [
            "IA locale",
            "Propose des réponses sans envoyer les données ailleurs.",
          ],
          ["Base de données", "Les données de chaque entreprise, séparées."],
        ],
      },
      conduit: {
        tagline:
          "Orchestrateur local d'environnement de développement, avec tunnel pour les webhooks.",
        problem:
          "Lancer une stack moderne demande cinq terminaux : API, frontend, worker, Docker et tunnel. Lire les logs, relancer un service ou rejouer un webhook devient pénible.",
        built: [
          "Architecture à deux binaires : l'application de bureau en Tauri et relay, un daemon en Rust destiné à recevoir les webhooks",
          "Monorepo avec Cargo workspaces, pnpm et Turborepo",
          "Types de domaine et gestion des erreurs partagés entre les binaires",
          "Schéma SQLite avec migrations et base de l'application avec le routage React",
        ],
        result:
          "Les fondations sont en place et la conception est documentée. L'orchestration des processus et le tunnel sont les prochaines étapes.",
        layers: [
          [
            "Application",
            "Une seule fenêtre pour suivre l'environnement de développement.",
          ],
          [
            "Socle commun",
            "Les notions que l'application et le service partageront.",
          ],
          [
            "Service de webhooks",
            "Recevra les appels d'internet et réessaiera en cas d'échec.",
          ],
          ["Tunnel", "Reliera un serveur public à votre ordinateur."],
          ["Historique", "Gardera chaque tentative de livraison."],
        ],
      },
      "component-libraries": {
        tagline: "Bibliothèques de composants React sur un registre npm privé.",
        problem:
          "Les projets d'entreprise répétaient les mêmes éléments d'interface, et chaque copie coûtait du temps et de la cohérence.",
        built: [
          "Composants réutilisables en React, TypeScript et Tailwind CSS",
          "Documentation des composants dans Storybook",
          "Publication sur un registre npm privé",
        ],
        result:
          "Une base d'interface commune pour les projets internes. Les paquets sont privés.",
        layers: [
          ["Qui les utilise", "Les projets de l'entreprise."],
          ["Distribution", "Les composants arrivent par un registre privé."],
          [
            "Les composants",
            "Boutons, formulaires et écrans prêts et documentés.",
          ],
        ],
      },
      "ai-chatbot-platform": {
        tagline: "Chatbots avec Azure OpenAI dans SharePoint.",
        problem:
          "Des réponses déjà présentes dans les documents de l'entreprise dépendaient encore de quelqu'un pour aller les chercher.",
        built: [
          "Chatbots avec Azure OpenAI intégrés à SharePoint",
          "Automatisation des réponses",
          "Recherche avancée avec MongoDB Atlas Search",
        ],
        result:
          "Réponses et recherche disponibles là où les gens travaillaient déjà. Le système est interne.",
        layers: [
          [
            "Là où l'on discute",
            "Un chat dans le portail que l'entreprise utilise déjà.",
          ],
          ["Service", "Reçoit la question et compose la réponse."],
          ["IA et recherche", "Trouve l'information et rédige la réponse."],
        ],
      },
      "power-platform-monitor": {
        tagline: "Analyse et suivi en temps réel de flux automatisés.",
        problem:
          "Les flux automatisés devaient être analysés, modifiés et suivis depuis un seul endroit.",
        built: [
          "Application intégrée à l'API de Power Platform",
          "Analyse, édition et suivi en temps réel des données et des flux",
        ],
        result: "Une vue unique des flux automatisés. Le système est interne.",
        layers: [
          ["Écrans", "Un tableau pour suivre ce qui tourne."],
          ["Service", "Récupère et organise les informations."],
          ["Source des données", "La plateforme de Microsoft elle-même."],
        ],
      },
    },
    experiences: {
      "hub-brasil-senior": {
        role: "Développeur Full Stack Senior",
        location: "São Paulo, Brésil",
        modality: "Hybride",
        description:
          "Promu Senior en août 2026. Responsable de la plateforme Workflow, de l'architecture à l'exploitation, il participe à la construction du système interne de l'agence.",
        highlights: [
          "Débit de livraison de la plateforme Workflow multiplié par environ 5",
          "Flux de travail complet de l'agence en cours de cartographie dans un système interne unique, construit avec l'équipe",
        ],
        outcome: "de débit de livraison en plus sur la plateforme Workflow",
      },
      "hub-brasil-mid": {
        role: "Développeur Full Stack confirmé",
        location: "São Paulo, Brésil",
        modality: "Hybride",
        description:
          "Rôle stratégique dans le développement et l'évolution continue de la plateforme Workflow, de la définition de l'architecture à la mise en œuvre et à la maintenance de l'écosystème Frontend (React) et Backend (NestJS).",
        highlights: [
          "Mise en œuvre de microservices avec NestJS et FastAPI en appliquant DDD pour des systèmes découplés",
          "Structuration de flux asynchrones avec Google Pub/Sub et optimisation de requêtes PostgreSQL",
          "Développement d'interfaces complexes avec React et TypeScript, axé sur la réutilisation de composants",
          "Développement de systèmes de gestion des coûts et d'automatisation avec des orchestrateurs d'IA",
          "Création complète de systèmes de réservation de tickets et de projets de standardisation technique",
        ],
      },
      "class-solutions-mid": {
        role: "Développeur Web confirmé",
        location: "São Paulo, Brésil",
        modality: "Hybride",
        description:
          "Développement de solutions d'entreprise très complexes centrées sur l'écosystème SharePoint Framework (SPFx), pour de grands clients de la logistique, de l'agro-industrie, du droit et de la cybersécurité.",
        highlights: [
          "Tech Lead sur le volet Power Automate, en guidant l'équipe et en définissant les standards de gouvernance",
          "Accent stratégique sur la réduction des coûts par la création et l'optimisation de workflows évolutifs",
          "Création d'une application intégrée à l'API de Power Platform pour l'analyse et le suivi en temps réel",
          "Collaboration à des chatbots et applications avec Azure OpenAI pour optimiser la productivité",
        ],
      },
      "class-solutions-junior": {
        role: "Développeur Web Junior",
        location: "São Paulo, Brésil",
        modality: "Hybride",
        description:
          "Développement de solutions d'entreprise dynamiques et évolutives dans l'écosystème SharePoint Framework (SPFx), avec un fort accent sur la performance et l'expérience utilisateur.",
        highlights: [
          "Refactorisation d'un package central qui a réduit le temps de réponse d'environ 70 %",
          "Construction et maintenance de SPA complexes avec React.js et TypeScript",
          "Collaboration à des projets avec Azure OpenAI et Azure Cognitive Search pour l'automatisation de processus",
          "Livraison de solutions pour la logistique, l'agro-industrie, le droit et la cybersécurité",
        ],
        outcome:
          "de temps de réponse en moins après la refactorisation d'un package central",
      },
      "class-solutions-intern": {
        role: "Développeur Web (Stage)",
        location: "São Paulo, Brésil",
        modality: "Sur site",
        description:
          "Soutien au développement de solutions d'entreprise et de composants personnalisés dans l'écosystème Microsoft 365, et d'interfaces modernes en React.js.",
        highlights: [
          "Création de composants d'interface responsives avec SPFx et React.js",
          "Consommation et intégration d'API RESTful avec Microsoft Graph et SharePoint API",
          "Configuration d'endpoints et maintenance préventive de services intégrés",
          "Étude et application de Clean Code, Clean Architecture et Refactoring",
        ],
      },
    },
    interludes: {
      "study-2025": "Études et projets personnels",
    },
    clients: {
      "siemens-healthineers":
        "Processus de demande pour la construction de systèmes médicaux (p. ex. appareils d'IRM)",
      "nubank-ironman": "Système de tickets pour vélos",
      "c6-bank": "Landing page de promotion de courtiers",
      ajinomoto: "Système de checklist",
      nsk: "Système de gestion de tickets de support",
      "maxion-wheels": "Système de tickets d'incidents",
      vedacit: "Plateforme d'e-learning",
    },
  },
}
