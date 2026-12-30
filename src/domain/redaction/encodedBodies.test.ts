import { describe, expect, it } from "vitest"
import { expandEncodedBodies } from "./encodedBodies"

const base64 = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
const har = (text: string) =>
  JSON.stringify({
    log: { entries: [{ content: { text, encoding: "base64" } }] },
  })

describe("base64 bodies", () => {
  it("turns a textual body back into text, accents included", () => {
    const out = expandEncodedBodies(har(base64('{"nome":"João"}\n')))
    expect(out.decoded).toBe(1)
    expect(JSON.parse(out.text).log.entries[0].content).toEqual({
      text: '{"nome":"João"}\n',
    })
  })

  it.each([
    ["a binary body", har(btoa("\x89PNG\r\n\x1a\n\x00\x00"))],
    ["something that is not base64", har("not base64 !!")],
    ["a truncated file", har(base64("hello")).slice(0, -3)],
    ["a text with no encoded body", '{"text":"aGVsbG8="}'],
  ])("leaves %s as it was", (_, source) => {
    expect(expandEncodedBodies(source)).toEqual({ text: source, decoded: 0 })
  })
})
