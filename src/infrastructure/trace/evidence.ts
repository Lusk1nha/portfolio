import type { Trail } from "@/domain/trace/trail"

/** Longer than any code; what surrounds it says nothing to the visitor. */
const SHOWN = 96
/** Beyond this, showing the proof would cost more than finding it. */
const LARGEST = 1 << 20

/** The marker in the forms that a browser can work out by itself. */
export interface Fingerprints {
  readonly plain: string
  readonly sha1?: { hex: string; raw: string }
  readonly sha256?: { hex: string; raw: string }
}

const raw = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => String.fromCharCode(byte)).join("")

export async function fingerprintsOf(marker: string): Promise<Fingerprints> {
  const plain = marker.toLowerCase()
  // Absent outside a secure context: then there is a trail, and no excerpt.
  if (!globalThis.crypto?.subtle) return { plain }
  const digest = async (name: string) => {
    const found = await crypto.subtle.digest(
      name,
      new TextEncoder().encode(plain)
    )
    const bytes = new Uint8Array(found)
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    return { hex: hex.join(""), raw: raw(bytes) }
  }
  const [sha1, sha256] = await Promise.all([digest("SHA-1"), digest("SHA-256")])
  return { plain, sha1, sha256 }
}

const shorten = (text: string) =>
  text.length > SHOWN ? `${text.slice(0, SHOWN)}…` : text

const unbase64 = (text: string) => {
  try {
    return atob(text.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, ""))
  } catch {
    return null
  }
}

const unhex = (text: string) =>
  text.length % 2
    ? null
    : text.replace(/../g, (pair) => String.fromCharCode(parseInt(pair, 16)))

/** The stretches that may hide something, and what is under each. */
const TOKENS = {
  base64: [/[\w+/-]{16,}={0,2}/g, unbase64],
  hex: [/(?:[0-9a-f]{2}){16,}/gi, unhex],
} as const

/** How the same text looks before its escapes are undone. */
const WRITTEN = {
  url: [
    encodeURIComponent,
    (text: string) => encodeURIComponent(encodeURIComponent(text)),
  ],
  escaped: [
    (text: string) => text.replaceAll("@", "\\u0040"),
    (text: string) => text.replaceAll("/", "\\/").replaceAll("=", "\\u003d"),
  ],
}

function unescape(text: string) {
  return text
    .replace(/\\u00([0-9a-f]{2})/gi, (_, code) =>
      String.fromCharCode(parseInt(code, 16))
    )
    .replace(/\\(["\\/])/g, "$1")
}

const unurl = (text: string) =>
  text.replace(/%([0-9a-f]{2})/gi, (_, code) =>
    String.fromCharCode(parseInt(code, 16))
  )

/**
 * Walks a trail again, this time keeping what was seen on the way. It gives
 * `null` when it does not arrive, instead of guessing.
 */
function walk(
  text: string,
  steps: Trail,
  known: Fingerprints
): (string | null)[] | null {
  const [step, ...rest] = steps
  switch (step) {
    case "plain": {
      const at = text.toLowerCase().indexOf(known.plain)
      return at < 0 ? null : [text.slice(at, at + known.plain.length)]
    }
    case "sha1":
    case "sha256": {
      const form = known[step]
      if (!form) return null
      const at = text.toLowerCase().indexOf(form.hex)
      if (at >= 0) return [text.slice(at, at + form.hex.length)]
      return text.includes(form.raw) ? [form.hex] : null
    }
    case "base64":
    case "hex": {
      const [shape, undo] = TOKENS[step]
      for (const [token] of text.matchAll(shape)) {
        const under = undo(token)
        const seen = under && walk(under, rest, known)
        if (seen) return [shorten(token), ...seen]
      }
      return null
    }
    case "url":
    case "escaped": {
      const under = walk((step === "url" ? unurl : unescape)(text), rest, known)
      if (!under) return null
      // What was found below, written as it was here.
      const inner = under[0]?.replace(/…$/, "")
      const before = inner
        ? WRITTEN[step]
            .map((write) => write(inner))
            .find((w) => text.includes(w))
        : undefined
      return [before ? shorten(before) : null, ...under]
    }
    // Compressed, or a hash the browser does not work out.
    default:
      return null
  }
}

export function evidence(
  bytes: Uint8Array,
  steps: Trail,
  known: Fingerprints
): (string | null)[] {
  const nothing = steps.map(() => null)
  if (bytes.length > LARGEST) return nothing
  return walk(raw(bytes), steps, known) ?? nothing
}
