import type { TraceProblem } from "@/application/use-cases/trace/TraceVisit"
import type { Place } from "@/domain/trace/recording"
import type { Group } from "@/domain/trace/report"
import type { STEPS, Step, Unread } from "@/domain/trace/trail"
import type { About, Shell } from "@/presentation/tool/i18n/shell"

type Layer = {
  [S in Step]: (typeof STEPS)[S] extends "layer" ? S : never
}[Step]

/** Every text of the tool. It describes what was sent, and accuses nobody. */
export interface Words extends About {
  title1: string
  title2: string
  yours: string
  start: string
  carry: string
  demoSent: string
  demoBare: string
  steps: string[]
  /** `{private}` and `{tools}` become the keys of the visitor's computer. */
  guide: { title: string; text: string; hint: string }[]
  /** What Chrome itself writes in this language. */
  chrome: Record<
    "tab" | "elements" | "console" | "network" | "keep" | "news" | "send",
    string
  >
  copyMarker: string
  next: string
  back: string
  choose: string
  reading: string
  read: string
  received: string
  results: { one: string; many: string }
  destinations: string
  exampleTag: string
  another: string
  groupsLabel: string
  groups: Record<Group, string>
  lostOne: string
  lost: string
  nowhere: string
  limits: string
  nobody: string
  andMore: string
  sendsOne: string
  sends: string
  disguised: string
  legible: string
  stages: string
  asSent: string
  without: string
  bare: string
  layers: Record<Layer, string>
  hashed: string
  recognised: string
  readable: string
  notShown: string
  waysLabel: string
  places: Record<Place, string>
  unread: Record<Unread, { name: string; text: string }>
  partly: string
  cleanText: string
  isOwn: string
  notOwn: string
  copySummary: string
  copied: string
  fair: string
  summaryTitle: string
  problems: Record<TraceProblem, { title: string; text: string }>
  toastCopied: string
  toastNoCopy: string
  toastLink: string
  toastMoved: string
  toastReplaced: string
  toastCleared: string
}

export type Dictionary = Shell & Words

