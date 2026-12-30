// @vitest-environment node
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import { deflateSync, gzipSync } from "node:zlib"
import { beforeAll, describe, expect, it } from "vitest"
import { STEPS, type TracedDispatch } from "@/domain/trace/trail"
import { loadEngine, type Engine } from "./engine"
import { readHar } from "./har"
import { traceRecording } from "./traceRecording"

const MARKER = "marca-7f3k9q@example.com"
const here = (file: string) => path.join(import.meta.dirname, file)

let engine: Engine
beforeAll(async () => {
  engine = await loadEngine(new Uint8Array(readFileSync(here("tracer.wasm"))))
})

const trace = (input: string | Uint8Array) =>
  engine.trace(Buffer.from(input as string), MARKER)
const paths = (input: string | Uint8Array) =>
  trace(input).trails.map((trail) => trail.join(" > "))
const hash = (name: string, value = MARKER) =>
  createHash(name).update(value).digest()
const base64 = (value: string | Uint8Array) =>
  Buffer.from(value as string).toString("base64")

let drawn = 0
/** Noise that is the same in every run. */
const noise = (length: number) => {
  const blocks = Array.from({ length: Math.ceil(length / 32) }, () =>
    hash("sha256", `noise ${drawn++}`)
  )
  return Buffer.concat(blocks).subarray(0, length)
}

it("the module and the domain know the same steps", () => {
  expect([...engine.steps]).toEqual(Object.keys(STEPS))
})

/*
 * Written by the developer tools of Chrome 159 while a page sent the marker, one
 * way per address, to another one on the same machine. Trimmed to what is read.
 */
describe("a recording made by Chrome", () => {
  let found: Map<string, TracedDispatch>
  beforeAll(() => {
    const recording = readHar(
      readFileSync(here("fixtures/chrome-159.har"), "utf8")
    )!
    found = new Map(
      traceRecording(recording, MARKER, engine).dispatches.map((sent) => [
        new URL(sent.url).pathname.slice(1),
        sent,
      ])
    )
  })

  it.each([
    ["texto", "body plain"],
    ["url", "address url > plain"],
    ["base64", "body base64 > plain"],
    ["sha256", "body sha256"],
    ["sha256-base64", "body base64 > sha256"],
    ["gzip", "body gzip > plain"],
    ["gzip-base64", "body base64 > gzip > plain"],
    ["beacon", "body plain"],
    ["keepalive", "body plain"],
    ["worker", "body plain"],
    ["formulario", "body url > plain"],
    ["blob-multipart", "body plain"],
    ["arquivo-multipart", "body plain"],
    ["arquivo-puro", "body plain"],
    ["acentos", "body plain"],
  ])("%s: %s, and nothing left unread", (address, expected) => {
    const { trails, unread } = found.get(address)!
    expect(trails.map((t) => `${t.place} ${t.steps.join(" > ")}`)).toEqual([
      expected,
    ])
    expect(unread).toEqual([])
  })

  it("finds it in both kinds of socket message", () => {
    expect(found.get("socket")!.trails).toMatchObject([
      { place: "message", steps: ["plain"] },
      { place: "message", steps: ["plain"] },
    ])
  })

  it("says that an image sent by a form was damaged by the recording", () => {
    const { trails, unread } = found.get("imagem")!
    expect(trails).toHaveLength(1)
    expect(unread).toEqual([{ place: "body", reason: "damaged" }])
  })

  it("says that it could not read what was encrypted", () => {
    const { trails, unread } = found.get("cifrado")!
    expect(trails).toEqual([])
    expect(unread).toEqual([{ place: "body", reason: "opaque" }])
  })

  it("has nothing to say about an innocent request", () => {
    expect(found.get("inocente")).toMatchObject({ trails: [], unread: [] })
  })
})

