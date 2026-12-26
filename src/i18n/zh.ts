import type { Translations } from "./pt"

export const zh: Translations = {
  nav: {
    home: "首页",
    projects: "项目",
    experience: "经历",
    stack: "技术栈",
    clients: "客户",
    contact: "联系",
    cv: "简历",
  },
  hero: {
    badge: "热爱架构与代码",
    greeting: "你好，我是",
    name: "Lucas Pedro da Hora",
    name_note: "卢卡斯·佩德罗·达奥拉",
    title: "高级全栈开发工程师",
    subtitle: "React · Next.js · TypeScript · Node.js · NestJS · PostgreSQL",
    description:
      "我端到端地设计并交付 Web 平台，拥有 {years}经验，以 Clean Architecture 和 DDD 为核心，并在真正有价值的地方引入 AI 自动化。",
    cta_projects: "查看项目",
    cta_contact: "联系我",
    cta_cv: "查看简历",
    location: "巴西圣保罗",
    languages: "葡萄牙语母语 · 英语中级（读写）",
  },
  about: {
    title: "关于我",
    subtitle: "$ cat about.md",
    outcomes: {
      throughput: "Workflow 平台的交付吞吐量",
      response: "重构核心包后减少的响应时间",
      years: "年专业经验",
    },
    pillars: {
      quality: {
        title: "代码质量",
        description:
          "我推崇 Clean Code 和 Clean Architecture，运用 SOLID 原则与设计模式，构建可扩展、可测试、易维护的软件。",
      },
      performance: {
        title: "性能与成效",
        description:
          "我追求可以衡量的结果：Workflow 平台的交付吞吐量提升至约 5 倍；重构一个核心包后，响应时间减少约 70%。",
      },
      leadership: {
        title: "技术领导力",
        description:
          "担任 Tech Lead 期间，我培养了指导团队和制定治理标准的能力，将技术与业务需求联系起来。",
      },
    },
    formation: "毕业于 FAM，系统分析与开发专业。",
    beyond: {
      title: "代码之外",
      running: "跑步 — 5 公里和 10 公里",
      coffee: "精品咖啡",
      gaming: "独立游戏",
    },
  },
  experience: {
    title: "工作经历",
    subtitle: "$ git log --oneline --career",
    present: "至今",
    level: {
      intern: "实习",
      junior: "初级",
      mid: "中级",
      senior: "高级",
    },
    stack_label: "技术栈：",
    timeline_chart: "$ git log --graph --career",
    view_all: "查看完整经历",
  },
  projects: {
    title: "项目",
    subtitle: "$ ls -la ~/projects",
    view_all: "查看所有项目",
    view_github: "在 GitHub 上查看",
    view_demo: "查看演示",
    status: {
      active: "进行中",
      delivered: "已交付",
      released: "已发布",
      wip: "开发中",
    },
    featured_title: "精选项目",
    language_chart: "$ du -h --by-language",
    context: {
      professional: "内部项目",
      personal: "个人项目",
    },
    problem: "问题",
    built: "构建内容",
    result: "结果",
    architecture: "架构",
    private_note: "简化视图。这是内部系统，代码和界面不对外公开。",
    case_study: "案例研究",
    read_case: "阅读案例",
    view_release: "下载",
    next: "下一个项目",
    origin: "来源",
    previous: "上一个项目",
    group: {
      professional: "工作项目",
      personal: "个人项目",
    },
  },
  stack: {
    title: "技术栈",
    subtitle: "$ cat package.json | jq .dependencies",
    proficiency: "$ top --sort=level",
    radar: "$ radar --scan-groups",
    groups: {
      frontend: "前端",
      backend: "后端",
      cloud: "云与基础设施",
      ai: "人工智能",
      architecture: "架构",
      tools: "工具",
    },
  },
  clients: {
    title: "客户",
    subtitle: "$ ls -la ~/clients",
    note: "我曾参与交付这些公司的系统。这里只列出公司名称和系统类型，内部细节归各公司所有。",
  },
  contact: {
    title: "联系",
    subtitle: "$ send --message",
    description: "我很乐意交流新技术、软件架构和基于 AI 的解决方案。欢迎来信。",
    email_label: "邮箱",
    linkedin_label: "LinkedIn",
    github_label: "GitHub",
    cta: "发送邮件",
    cta_cv: "查看简历",
    open_to: "感兴趣的话题",
    opportunities: ["软件架构", "AI 集成", "开源"],
    form: {
      name_label: "姓名",
      name_placeholder: "你的姓名",
      email_label: "邮箱",
      email_placeholder: "your@email.com",
      message_label: "留言",
      message_placeholder: "Lucas，你好，我想聊聊……",
      submit: "发送留言",
      submitting: "发送中……",
      success_title: "留言已发送！",
      success_message: "感谢你的来信，我会尽快回复。",
      error_title: "发送失败",
      error_message: "出了点问题。请重试，或直接发送邮件。",
      rate_limited_message: "尝试次数过多，请稍后再发送。",
      retry: "重试",
    },
  },
  cv: {
    title: "简历",
    subtitle: "$ cat resume.md",
    print: "打印 / 存为 PDF",
    download: "下载 PDF",
    download_loading: "正在生成 PDF……",
    summary: {
      title: "个人简介",
      text: "高级全栈开发工程师，拥有 {years}构建高性能 Web 系统的经验。专精 React、Next.js、TypeScript、Node.js、NestJS 和 PostgreSQL，在微服务架构、DDD、Clean Architecture 和 AI 集成方面具备扎实的专业能力。曾担任 Tech Lead，指导团队并制定技术治理标准。",
    },
    education: {
      title: "教育背景",
      degree: "系统分析与开发（副学士学位）",
      institution: "FAM — Centro Universitário das Américas",
      period: "2021 — 2023",
    },
    skills: {
      title: "专业技能",
    },
    languages: {
      title: "语言",
      portuguese: "葡萄牙语 — 母语",
      english: "英语 — 读写中级，口语仍在学习中",
    },
    experience: {
      title: "工作经历",
    },
  },
  footer: {
    recording: "本站使用 Microsoft Clarity 记录访问情况，以便改进。",
    privacy: "隐私",
    built_with: "用心构建",
    and: "和",
    source: "GitHub 源代码",
  },
  theme: {
    label: "主题",
    toggle: "切换主题",
    shuffle: "随机切换主题",
    shuffle_stop: "停止随机切换",
  },
  language: {
    toggle: "中文",
  },
  terminal: {
    hint: "输入 'help' 查看可用命令",
    output_label: "终端输出",
    input_label: "终端命令",
    placeholder: "输入命令……",
    navigating: "正在前往",
    home: "首页",
    not_found: "未找到命令",
    not_found_hint: "输入 'help' 查看可用命令",
    of_experience: "经验",
    location: "巴西圣保罗 (UTC-3)",
    help: {
      help: "显示此消息",
      whoami: "关于我",
      skills: "技术栈",
      contact: "联系方式",
      go_to: "前往",
      ls: "列出页面",
      clear: "清空终端",
      secrets: "……还有几个彩蛋",
    },
    eggs: {
      denied: "权限不足。",
      reported: "此事件将被上报。",
      connecting: "[连接中] 目标：mainframe...",
      firewall: "正在绕过防火墙...",
      encryption: "正在破解加密... 完成",
      granted: "[访问已授权]",
      kidding: "开个玩笑。整洁代码 > 黑客技术。",
      fuel: "能量已满，准备写代码。",
      matrix: "进入矩阵",
      hack: "我进来了",
      coffee: "补充能量",
      fortune: "至理名言",
      sudo: "试试 rm -rf /",
    },
  },
  not_found: {
    title: "页面未找到",
    error: "没有那个文件或目录",
    home: "← 返回首页",
  },
  seo: {
    home: {
      description:
        "{role}，现居巴西圣保罗，拥有 {years} React、Next.js、TypeScript、Node.js、NestJS 和 PostgreSQL 经验，专注 Clean Architecture、DDD 和 AI 自动化。",
    },
    projects: {
      title: "项目",
      description:
        "Lucas Pedro da Hora 的项目：问题、构建内容、技术栈与结果，从 Workflow 平台到使用 React、Rust 和 Tauri 的开源工具。",
    },
    experience: {
      title: "工作经历",
      description:
        "高级全栈开发工程师 Lucas Pedro da Hora 的职业经历：在 Class Solutions 和 HUB Brasil 从实习生成长为高级工程师，使用 React、NestJS、PostgreSQL 和 DDD。",
    },
    stack: {
      title: "技术栈",
      description:
        "Lucas Pedro da Hora 使用的技术栈：React、Next.js、TypeScript、Node.js、NestJS、PostgreSQL、FastAPI、Rust、Docker、GCP、RabbitMQ 以及 AI 集成。",
    },
    clients: {
      title: "客户",
      description:
        "Lucas Pedro da Hora 参与交付的系统，客户包括 Vedacit、NSK、Maxion Wheels、Ajinomoto、Siemens Healthineers、HUB Brasil、Nubank 和 C6 Bank。",
    },
    contact: {
      title: "联系",
      description:
        "联系 Lucas Pedro da Hora，交流软件架构、React 与 Node.js 平台、AI 自动化和开源。",
    },
    cv: {
      title: "简历",
      description:
        "高级全栈开发工程师 Lucas Pedro da Hora 的简历：工作经历、教育背景和专业技能。提供 PDF 下载。",
    },
    privacy: {
      title: "隐私",
      description:
        "lucaspedro.dev 在访问期间记录哪些信息及其原因：Microsoft Clarity、Vercel 统计、联系表单以及保存在浏览器中的内容。",
    },
    project: "{tagline}由{role} Lucas Pedro da Hora 使用 {stack} 构建。",
    breadcrumb_home: "首页",
  },
  common: {
    skip: "跳到正文",
    loading: "加载中……",
    error: "加载出错",
    stars: "星标",
    forks: "复刻",
    see_more: "查看更多",
  },
}
