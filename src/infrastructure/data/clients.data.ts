import type { Client } from "@/domain/entities/Client"

export const CLIENTS: Client[] = [
  {
    id: "vedacit",
    name: "Vedacit",
    kind: "learning",
    project: {
      pt: "Plataforma de e-learning",
      en: "E-learning platform",
      es: "Plataforma de e-learning",
      fr: "Plateforme d'e-learning",
      zh: "E-learning 平台",
    },
  },
  {
    id: "nsk",
    name: "NSK",
    kind: "tickets",
    project: {
      pt: "Sistema de gerenciamento de tickets de suporte",
      en: "Support ticket management system",
      es: "Sistema de gestión de tickets de soporte",
      fr: "Système de gestion de tickets de support",
      zh: "客服工单管理系统",
    },
  },
  {
    id: "maxion-wheels",
    name: "Maxion Wheels",
    kind: "tickets",
    project: {
      pt: "Sistema de tickets de incidentes",
      en: "Incident ticket system",
      es: "Sistema de tickets de incidentes",
      fr: "Système de tickets d'incidents",
      zh: "事件工单系统",
    },
  },
  {
    id: "ajinomoto",
    name: "Ajinomoto",
    kind: "checklist",
    project: {
      pt: "Sistema de checklist",
      en: "Checklist system",
      es: "Sistema de checklist",
      fr: "Système de checklist",
      zh: "Checklist 系统",
    },
  },
  {
    id: "siemens-healthineers",
    name: "Siemens Healthineers",
    kind: "requests",
    project: {
      pt: "Processo de solicitação de construção de sistemas médicos (ex: máquinas de ressonância magnética)",
      en: "Request process for building medical systems (e.g. MRI machines)",
      es: "Proceso de solicitud para la construcción de sistemas médicos (p. ej., máquinas de resonancia magnética)",
      fr: "Processus de demande pour la construction de systèmes médicaux (p. ex. appareils d'IRM)",
      zh: "医疗系统（如 MRI 设备）制造申请流程",
    },
  },
  {
    id: "hub-brasil",
    name: "HUB Brasil",
    kind: "crm",
    project: {
      pt: "Sistema de CRM, Workflow e Inbox",
      en: "CRM, Workflow and Inbox system",
      es: "Sistema de CRM, Workflow e Inbox",
      fr: "Système de CRM, Workflow et Inbox",
      zh: "CRM、Workflow 与 Inbox 系统",
    },
  },
  {
    id: "nubank-ironman",
    name: "Nubank — IronMan",
    kind: "tickets",
    project: {
      pt: "Sistema de tickets para bicicletas",
      en: "Ticket system for bikes",
      es: "Sistema de tickets para bicicletas",
      fr: "Système de tickets pour vélos",
      zh: "自行车工单系统",
    },
  },
  {
    id: "c6-bank",
    name: "C6 Bank",
    kind: "landing",
    project: {
      pt: "Landing page de promoção de corretores",
      en: "Landing page for broker promotion",
      es: "Landing page de promoción de corredores",
      fr: "Landing page de promotion de courtiers",
      zh: "面向经纪人推广的落地页",
    },
  },
]
