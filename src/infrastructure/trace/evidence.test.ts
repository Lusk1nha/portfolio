// @vitest-environment node
import { createHash } from "node:crypto"
import { gzipSync } from "node:zlib"
import { beforeAll, describe, expect, it } from "vitest"
import type { Trail } from "@/domain/trace/trail"
import { evidence, fingerprintsOf, type Fingerprints } from "./evidence"

const MARKER = "rastro-m4x7qkt2wd@example.com"
const digest = createHash("sha256").update(MARKER).digest()
const HEX = digest.toString("hex")

let known: Fingerprints
beforeAll(async () => {
  known = await fingerprintsOf(MARKER)
})
const seen = (text: string | Uint8Array, ...steps: Trail) =>
  evidence(Buffer.from(text as string), steps, known)

describe("what was seen on the way to the marker", () => {
  it("shows a hash as it was written", () => {
    expect(seen(`em=${HEX}&x=1`, "sha256")).toEqual([HEX])
    expect(seen(`em=${HEX.toUpperCase()}`, "sha256")).toEqual([
      HEX.toUpperCase(),
    ])
  })

  it("shows every layer, from the outside in", () => {
    const code = digest.toString("base64url")
    expect(seen(`https://a.example/?u=${code}`, "base64", "sha256")).toEqual([
      code,
      HEX,
    ])
    const written = encodeURIComponent(digest.toString("base64"))
    expect(
      seen(`https://a.example/?u=${written}`, "url", "base64", "sha256")
    ).toEqual([written, digest.toString("base64"), HEX])
  })

  it("shows an address with its escapes", () => {
    expect(seen(`e=${encodeURIComponent(MARKER)}`, "url", "plain")[0]).toBe(
      encodeURIComponent(MARKER)
    )
  })

  it("cuts what is long, and says so", () => {
    const long = Buffer.from("a".repeat(300) + MARKER).toString("base64")
    const [code, marker] = seen(`d=${long}`, "base64", "plain")
    expect(code).toMatch(/…$/)
    expect(code!.length).toBeLessThan(110)
    expect(marker).toBe(MARKER)
  })

  it("never makes up what it cannot show", () => {
    expect(seen(gzipSync(MARKER), "gzip", "plain")).toEqual([null, null])
    expect(seen("nothing here", "sha256")).toEqual([null])
    expect(seen("x".repeat(2 << 20) + MARKER, "plain")).toEqual([null])
  })
})