export const pt: Words = {
  seoTitle: "rastro: veja quem recebe o e-mail que você digita num site",
  title1: "Digite num site.",
  title2: "Veja quem recebeu.",
  lead: "Descubra para onde vai o e-mail que você digita.",
  yours: "Seu e-mail de teste",
  start: "Copiar e começar",
  carry: "No computador",
  demoSent: "O que a empresa recebe",
  demoBare: "É o seu e-mail",
  steps: ["Copie o e-mail", "Grave o site", "Veja o rastro"],
  guide: [
    {
      title: "Abra uma janela anônima",
      text: "{private} e depois {tools}",
      hint: "No Chrome ou Edge, com esta página ao lado.",
    },
    {
      title: "Marque “Manter registro”",
      text: "Fica na aba Rede.",
      hint: "Em inglês: Network, Preserve log.",
    },
    {
      title: "Abra o site",
      text: "Nessa mesma janela.",
      hint: "As linhas são o que o navegador envia.",
    },
    {
      title: "Cole e clique fora",
      text: "Não envie. Espere 10 segundos.",
      hint: "Serve newsletter, cadastro ou contato.",
    },
    {
      title: "Baixe pela seta",
      text: "Depois, solte o arquivo aqui.",
      hint: "Não compartilhe esse arquivo.",
    },
  ],
  chrome: {
    tab: "Janela anônima",
    elements: "Elementos",
    console: "Console",
    network: "Rede",
    keep: "Manter registro",
    news: "Receba novidades",
    send: "Enviar",
  },
  copyMarker: "Copiar o e-mail",
  next: "Pronto, próximo",
  back: "Voltar",
  choose: "Escolher arquivo",
  reading: "destinos vistos",
  read: "lido",
  received: "recebeu",
  results: { one: "recebeu seu e-mail", many: "receberam seu e-mail" },
  destinations: "{n} destinos",
  exampleTag: "exemplo",
  another: "Outro site",
  groupsLabel: "Destinos",
  groups: {
    received: "Receberam",
    unread: "Não consegui ler",
    own: "O próprio site",
    clean: "Não achei",
  },
  lostOne: "Não consegui ler 1 destino: seu e-mail pode estar lá.",
  lost: "Não consegui ler {n} destinos: seu e-mail pode estar lá.",
  nowhere:
    "Nem o site recebeu. É normal, se você não enviou. Só confira se digitou {marker}.",
  limits: "Vejo só o que saiu do navegador, e só durante a gravação.",
  nobody: "Não achei seu e-mail em outros destinos.",
  andMore: "e mais {n}",
  sendsOne: "1 envio",
  sends: "{n} envios",
  disguised: "em código",
  legible: "legível",
  stages: "Do envio até o e-mail",
  asSent: "Como saiu",
  without: "Sem {layer}",
  bare: "Seu e-mail",
  layers: {
    url: "Escrito do jeito dos endereços da web.",
    escaped: "Com sinais trocados por códigos.",
    base64: "Parece ruído.",
    hex: "Parece só números e letras.",
    gzip: "Saiu compactado.",
    zlib: "Saiu compactado.",
  },
  hashed: "É um código feito do seu e-mail.",
  recognised: "Quem já tem o seu e-mail reconhece você por ele.",
  readable: "Dá para ler direto.",
  notShown: "Não dá para mostrar este trecho.",
  waysLabel: "Formas de envio",
  places: {
    address: "no endereço",
    header: "no cabeçalho",
    body: "no conteúdo",
    message: "em mensagem",
  },
  unread: {
    opaque: {
      name: "conteúdo trancado",
      text: "O conteúdo saiu trancado. Só quem recebeu consegue abrir.",
    },
    cut: {
      name: "grande demais",
      text: "Este envio é grande demais. Li só uma parte.",
    },
    damaged: {
      name: "gravação incompleta",
      text: "O navegador não guardou este envio inteiro.",
    },
  },
  partly: "Outra parte do que foi para cá não deu para ler.",
  cleanText: "Procurei nas formas que conheço e não achei seu e-mail aqui.",
  isOwn: "É do mesmo dono de {site}",
  notOwn: "Não é do dono de {site}",
  copySummary: "Copiar resumo",
  copied: "Copiado. É só colar.",
  fair: "Receber não quer dizer usar mal.",
  summaryTitle: "Quem recebeu o e-mail digitado em {site}",
  problems: {
    "too-large": {
      title: "Gravação grande demais",
      text: "O limite é 256 MB. Grave de novo, só até digitar o e-mail.",
    },
    "not-har": {
      title: "Isso não é uma gravação",
      text: "“{file}” não é um arquivo .har. Baixe pela seta da aba Rede.",
    },
    empty: {
      title: "A gravação está vazia",
      text: "Abra a aba Rede antes de abrir o site.",
    },
    engine: {
      title: "Não consegui ler",
      text: "Atualize o navegador e tente de novo.",
    },
  },
  toastCopied: "E-mail copiado.",
  toastNoCopy: "O navegador não deixou copiar.",
  toastLink: "Link copiado. Abra no computador.",
  toastMoved: "Lista atualizada",
  toastReplaced: "Resultado trocado",
  toastCleared: "Resultado fechado",
  aboutTitle: "Conheça o rastro",
  about: [
    [
      "O que é",
      "Um teste para sites. Ele mostra quais empresas receberam o e-mail que você digitou.",
    ],
    [
      "Por que existe",
      "Alguns sites mandam seu e-mail a outras empresas antes mesmo de você clicar em enviar. Às vezes vai em código, difícil de perceber.",
    ],
    [
      "No que ajuda",
      "Você descobre com um e-mail inventado, antes de usar o seu. Se o site é seu, vê o que ele entrega.",
    ],
  ],
  how: [
    [
      "Desligue a internet",
      "A ferramenta continua funcionando depois de aberta.",
    ],
    ["Abra a aba Rede", "Solte a gravação e veja que nada sai."],
    [
      "Feche a aba",
      "A gravação some. Fica só o e-mail inventado, para o próximo teste.",
    ],
  ],
}