describe("takes the layers off", () => {
  const json = JSON.stringify({ user: { email: MARKER } })
  it.each<[string, string | Uint8Array, string]>([
    ["capitals", MARKER.toUpperCase(), "plain"],
    [
      "twice url",
      `u=${encodeURIComponent(encodeURIComponent(json))}`,
      "url > url > plain",
    ],
    [
      "json in json",
      '{"a":"{\\"e\\":\\"marca-7f3k9q\\u0040example.com\\"}"}',
      "escaped > plain",
    ],
    [
      "base64 without padding",
      `d=${base64(json).replace(/=+$/, "")}&v=1`,
      "base64 > plain",
    ],
    [
      "base64 for addresses",
      `/p/${Buffer.from(`ÿþ?${json}`).toString("base64url")}`,
      "base64 > plain",
    ],
    ["base64 glued to a word", `v1${base64(json)}`, "base64 > plain"],
    ["base64 of base64", base64(base64(json)), "base64 > base64 > plain"],
    [
      "url over base64",
      encodeURIComponent(`${base64(`${json}>>`)}`),
      "base64 > plain",
    ],
    ["hex", Buffer.from(json).toString("hex"), "hex > plain"],
    ["zlib", deflateSync(json), "zlib > plain"],
    ["zlib in base64", base64(deflateSync(json)), "base64 > zlib > plain"],
    [
      "gzip with a file name",
      Buffer.concat([
        Buffer.from([0x1f, 0x8b, 8, 8, 0, 0, 0, 0, 0, 3]),
        Buffer.from("a.json\0"),
        gzipSync(json).subarray(10),
      ]),
      "gzip > plain",
    ],
    [
      "gzip after a header",
      Buffer.concat([Buffer.from("--x\r\n\r\n"), gzipSync(json)]),
      "gzip > plain",
    ],
    ["md5", `em=${hash("md5").toString("hex")}`, "md5"],
    ["sha1 in capitals", hash("sha1").toString("hex").toUpperCase(), "sha1"],
    ["raw sha256", hash("sha256"), "sha256"],
    ["md5 in base64", `{"h":"${base64(hash("md5"))}"}`, "base64 > md5"],
    [
      "a hash in gzip in base64",
      base64(gzipSync(hash("sha256").toString("hex"))),
      "base64 > gzip > sha256",
    ],
  ])("%s", (_, input, expected) => {
    expect(paths(input)).toEqual([expected])
  })

  it("tells the address and its hash apart, in the same place", () => {
    const both = `${MARKER}&h=${hash("sha256").toString("hex")}`
    expect(paths(both)).toEqual(["plain", "sha256"])
  })
})

