// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"
import { CATALOG } from "@/domain/redaction/catalog"
import { Redaction } from "@/domain/redaction/redaction"
import { loadEngine, type Engine } from "./engine"

let engine: Engine
beforeAll(async () => {
  const file = path.join(import.meta.dirname, "redactor.wasm")
  engine = await loadEngine(new Uint8Array(readFileSync(file)))
})

/** Invented secrets, assembled so no scanner of the repository trips on them. */
const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
const made = (length: number, from = abc) =>
  Array.from({ length }, (_, i) => from[(i * 7 + 3) % from.length]).join("")
const github = "gh" + "p_" + made(36)
const jwt = `ey${"J"}hbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.${made(43)}`

const found = (text: string, terms: string[] = []) =>
  engine
    .scan(text, terms)
    .map((f) => [f.detector, text.slice(f.start, f.end), f.sure])

const only = (text: string) =>
  found(text).map(([detector, value]) => [detector, value])

describe("the engine and the catalog", () => {
  it("know the same detectors", () => {
    expect([...engine.detectors].sort()).toEqual(Object.keys(CATALOG).sort())
  })
})

describe("finds", () => {
  it.each([
    ["github", `token ${github} end.`, github],
    ["github", `gh${"s_"}${made(500)}.`, `gh${"s_"}${made(500)}`],
    [
      "anthropic",
      `k=sk-${"ant-"}api03-${made(40)}`,
      `sk-${"ant-"}api03-${made(40)}`,
    ],
    ["openai", `sk-${"proj-"}${made(64)}`, `sk-${"proj-"}${made(64)}`],
    ["aws", `id AK${"IA"}ABCDEFGHIJKLMNOP`, `AK${"IA"}ABCDEFGHIJKLMNOP`],
    ["google", `AI${"za"}${made(35)}`, `AI${"za"}${made(35)}`],
    ["google", `GOC${"SPX-"}${made(28)}`, `GOC${"SPX-"}${made(28)}`],
    ["stripe", `sk_${"live_"}${made(40)}`, `sk_${"live_"}${made(40)}`],
    ["stripe", `wh${"sec_"}${made(32)}`, `wh${"sec_"}${made(32)}`],
    [
      "slack",
      `xo${"xb-"}1234567890-abcdefghij`,
      `xo${"xb-"}1234567890-abcdefghij`,
    ],
    ["jwt", `jwt: ${jwt}`, jwt],
    ["url_password", "postgres://admin:S3nh4!Forte@db:5432/app", "S3nh4!Forte"],
    [
      "url_parameter",
      "GET /cb?access_token=abc123def456&state=ok",
      "abc123def456",
    ],
    [
      "authorization",
      "Authorization: Bearer opaque-value-123",
      "opaque-value-123",
    ],
    ["authorization", '{"X-Api-Key": "opaque-value-123"}', "opaque-value-123"],
    ["cookie", "Set-Cookie: sid=qwertyuiop; Path=/", "qwertyuiop"],
    ["assigned_secret", "Server=db;Password=Tr0ub4dor;", "Tr0ub4dor"],
    ["assigned_secret", "DB_PASSWORD=hunter2hunter2", "hunter2hunter2"],
    ["quoted_secret", '"client_secret": "a1b2c3d4e5"', "a1b2c3d4e5"],
    ["cpf", "cliente 529.982.247-25.", "529.982.247-25"],
    ["cnpj", "CNPJ 45.723.174/0001-10", "45.723.174/0001-10"],
    ["cnpj", "CNPJ 12.ABC.345/01DE-35", "12.ABC.345/01DE-35"],
    ["cnpj_bare", "cnpj=12ABC34501DE35", "12ABC34501DE35"],
    ["card", "card 4111 1111 1111 1111 ok", "4111 1111 1111 1111"],
    [
      "email",
      "to <maria.teste+x@exemplo.com.br>.",
      "maria.teste+x@exemplo.com.br",
    ],
    ["email", "mailto:ana@exemplo.com", "ana@exemplo.com"],
    ["phone", "tel (11) 98765-4321", "(11) 98765-4321"],
    ["ipv4", "from 203.0.113.45.", "203.0.113.45"],
    ["assigned_secret", "client_secret=a1b2c3d4e5", "a1b2c3d4e5"],
  ])("%s in %s", (detector, text, value) => {
    expect(only(text)).toContainEqual([detector, value])
  })

  it("a private key whole, even when the end was cut off", () => {
    const begin = "-----BEGIN RSA " + "PRIVATE KEY-----"
    const whole = `${begin}\nAAAA\n-----END RSA PRIVATE KEY-----`
    expect(only(`k:\n${whole}\nnext`)).toEqual([["private_key", whole]])
    expect(only(`${begin}\nAAAA`)).toEqual([["private_key", `${begin}\nAAAA`]])
  })

  it("a token in an address as what it is, never as an e-mail", () => {
    const text = `https://bot:${github}@github.com/x/y.git`
    expect(only(text)).toEqual([["github", github]])
    expect(only("https://bot:S3nh4!@github.com/x")).toEqual([
      ["url_password", "S3nh4!"],
    ])
  })

  it("the terms of the visitor, whatever their case", () => {
    expect(found("ACME e São Paulo (a+b)", ["acme", "São", "a+b"])).toEqual([
      ["term", "ACME", true],
      ["term", "São", true],
      ["term", "a+b", true],
    ])
  })
})

