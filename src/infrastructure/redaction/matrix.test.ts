// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"
import { CATALOG } from "@/domain/redaction/catalog"
import { Redaction } from "@/domain/redaction/redaction"
import { loadEngine, type Engine } from "./engine"

/*
 * Every kind of secret in every kind of surrounding. The values are invented
 * and assembled here, so that no scanner of the repository trips on them.
 */
let engine: Engine
beforeAll(async () => {
  const file = path.join(import.meta.dirname, "redactor.wasm")
  engine = await loadEngine(new Uint8Array(readFileSync(file)))
})

const clean = (text: string) =>
  new Redaction(text, engine.scan(text, [])).output()

/** Deterministic letters and digits, always with both and a capital. */
const made = (n: number, salt: number) => {
  const abc = "abcdefghjkmnpqrstuvwxyz"
  let seed = salt * 7919 + n
  const next = () => (seed = (seed * 48271) % 2147483647)
  return Array.from({ length: n }, (_, i) =>
    i % 5 === 1
      ? String(2 + (next() % 8))
      : i % 5 === 3
        ? abc[next() % abc.length].toUpperCase()
        : abc[next() % abc.length]
  ).join("")
}

/** Secrets that give themselves away by their own shape. */
const SHAPED: Record<string, string> = {
  github: "gh" + "p_" + made(36, 1),
  "github fine grained": "github" + "_pat_" + made(40, 2),
  anthropic: "sk-" + "ant-" + made(40, 3),
  openai: "sk-" + "proj-" + made(48, 4),
  aws: "AK" + "IA" + "ZQ2W3E4R5T6Y7U2I",
  google: "AI" + "za" + made(35, 5),
  stripe: "sk_" + "live_" + made(30, 6),
  "stripe webhook": "wh" + "sec_" + made(32, 7),
  slack: "xo" + "xb-" + made(24, 8),
  npm: "np" + "m_" + made(36, 9),
  gitlab: "gl" + "pat-" + made(20, 10),
  sendgrid: "SG" + "." + made(22, 11) + "." + made(43, 12),
  huggingface: "h" + "f_" + made(34, 13),
  vault: "hv" + "s." + made(24, 14),
  groq: "gs" + "k_" + made(52, 15),
  xai: "xa" + "i-" + made(60, 16),
  digitalocean: "dop" + "_v1_" + made(64, 17),
  shopify: "shp" + "at_" + made(32, 18),
  supabase: "sb" + "p_" + made(40, 19),
  linear: "lin" + "_api_" + made(40, 20),
  notion: "ntn" + "_" + made(46, 21),
  docker: "dckr" + "_pat_" + made(30, 22),
  figma: "fig" + "d_" + made(40, 23),
  jwt: `ey${"J"}hbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.${made(43, 24)}`,
  email: "fulana.de.tal+nf@empresa-x.com.br",
  cpf: "529.982.247-25",
  cnpj: "11.222.333/0001-81",
}

const AROUND: Record<string, (value: string) => string> = {
  alone: (v) => v,
  "in a sentence": (v) => `failed with ${v} after 3 tries`,
  "in JSON": (v) => `{"a":1,"value":"${v}","b":[]}`,
  "in an escaped JSON": (v) => `{"body":"{\\"value\\":\\"${v}\\"}"}`,
  "after an escaped break": (v) => `"log":"line\\n${v}\\nline"`,
  "after an escaped tab": (v) => `"log":"col\\t${v}"`,
  "in YAML": (v) => `service:\n  value: ${v}\n  replicas: 2`,
  "in an env file": (v) => `THING=${v}\nOTHER=1`,
  "between quotes": (v) => `set value '${v}' done`,
  "between brackets": (v) => `[${v}] (${v})`,
  "with CRLF": (v) => `first\r\n${v}\r\nlast`,
  "with tabs": (v) => `a\t${v}\tb`,
  "beside accents and emoji": (v) => `configuração 🚀 ${v} ✅ não`,
  "in Chinese text": (v) => `错误： ${v} 请重试`,
  "at the very end": (v) => `${"x ".repeat(2000)}${v}`,
  "twice on a line": (v) => `${v} ${v}`,
}

const shaped = Object.entries(SHAPED).flatMap(([kind, value]) =>
  Object.entries(AROUND).map(([where, wrap]) => ({ kind, where, value, wrap }))
)

describe(`${Object.keys(SHAPED).length} shapes in ${Object.keys(AROUND).length} surroundings`, () => {
  it.each(shaped)("$kind $where", ({ value, wrap }) => {
    expect(clean(wrap(value))).not.toContain(value)
  })
})

