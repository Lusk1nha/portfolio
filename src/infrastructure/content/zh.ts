import { zh } from "@/i18n/zh"
import type { Locale } from "./types"

export const locale: Locale = {
  language: "zh",
  t: zh,
  content: {
    projects: {
      "workflow-platform": {
        tagline: "企业级工作流自动化平台，集工单管理与 AI 编排于一体。",
        problem:
          "公司的工作流和工单需要运行在同一个平台上，并且平台能够持续演进，而不必让每个服务都依赖其他所有服务。",
        built: [
          "使用 NestJS 和 FastAPI 的微服务，按 DDD 领域划分",
          "基于 RabbitMQ 的异步流程，以及经过优化的 PostgreSQL 查询",
          "使用 React 和 TypeScript 的复杂界面，由可复用组件组装而成",
          "借助 AI 编排器的成本管理与自动化",
          "一套完整的工单预订系统",
        ],
        result: "平台的交付吞吐量提升至约 5 倍。",
        outcome: "交付吞吐量",
        layers: ["界面", "服务", "消息队列", "数据"],
      },
      baixou: {
        tagline: "常驻系统托盘的价格监控工具，商品降价时会提醒你。",
        problem:
          "在多家商店之间盯价格是件手工活，而提供这类服务的平台通常要求注册账号，并把你的数据存放在它们的服务器上。",
        built: [
          "使用 Tauri 2 和 Rust 的桌面应用，界面采用 React，无需服务器和账号：所有数据都保存在本机的一个 SQLite 文件中",
          "谨慎读取商店页面：每次只发一个请求，间隔带有随机抖动，商店有所反应时启用熔断器",
          "只有读取结果足够新且合理时才会提醒，通过系统通知发送，也可选用 Telegram",
          "在其他商店搜索同款商品，并在 Google Flights 上监控航线",
        ],
        result:
          "以开源方式发布 (MIT)，提供 AppImage、.deb 和 .rpm 格式的 Linux 安装包。",
        layers: ["界面", "桌面", "核心", "数据"],
        shots: [
          "Baixou 的监控列表，包含八个演示商品及其当前价格、7 天变化和目标状态（界面为葡萄牙语）",
          "Baixou 的提醒页面，使用演示数据（界面为葡萄牙语）",
        ],
      },
      "nexus-helpdesk": {
        tagline: "多租户 Helpdesk，AI 在本地运行。",
        problem:
          "带 AI 的客服工具通常会把客户数据发送到云端 API。挑战在于用同一个数据库服务多家公司、彼此隔离，同时不让这些数据离开自有基础设施。",
        built: [
          "使用 Axum 和 SQLx 的 Rust 后端，按领域上下文划分，共享 Unit of Work",
          "异步 AI worker：创建工单不会阻塞 API，AI 出错时会回滚事务",
          "基于知识库的本地 RAG，使用 Ollama 和 Qdrant",
          "使用 Turborepo、pnpm 和 Cargo 的 monorepo，包含自己的设计系统和多主题",
        ],
        result:
          "基础架构、AI worker 和 RAG 核心已完成。HTTP 网关和各租户的前端正在开发中。",
        layers: ["界面", "网关", "领域", "数据"],
      },
      conduit: {
        tagline: "本地优先的开发环境编排工具，带 webhook 隧道。",
        problem:
          "启动一套现代技术栈需要五个终端：API、前端、worker、Docker 和隧道。查看日志、重启服务或重放 webhook 都变得麻烦。",
        built: [
          "双二进制架构：Tauri 桌面应用，以及用于接收 webhook 的 Rust 守护进程 relay",
          "使用 Cargo workspaces、pnpm 和 Turborepo 的 monorepo",
          "两个二进制程序共享领域类型和错误处理",
          "带迁移的 SQLite schema，以及使用 React 路由的应用外壳",
        ],
        result: "基础已经就绪，设计已形成文档。下一步是进程编排和隧道。",
        layers: ["桌面", "守护进程", "共享", "数据"],
      },
      "component-libraries": {
        tagline: "发布在私有 npm registry 上的 React 组件库。",
        problem:
          "企业项目不断需要相同的界面组件，每次复制都会耗费时间并损害一致性。",
        built: [
          "使用 React、TypeScript 和 Tailwind CSS 的可复用组件",
          "用 Storybook 编写的组件文档",
          "发布到私有 npm registry",
        ],
        result: "为内部项目提供统一的界面基础。这些包为私有。",
        layers: ["使用方", "分发", "组件"],
      },
      "ai-chatbot-platform": {
        tagline: "运行在 SharePoint 中的 Azure OpenAI 聊天机器人。",
        problem: "公司文档中早已存在的答案，仍然要靠人去查找。",
        built: [
          "与 SharePoint 集成的 Azure OpenAI 聊天机器人",
          "自动回复",
          "使用 MongoDB Atlas Search 的高级搜索",
        ],
        result:
          "在人们原本的工作环境中就能获得答案和搜索功能。该系统为内部系统。",
        layers: ["界面", "服务", "AI 与搜索"],
      },
      "power-platform-monitor": {
        tagline: "对自动化流程进行实时分析与监控。",
        problem: "自动化流程需要在同一个地方进行分析、编辑和跟踪。",
        built: [
          "与 Power Platform API 集成的应用",
          "对数据和流程进行实时分析、编辑与监控",
        ],
        result: "自动化流程的统一视图。该系统为内部系统。",
        layers: ["界面", "服务", "集成"],
      },
    },
    experiences: {
      "hub-brasil-senior": {
        role: "高级全栈开发工程师",
        location: "巴西圣保罗",
        modality: "混合办公",
        description:
          "2026 年 8 月晋升为高级工程师。负责 Workflow 平台从架构到运维的全过程，并参与构建公司的内部系统。",
        highlights: [
          "Workflow 平台的交付吞吐量提升至约 5 倍",
          "与团队共同构建单一内部系统，正在将公司的完整工作流程梳理并纳入其中",
        ],
        outcome: "Workflow 平台的交付吞吐量",
      },
      "hub-brasil-mid": {
        role: "中级全栈开发工程师",
        location: "巴西圣保罗",
        modality: "混合办公",
        description:
          "在 Workflow 平台的开发和持续演进中承担战略性角色，负责从架构定义到前端 (React) 与后端 (NestJS) 生态的实现和维护。",
        highlights: [
          "使用 NestJS 和 FastAPI 实现微服务，运用 DDD 构建解耦系统",
          "使用 RabbitMQ 构建异步流程，并优化 PostgreSQL 查询",
          "使用 React 和 TypeScript 开发复杂界面，注重组件化",
          "开发成本管理系统，并借助 AI 编排器实现自动化",
          "完整开发工单预订系统和技术标准化项目",
        ],
      },
      "class-solutions-mid": {
        role: "中级 Web 开发工程师",
        location: "巴西圣保罗",
        modality: "混合办公",
        description:
          "开发以 SharePoint Framework (SPFx) 生态为核心的高复杂度企业解决方案，服务于物流、农业、法律和网络安全行业的大型客户。",
        highlights: [
          "担任 Power Automate 方向的 Tech Lead，指导团队并制定治理标准",
          "通过创建和优化可扩展的工作流，战略性地降低成本",
          "开发与 Power Platform API 集成的应用，用于实时分析和监控",
          "参与开发基于 Azure OpenAI 的聊天机器人和应用，以提升工作效率",
        ],
      },
      "class-solutions-junior": {
        role: "初级 Web 开发工程师",
        location: "巴西圣保罗",
        modality: "混合办公",
        description:
          "专注于在 SharePoint Framework (SPFx) 生态中开发动态、可扩展的企业解决方案，高度重视性能和用户体验。",
        highlights: [
          "重构核心包，使响应时间减少约 70%",
          "使用 React.js 和 TypeScript 构建并维护复杂的 SPA",
          "参与使用 Azure OpenAI 和 Azure Cognitive Search 的流程自动化项目",
          "为物流、农业、法律和网络安全行业交付解决方案",
        ],
        outcome: "重构核心包后减少的响应时间",
      },
      "class-solutions-intern": {
        role: "Web 开发（实习）",
        location: "巴西圣保罗",
        modality: "现场办公",
        description:
          "协助开发 Microsoft 365 生态中的企业解决方案和定制组件，以及基于 React.js 的现代界面。",
        highlights: [
          "使用 SPFx 和 React.js 创建响应式界面组件",
          "通过 Microsoft Graph 和 SharePoint API 使用并集成 RESTful API",
          "配置 endpoint，并对集成服务进行预防性维护",
          "学习并应用 Clean Code、Clean Architecture 和 Refactoring",
        ],
      },
    },
    interludes: {
      "study-2025": "学习与个人项目",
    },
    clients: {
      "siemens-healthineers": "医疗系统（如 MRI 设备）制造申请流程",
      "nubank-ironman": "自行车工单系统",
      "c6-bank": "面向经纪人推广的落地页",
      ajinomoto: "Checklist 系统",
      nsk: "客服工单管理系统",
      "maxion-wheels": "事件工单系统",
      vedacit: "E-learning 平台",
    },
  },
}