describe("leaves alone", () => {
  it.each([
    "commit=6602abf9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6",
    "id=550e8400-e29b-41d4-a716-446655440000",
    "pedido=12345678901 cpf=111.111.111-11",
    "529.982.247-24",
    "45.723.174/0001-11",
    "ABCDEFGHIJKL00",
    "version=10.4.2 build 1.2.3.4.5",
    "host 192.168.0.1 e 10.0.0.1 e 127.0.0.1",
    "password=undefined token: ****** secret=<redacted>",
    "user=[EMAIL_1] password=[SECRET_1]",
    "duration_ms=1843 at 2026-12-29T10:12:01Z",
    "function getToken(): string",
    "sk-test",
  ])("%s", (text) => {
    expect(found(text)).toEqual([])
  })
})

describe("sureness", () => {
  it("is lower for a bare number with no name before it", () => {
    expect(found("52998224725")).toEqual([["cpf_bare", "52998224725", false]])
    expect(found("CPF: 52998224725")).toEqual([
      ["cpf_bare", "52998224725", true],
    ])
  })
})

describe("offsets and broken input", () => {
  it("counts as JavaScript does after accents, emoji and Chinese", () => {
    const text = "olá 👍 中文 ana@exemplo.com 👍 bia@exemplo.com"
    expect(only(text)).toEqual([
      ["email", "ana@exemplo.com"],
      ["email", "bia@exemplo.com"],
    ])
  })

  it.each([
    '{"password": "hunter2hunter',
    "-----BEGIN ",
    "Authorization: Bearer",
    "://:@",
    "a@".repeat(5000),
    "\ud800 lone surrogate ana@exemplo.com",
    "\u0001\u0002\u0003",
    "",
  ])("survives %j", (text) => {
    const findings = engine.scan(text, [])
    expect(() => new Redaction(text, findings).output()).not.toThrow()
  })

  it("stays quick on a long text, and on one made to be slow", () => {
    const line = "INFO worker job=1 status=done user=ana@exemplo.com\n"
    const started = performance.now()
    expect(engine.scan(line.repeat(40_000), [])).toHaveLength(40_000)
    engine.scan("a.".repeat(500_000) + "@", [])
    expect(performance.now() - started).toBeLessThan(4000)
  })
})

describe("leaves no part of a secret behind", () => {
  const clean = (text: string, terms: string[] = []) =>
    new Redaction(text, engine.scan(text, terms)).output()

  it("when a term of the visitor's cuts into it", () => {
    const out = clean(`Authorization: Bearer ${jwt} end`, ["Bearer ey"])
    expect(out).not.toContain(jwt.slice(10))
    expect(out.endsWith(" end")).toBe(true)
  })

  it("when a quoted password has spaces and signs", () => {
    const out = clean('{"password": "correct horse; (battery) staple", "a": 1}')
    expect(out).toBe('{"password": "[SECRET_1]", "a": 1}')
    expect(clean('senha="ab\\"cd efgh" ok')).toBe('senha="[SECRET_1]" ok')
  })

  it("when a term is not plain ASCII or looks like a pattern", () => {
    expect(clean("de João para a.b(c", ["João", "a.b(c"])).toBe(
      "de [TERM_1] para [TERM_2]"
    )
  })
})
