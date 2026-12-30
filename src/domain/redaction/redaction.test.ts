import { describe, expect, it } from "vitest"
import type { Finding } from "./finding"
import { Lines } from "./lines"
import { Redaction } from "./redaction"
import { MAX_LENGTH, parseTerms, sourceProblem } from "./source"

function found(
  source: string,
  value: string,
  detector: string,
  sure = true
): Finding[] {
  const list: Finding[] = []
  for (
    let at = source.indexOf(value);
    at >= 0;
    at = source.indexOf(value, at + value.length)
  ) {
    list.push({ start: at, end: at + value.length, detector, sure })
  }
  return list
}

const sorted = (...lists: Finding[][]) =>
  lists.flat().sort((a, b) => a.start - b.start)

const text = "to=ana@x.com cc=bob@x.com again=ana@x.com pwd=hunter22"
const redaction = new Redaction(
  text,
  sorted(
    found(text, "ana@x.com", "email"),
    found(text, "bob@x.com", "email"),
    found(text, "hunter22", "assigned_secret", false)
  )
)

describe("Redaction", () => {
  it("gives the same value the same marker", () => {
    expect(redaction.output()).toBe(
      "to=[EMAIL_1] cc=[EMAIL_2] again=[EMAIL_1] pwd=[SECRET_1]"
    )
    expect(redaction.totals()).toEqual({ replaced: 3, toCheck: 1 })
    expect(redaction.categories()).toEqual([
      ["email", 2],
      ["password", 1],
    ])
    expect(redaction.entries().map((entry) => entry.count)).toEqual([2, 1, 1])
  })

  it("keeps a value the visitor wants, and numbers the others again", () => {
    const kept = redaction.toggleValue("ana@x.com")
    expect(kept.output()).toBe(
      "to=ana@x.com cc=[EMAIL_1] again=ana@x.com pwd=[SECRET_1]"
    )
    expect(kept.toggleValue("ana@x.com").output()).toBe(redaction.output())
    // Immutable.
    expect(redaction.output()).toContain("[EMAIL_2]")
  })

  it("switches a whole category off", () => {
    const off = redaction.toggleCategory("email")
    expect(off.isOff("email")).toBe(true)
    expect(off.output()).toBe(
      "to=ana@x.com cc=bob@x.com again=ana@x.com pwd=[SECRET_1]"
    )
  })

  it("names markers in the language asked", () => {
    expect(redaction.named({ SECRET: "SEGREDO" }).output()).toContain(
      "pwd=[SEGREDO_1]"
    )
  })

  it("keeps JSON valid when a number is replaced", () => {
    const json = '{"cpf": 41295687364, "list": [41295687364]}'
    const clean = new Redaction(
      json,
      found(json, "41295687364", "cpf_bare")
    ).output()
    expect(JSON.parse(clean)).toEqual({ cpf: "[CPF_1]", list: ["[CPF_1]"] })
  })

  it("leaves a text with nothing found byte by byte", () => {
    const plain = "a\r\nb\tç 中 👍"
    expect(new Redaction(plain, []).output()).toBe(plain)
  })
})

describe("source", () => {
  it("says why a text cannot be cleaned", () => {
    expect(sourceProblem("  \n")).toBe("empty")
    expect(sourceProblem("a".repeat(MAX_LENGTH + 1))).toBe("too-large")
    expect(sourceProblem("PK\u0003\u0004\u0000")).toBe("binary")
    expect(sourceProblem("ok")).toBeNull()
  })

  it("drops terms too short to be safe", () => {
    expect(parseTerms(" acme, a, , internal.example.com ")).toEqual([
      "acme",
      "internal.example.com",
    ])
  })
})

describe("Lines", () => {
  const lines = new Lines("ab\ncd\n\nef")

  it("finds lines and their ranges", () => {
    expect(lines.count).toBe(4)
    expect([0, 1, 2, 3].map((n) => lines.range(n))).toEqual([
      [0, 2],
      [3, 5],
      [6, 6],
      [7, 9],
    ])
    expect([0, 2, 3, 6, 8].map((at) => lines.lineOf(at))).toEqual([
      0, 0, 1, 2, 3,
    ])
  })

  it("finds the first span that reaches a line", () => {
    const spans = [{ end: 2 }, { end: 5 }, { end: 9 }]
    expect(Lines.firstAfter(spans, 0)).toBe(0)
    expect(Lines.firstAfter(spans, 5)).toBe(2)
    expect(Lines.firstAfter(spans, 9)).toBe(3)
  })
})

describe("restoring a reply", () => {
  const source = "user=ana@x.com password=abc123 ana@x.com"
  const redaction = new Redaction(source, [
    { start: 5, end: 14, detector: "email", sure: true },
    { start: 24, end: 30, detector: "assigned_secret", sure: false },
    { start: 31, end: 40, detector: "email", sure: true },
  ])

  it("puts every value back, however markdown wrote the marker", () => {
    const reply = "Reset [EMAIL_1] and rotate \\[SECRET\\_1\\]. [EMAIL_1]"
    const back = redaction.restore(reply)
    expect(back.text).toBe("Reset ana@x.com and rotate abc123. ana@x.com")
    expect(back.restored).toBe(3)
    expect(back.unknown).toEqual([])
  })

  it("leaves what it does not know and says so", () => {
    const back = redaction.restore("see [EMAIL_9] and [1]")
    expect(back.text).toBe("see [EMAIL_9] and [1]")
    expect(back.unknown).toEqual(["[EMAIL_9]"])
  })

  it("does not restore what was kept, which never left", () => {
    const back = redaction.toggleValue("abc123").restore("[SECRET_1]")
    expect(back.restored).toBe(0)
  })
})
