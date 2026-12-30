import type { Dispatch, Recording, Surface } from "@/domain/trace/recording"

/*
 * Only what is read here, and all of it optional: the format is a convention,
 * and each browser writes it its own way.
 */
interface Pair {
  name?: string
  value?: string
}

interface Entry {
  request?: {
    method?: string
    url?: string
    headers?: Pair[]
    bodySize?: number
    postData?: { text?: string; params?: Pair[] }
  }
  /** Chrome's own. An opcode of 2 means that the data is in base64. */
  _webSocketMessages?: { type?: string; opcode?: number; data?: string }[]
}

/** One odd entry must not take the others down with it. */
const listOf = <T>(value: T[] | undefined): T[] =>
  Array.isArray(value) ? value.filter(Boolean) : []

const textOf = (value: unknown) => (typeof value === "string" ? value : "")

const encoder = new TextEncoder()

/** Bytes that were not text, written one per character. */
// eslint-disable-next-line no-control-regex
const BINARY = /^(?=[^]*[\u0000-\u0008\u000e-\u001f])[\u0000-\u00ff]*$/

const oneByOne = (text: string) =>
  Uint8Array.from(text, (character) => character.charCodeAt(0))

const bytesOf = (text: string) =>
  BINARY.test(text) ? oneByOne(text) : encoder.encode(text)

function surface(place: Surface["place"], text: string, name?: string) {
  // The browser had bytes that it could not write, and wrote this instead.
  const damaged = text.includes("\ufffd")
  return { place, name, bytes: bytesOf(text), damaged }
}

function body({ headers, bodySize = 0, postData }: Entry["request"] & {}) {
  const text =
    textOf(postData?.text) ||
    listOf(postData?.params)
      .map((p) => `${p.name}=${p.value ?? ""}`)
      .join("&")
  if (text) return [surface("body", text)]
  const length = listOf(headers).find(
    ({ name }) => textOf(name).toLowerCase() === "content-length"
  )
  const existed = bodySize > 0 || Number(length?.value) > 0
  return existed
    ? [{ place: "body" as const, bytes: new Uint8Array(), damaged: true }]
    : []
}

function message(opcode: number | undefined, data: string): Surface {
  if (opcode !== 2) return surface("message", data)
  try {
    return { place: "message", bytes: oneByOne(atob(data)), damaged: false }
  } catch {
    return { ...surface("message", data), damaged: true }
  }
}

function dispatch(entry: Entry): Dispatch | null {
  const request = entry.request
  // Extensions and images written inside the page never touch the network.
  if (!request?.url || !/^(https?|wss?):/i.test(request.url)) return null
  const { url, method = "GET" } = request
  const headers = listOf(request.headers)
  const messages = listOf(entry._webSocketMessages)
  return {
    url,
    method,
    surfaces: [
      surface("address", url),
      ...headers
        // `:path` and its kind repeat the address.
        .filter(
          ({ name, value }) => textOf(value) && !textOf(name).startsWith(":")
        )
        .map(({ name, value }) => surface("header", value!, name)),
      ...body(request),
      ...messages
        .filter(({ type, data }) => type === "send" && textOf(data))
        .map(({ opcode, data }) => message(opcode, data!)),
    ],
  }
}

interface Page {
  id?: string
  title?: string
}

/** Chrome writes the address as the title; the others, only the title. */
function lastPage(pages: Page[], entries: (Entry & { pageref?: string })[]) {
  const page = pages.at(-1)
  if (page?.title && /^https?:/i.test(page.title)) return page.title
  const first = entries.find(
    ({ request, pageref }) =>
      /^https?:/i.test(request?.url ?? "") && (!page || pageref === page.id)
  )
  return first?.request?.url ?? null
}

/** What a HAR file says that was sent, or `null` when it is not one. */
export function readHar(text: string): Recording | null {
  let log: { entries?: Entry[]; pages?: Page[] } | undefined
  try {
    log = JSON.parse(text)?.log
  } catch {
    return null
  }
  if (!Array.isArray(log?.entries)) return null
  const pages = listOf(log.pages)
  const entries = listOf(log.entries)
  return {
    page: lastPage(pages, entries),
    dispatches: entries.map(dispatch).filter((found) => found !== null),
  }
}
