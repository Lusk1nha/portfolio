/*
 * A HAR keeps many bodies in base64, where no rule can see what they carry.
 * They are decoded before the scan, so the clean copy shows them as text.
 */

export interface Expanded {
  readonly text: string
  /** How many bodies were turned back into text. */
  readonly decoded: number
}

const ENCODED = /"encoding"\s*:\s*"base64"/

/** The text behind a base64 string, or `null` for anything that is not text. */
function asText(value: string): string | null {
  try {
    const bytes = Uint8Array.from(atob(value), (c) => c.charCodeAt(0))
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    // Valid UTF-8 can still be a binary file.
    // eslint-disable-next-line no-control-regex
    return /[\u0000-\u0008\u000e-\u001a]/.test(text) ? null : text
  } catch {
    return null
  }
}

/** Images and other binary bodies stay encoded, and so does a broken file. */
export function expandEncodedBodies(source: string): Expanded {
  const untouched = { text: source, decoded: 0 }
  if (!ENCODED.test(source)) return untouched

  let document: unknown
  try {
    document = JSON.parse(source)
  } catch {
    return untouched
  }

  let decoded = 0
  // A list rather than recursion: the depth is whatever the file says.
  const waiting: unknown[] = [document]
  while (waiting.length) {
    const node = waiting.pop()
    if (!node || typeof node !== "object") continue
    const body = node as { encoding?: unknown; text?: unknown }
    if (body.encoding === "base64" && typeof body.text === "string") {
      const text = asText(body.text)
      if (text !== null) {
        body.text = text
        delete body.encoding
        decoded++
      }
    }
    for (const child of Object.values(node)) waiting.push(child)
  }

  return decoded
    ? { text: JSON.stringify(document, null, 2), decoded }
    : untouched
}
