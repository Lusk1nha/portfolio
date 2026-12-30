import type { Category } from "@/domain/redaction/finding"

interface Message {
  title: string
  text: string
}

/** Every text of the tool. The five languages travel together: nothing is
 *  fetched after a text was pasted. */
export interface Dictionary {
  title1: string
  title2: string
  lead: string
  inputLabel: string
  placeholder: string
  paste: string
  clean: string
  file: string
  example: string
  local: string
  noSend: string
  noSave: string
  verify: string
  howTitle: string
  how: string[][]
  close: string
  aboutTitle: string
  aboutLink: string
  about: string[][]
  whyTitle: string
  why: string[][]
  cleaning: string
  nothing: string
  skip: string
  copy: string
  download: string
  caveat: string
  tabText: string
  compare: string
  before: string
  after: string
  keep: string
  swap: string
  kept: string
  undo: string
  toastKept: string
  toastSwapped: string
  toastCopied: string
  toastNoCopy: string
  toastNoPaste: string
  terms: string
  termsHint: string
  apply: string
  drop: string
  madeBy: string
  madeMore: string
  portfolio: string
  code: string
  retry: string
  results: { none: string; one: string; many: string }
  lines: string
  review: string
  requests: string
  problems: Record<"empty" | "too-large" | "binary" | "engine", Message>
  categories: Record<Category, string>
  markers: Partial<Record<string, string>>
  theme: {
    toggle: string
    all: string
    less: string
    dark: string
    light: string
    close: string
  }
  language: string
  home: string
  findings: string
  previous: string
  next: string
  base64: string
  seoTitle: string
  newLog: string
  restoreShort: string
  guideStart: string
  guideCopied: string
  replacing: string
  toCheck: string
  pasteReply: string
  orPaste: string
  steps: string[]
  typed: string
  clear: string
  decoded: string
  install: string
  installIos: string
  offline: string
  toastOfflineReady: string
  restore: string
  restoreTitle: string
  restoreLead: string
  replyLabel: string
  replyPlaceholder: string
  restored: string
  unknownMarkers: string
  copyRestored: string
  restoreWarning: string
  toastRestored: string
  toastReplaced: string
  toastCleared: string
  hideWord: string
  hideSelection: string
  selectHint: string
  toastHidden: string
}