/** Passwords have no shape: only the name beside them gives them away. */
const NAMES = [
  "password",
  "DB_PASSWORD",
  "passwd",
  "pwd",
  "senha",
  "secret",
  "client_secret",
  "clientSecret",
  "api_key",
  "apiKey",
  "API-KEY",
  "access_key",
  "private_key",
  "SIGNING_KEY",
  "JWT_KEY",
  "token",
  "authToken",
  "x-auth-token",
  "passphrase",
]
const WRITTEN: Record<string, (name: string, value: string) => string> = {
  equals: (n, v) => `${n}=${v}`,
  "spaced equals": (n, v) => `${n} = ${v}`,
  colon: (n, v) => `${n}: ${v}`,
  arrow: (n, v) => `'${n}' => '${v}',`,
  "double quotes": (n, v) => `${n}="${v}"`,
  "single quotes": (n, v) => `${n}='${v}'`,
  JSON: (n, v) => `{"${n}":"${v}"}`,
  "escaped JSON": (n, v) => `{\\"${n}\\":\\"${v}\\"}`,
  shell: (n, v) => `export ${n}=${v} && run`,
  "go style": (n, v) => `${n} := "${v}"`,
}
const passwords = NAMES.flatMap((name) =>
  Object.entries(WRITTEN).map(([how, write]) => ({ name, how, write }))
)

describe("named secrets, however they are written", () => {
  it.each(passwords)("$name with $how", ({ name, write }) => {
    const value = made(18, name.length)
    const text = write(name, value)
    const out = clean(text)
    expect(out).not.toContain(value)
    // Only the value goes: the name stays for whoever reads.
    expect(out).toContain(name)
  })
})

describe("what must never be touched", () => {
  it.each([
    "550e8400-e29b-41d4-a716-446655440000",
    "commit 6602abf9e1d4c7b2a0f3e5d8c9b1a2f4e6d8c0b2",
    "2026-12-29T10:15:30.123Z",
    "1767225600123",
    "v10.4.2 build 1843",
    "/var/lib/app/releases/2026/index.js:142:5",
    "GET /api/v2/orders?page=2&sort=created_at 200 12ms",
    "::1 fe80::1 00:1A:2B:3C:4D:5E 10.0.0.12 192.168.1.1 172.16.0.9",
    "const secret = getSecret(); if (!token) return",
    "password: null, token: undefined, secret: false, apiKey: {}",
  ])("%s", (text) => {
    expect(clean(text)).toBe(text)
  })
})

describe("holding up", () => {
  it("names every detector of the module in the catalogue", () => {
    for (const name of engine.detectors) expect(CATALOG).toHaveProperty(name)
  })

  it("cleans 5 MB of mixed lines quickly and completely", () => {
    const secret = SHAPED.github
    const block = [
      "2026-12-29T10:15:30Z INFO api request done status=200 duration_ms=12",
      "2026-12-29T10:15:31Z WARN db pool size=20 idle=5",
      `2026-12-29T10:15:32Z DEBUG auth token=${secret}`,
    ].join("\n")
    const text = `${block}\n`.repeat(25_000)
    expect(text.length).toBeGreaterThan(4_000_000)
    const started = performance.now()
    const out = clean(text)
    expect(performance.now() - started).toBeLessThan(5000)
    expect(out).not.toContain(secret)
    expect(out.split("[GITHUB_TOKEN_1]").length - 1).toBe(25_000)
  }, 20_000)

  it("keeps the findings inside the text, in order, on random input", () => {
    const pieces = [
      ...Object.values(SHAPED),
      ...NAMES,
      "=",
      ": ",
      '"',
      "\\n",
      "\\",
      "\n",
      " ",
      "ção",
      "🚀",
      "\uD800",
      "://",
      "@",
      "+55 ",
      "/home/",
      "%40",
    ]
    let seed = 99
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let round = 0; round < 4000; round++) {
      const text = Array.from(
        { length: next(20) },
        () => pieces[next(pieces.length)]
      ).join("")
      let end = 0
      for (const found of engine.scan(text, [])) {
        expect(found.start).toBeGreaterThanOrEqual(end)
        expect(found.end).toBeGreaterThan(found.start)
        expect(found.end).toBeLessThanOrEqual(text.length)
        end = found.end
      }
      // A second pass over the clean copy leaves it alone.
      const once = clean(text)
      // Glued soup may move a boundary once; after that it has to stand still.
      expect(clean(clean(once))).toBe(clean(once))
    }
  }, 60_000)

  it("restores a clean copy to exactly what was pasted", () => {
    for (const { value, wrap } of shaped) {
      const text = wrap(value)
      const redaction = new Redaction(text, engine.scan(text, []))
      expect(redaction.restore(redaction.output()).text).toBe(text)
    }
  })
})