describe("does not claim more than it knows", () => {
  it.each([
    ["another address", "marca-7f3k9@example.com"],
    ["the hash of another address", hash("sha256", "a@b.c").toString("hex")],
    ["half of a hash", hash("sha256").toString("hex").slice(0, 40)],
  ])("%s is not the marker", (_, input) => {
    expect(paths(input)).toEqual([])
  })

  it.each<[string, string | Uint8Array]>([
    ["random bytes", noise(300)],
    ["random bytes in base64", base64(noise(300))],
    ["random bytes in gzip", gzipSync(noise(300))],
    [
      "encrypted bytes with a stray %41",
      Buffer.concat([noise(300), Buffer.from("%41")]),
    ],
  ])("%s are opaque", (_, input) => {
    expect(trace(input)).toEqual({ trails: [], unread: "opaque" })
  })

  it.each([
    [
      "an address",
      "https://loja.example/produtos/Tenis-Azul-42/avaliacoes-de-clientes?pagina=2",
    ],
    [
      "a text with a session number",
      `{"sid":"${noise(16).toString("hex")}","text":"${"bom dia ".repeat(20)}"}`,
    ],
    ["nothing", ""],
  ])("%s is read", (_, input) => {
    expect(trace(input)).toEqual({ trails: [], unread: null })
  })

  it("does not spoil a compressed content that has an escape by chance", () => {
    const events = Array.from({ length: 40 }, () => {
      const id = noise(3000).toString("base64")
      return gzipSync(JSON.stringify({ id, note: "olá" }))
    })
    // Without these by chance the test would prove nothing.
    expect(events.some((e) => /\\[nrt"'/\\]/.test(e.toString("latin1")))).toBe(
      true
    )
    for (const event of events) expect(trace(event).unread).not.toBe("cut")
  })

  it("takes an identifier in an address for what it is", () => {
    const id = noise(32).toString("base64url")
    expect(trace(`https://t.example/?${id}`).unread).toBeNull()
  })

  it("finds an escaped marker next to binary data", () => {
    const form = Buffer.concat([
      noise(300),
      Buffer.from(encodeURIComponent(MARKER)),
      noise(300),
    ])
    expect(paths(form)).toEqual(["url > plain"])
  })

  it("says so when a compressed content is broken, and uses what came out", () => {
    const text = `${MARKER} ${noise(4000).toString("hex")}`
    const broken = gzipSync(text).subarray(0, 2000)
    expect(trace(broken)).toEqual({
      trails: [["gzip", "plain"]],
      unread: "cut",
    })
  })

  it("stops at a content made to grow without end", () => {
    const bomb = gzipSync(Buffer.alloc(200 << 20))
    expect(trace(gzipSync(bomb)).unread).toBe("cut")
  })

  it("survives whatever comes, and still works after it", () => {
    const seeds = [
      gzipSync(MARKER),
      deflateSync(MARKER),
      Buffer.from("\\u00%4\\x"),
    ]
    for (let i = 0; i < 3000; i++) {
      const input = Buffer.concat([seeds[i % 3], noise(i % 60)])
      input[noise(1)[0] % input.length] = noise(1)[0]
      trace(input.subarray(0, 1 + (i % input.length)))
    }
    expect(paths(MARKER)).toEqual(["plain"])
  })
})

describe("the recording", () => {
  const har = (...entries: unknown[]) =>
    readHar(JSON.stringify({ log: { entries } }))
  const request = (more: object) => ({
    request: {
      method: "POST",
      url: "https://a.example/",
      headers: [],
      ...more,
    },
  })

  it.each(["", "not json", "null", "[]", '{"log":{}}'])(
    "%j is not one",
    (text) => expect(readHar(text)).toBeNull()
  )

  it("leaves out what never touched the network", () => {
    expect(
      har(
        request({ url: "data:text/plain,a" }),
        request({ url: "chrome-extension://a/b" }),
        {}
      )
    ).toEqual({ page: null, dispatches: [] })
  })

  it("knows that a body existed, even when it was not kept", () => {
    const sent = har(
      request({ bodySize: 12 }),
      request({ headers: [{ name: "Content-Length", value: "12" }] }),
      request({ bodySize: -1 })
    )!
    const traced = traceRecording(sent, MARKER, engine).dispatches
    expect(traced.map((t) => t.unread.map((u) => u.reason))).toEqual([
      ["damaged"],
      ["damaged"],
      [],
    ])
  })

  it("reads a form that was kept only as fields, and names the header", () => {
    const { dispatches } = traceRecording(
      har(
        request({
          headers: [
            { name: "Referer", value: `https://b.example/?e=${MARKER}` },
          ],
          postData: { params: [{ name: "e", value: MARKER }] },
        })
      )!,
      MARKER,
      engine
    )
    expect(dispatches[0].trails).toMatchObject([
      { place: "header", name: "Referer", steps: ["plain"] },
      { place: "body", steps: ["plain"] },
    ])
  })

  it("reads the rest when an entry makes no sense", () => {
    const odd = { headers: "x", postData: "y", method: 3 }
    const read = har(
      null,
      { request: null },
      request({ ...odd, url: "https://b.example/" }),
      request({ headers: [null, { name: 1, value: 2 }] })
    )!
    expect(read.dispatches.map(({ url }) => url)).toEqual([
      "https://b.example/",
      "https://a.example/",
    ])
  })

  it("says which page was open last", () => {
    const page = (log: object) => readHar(JSON.stringify({ log }))!.page
    const entry = (url: string, pageref: string) => ({
      ...request({ url }),
      pageref,
    })
    const entries = [
      entry("https://a.example/", "1"),
      entry("https://b.example/", "2"),
    ]
    expect(
      page({ entries, pages: [{ id: "2", title: "https://shop.example/x" }] })
    ).toBe("https://shop.example/x")
    // Firefox writes the name of the page there, and not its address.
    expect(page({ entries, pages: [{ id: "2", title: "Shop" }] })).toBe(
      "https://b.example/"
    )
    expect(page({ entries })).toBe("https://a.example/")
  })
})