export const pt: Dictionary = {
  title1: "Cole o log.",
  title2: "Os segredos ficam aqui.",
  lead: "Tire tokens, senhas e dados pessoais antes de colar numa IA ou num chamado.",
  inputLabel: "Seu log",
  placeholder: "Cole aqui ou solte um arquivo (.log, .txt, .json, .har, .env)",
  paste: "Colar e limpar",
  clean: "Limpar",
  file: "Arquivo",
  example: "Ver exemplo",
  local: "Roda no seu aparelho",
  noSend: "Nada é enviado",
  noSave: "Nada é salvo",
  verify: "Como conferir",
  howTitle: "Não acredite, confira",
  how: [
    [
      "Desligue a internet",
      "A ferramenta continua funcionando depois de aberta.",
    ],
    [
      "Abra a aba de rede",
      "Use F12, cole um texto e veja que nenhuma requisição sai.",
    ],
    [
      "Feche a aba",
      "Seu texto só existe na memória. Não vai para cookie, armazenamento nem endereço.",
    ],
  ],
  close: "Fechar",
  aboutTitle: "Conheça o limpa-log",
  aboutLink: "O que é isto?",
  about: [
    [
      "O que é",
      "Um limpador de logs. Ele troca senhas, tokens e dados pessoais por marcadores, como [EMAIL_1].",
    ],
    [
      "Por que existe",
      "Para pedir ajuda, a gente cola o log inteiro numa IA ou num chamado. Senhas e dados de clientes vão junto.",
    ],
    [
      "No que ajuda",
      "Você compartilha o log com menos risco. Quando a resposta chega, ele devolve os valores reais.",
    ],
  ],
  whyTitle: "Por que esta é diferente",
  why: [
    [
      "Entende dados do Brasil",
      "CPF e CNPJ conferidos pelo dígito, inclusive o CNPJ com letras.",
      "9X.K2P.7QB/0001-46",
      "[CNPJ_1]",
    ],
    [
      "Não estraga o log",
      "Pedido, commit e UUID continuam como estão.",
      "commit=6602abf9 pedido=12345678901",
      "sem alteração",
    ],
    [
      "A IA continua entendendo",
      "O mesmo valor vira sempre o mesmo marcador.",
      "ana@x.com … ana@x.com",
      "[EMAIL_1] … [EMAIL_1]",
    ],
    [
      "Sem letra miúda",
      "Sem anúncio, sem analytics, sem cadastro nesta página.",
      "cookies, anúncios, login",
      "nenhum",
    ],
  ],
  cleaning: "limpando",
  nothing: "nada para trocar",
  skip: "Pular",
  copy: "Copiar limpo",
  download: "Baixar",
  caveat: "Nomes e endereços passam: selecione no texto para esconder.",
  tabText: "Texto",
  compare: "Comparar antes e depois",
  before: "antes",
  after: "depois",
  keep: "Manter",
  swap: "Trocar",
  kept: "mantido",
  undo: "Desfazer",
  toastKept: "Mantido como no original",
  toastSwapped: "Voltou a ser trocado",
  toastCopied: "Copiado. Dê uma última lida antes de colar.",
  toastNoCopy: "O navegador não deixou copiar. Use Baixar.",
  toastNoPaste: "Toque no campo e cole.",
  terms: "Esconder também (cliente, domínio interno)",
  termsHint: "acme, interno.exemplo.com",
  apply: "Aplicar",
  drop: "Solte aqui",
  madeBy: "Projetado e feito por",
  madeMore: "Gostou? Veja o que mais eu construo.",
  portfolio: "Ver portfólio",
  code: "Código",
  retry: "Tentar de novo",
  results: {
    none: "Nenhum segredo conhecido",
    one: "segredo removido",
    many: "segredos removidos",
  },
  lines: "{n} linhas · {ms} ms",
  review: "{n} para conferir",
  requests: "Requisições desde que a página abriu: {n}",
  problems: {
    empty: {
      title: "Não veio nada",
      text: "O texto está vazio. Copie o log e cole de novo.",
    },
    "too-large": {
      title: "Arquivo grande demais",
      text: "{size} passa do limite de 20 MB. Corte o trecho que importa.",
    },
    binary: {
      title: "Isso não parece texto",
      text: "“{file}” parece ser um arquivo binário.",
    },
    engine: {
      title: "Não foi possível limpar",
      text: "O motor de detecção não abriu neste navegador. Nada foi copiado: atualize o navegador e tente de novo.",
    },
  },
  categories: {
    token: "tokens",
    key: "chaves privadas",
    password: "senhas",
    header: "cabeçalhos",
    cpf: "CPF",
    cnpj: "CNPJ",
    card: "cartões",
    email: "e-mails",
    phone: "telefones",
    ip: "IPs",
    ssn: "SSN",
    user: "usuários",
    term: "seus termos",
  },
  markers: {
    SESSION: "SESSAO",
    SIGNATURE: "ASSINATURA",
    USER: "USUARIO",
    PRIVATE_KEY: "CHAVE_PRIVADA",
    GITHUB_TOKEN: "TOKEN_GITHUB",
    ANTHROPIC_KEY: "CHAVE_ANTHROPIC",
    OPENAI_KEY: "CHAVE_OPENAI",
    AWS_KEY: "CHAVE_AWS",
    GOOGLE_KEY: "CHAVE_GOOGLE",
    STRIPE_KEY: "CHAVE_STRIPE",
    SLACK_TOKEN: "TOKEN_SLACK",
    PARAM: "PARAMETRO",
    AUTH: "AUTORIZACAO",
    PASSWORD: "SENHA",
    SECRET: "SEGREDO",
    CARD: "CARTAO",
    PHONE: "TELEFONE",
    TERM: "TERMO",
  },
  theme: {
    toggle: "Tema",
    all: "Ver todos",
    less: "Ver menos",
    dark: "Escuros",
    light: "Claros",
    close: "Fechar",
  },
  language: "Idioma",
  home: "Voltar ao site",
  findings: "Achados",
  previous: "Achado anterior",
  next: "Próximo achado",
  base64: "Há corpos em base64 que não foram examinados.",
  restore: "Restaurar resposta",
  restoreTitle: "Restaurar a resposta",
  restoreLead:
    "Cole o que a IA respondeu. Os marcadores voltam a ser os valores reais, só no seu aparelho.",
  replyLabel: "Resposta da IA",
  replyPlaceholder: "Cole a resposta aqui",
  restored: "{n} valores devolvidos",
  unknownMarkers: "não conheço: {list}",
  copyRestored: "Copiar restaurado",
  restoreWarning:
    "Este texto tem os segredos de volta. Não cole em lugar público.",
  toastRestored: "Resposta restaurada copiada.",
  toastReplaced: "Novo log limpo",
  toastCleared: "Log descartado",
  hideWord: "Esconder palavra",
  hideSelection: "Esconder “{term}”",
  selectHint: "Selecione um nome no texto para escondê-lo.",
  toastHidden: "Escondido em todo o texto",
  install: "Instalar",
  installIos: "No iPhone: Compartilhar e depois “Adicionar à Tela de Início”.",
  offline: "Sem internet, funcionando",
  toastOfflineReady: "Pronto para usar sem internet.",
  decoded: "Corpos em base64 decodificados e examinados: {n}.",
  newLog: "Novo log",
  restoreShort: "Restaurar",
  guideStart: "Copie e cole na IA. Depois traga a resposta de volta.",
  guideCopied: "Copiado. Cole na IA; quando ela responder, restaure aqui.",
  replacing: "Trocando",
  toCheck: "Conferir {n}",
  pasteReply: "Colar resposta",
  orPaste: "ou cole outro com Ctrl+V",
  steps: ["Cole o log", "Copie limpo e mande à IA", "Restaure a resposta"],
  typed: "{n} linhas",
  clear: "Limpar campo",
  seoTitle: "Limpa-log: tire segredos de um log antes de colar numa IA",
}
