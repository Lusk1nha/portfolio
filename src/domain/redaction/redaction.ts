import { CATALOG, type MarkerNames } from "./catalog"
import type { Category, Finding } from "./finding"

/** A finding as it stands now: replaced by `marker`, or kept when `null`. */
export interface Span extends Finding {
  readonly category: Category
  readonly value: string
  readonly marker: string | null
}

/** One distinct value, however many times it appears. */
export interface Entry {
  readonly first: number
  readonly span: Span
  readonly count: number
}

interface Choices {
  readonly off: ReadonlySet<Category>
  readonly kept: ReadonlySet<string>
  readonly names: MarkerNames
}

const NONE: Choices = { off: new Set(), kept: new Set(), names: {} }

const toggled = <T>(set: ReadonlySet<T>, item: T): ReadonlySet<T> => {
  const next = new Set(set)
  if (!next.delete(item)) next.add(item)
  return next
}

/** A bare number that is a JSON value has to stay valid once replaced. */
function isJsonNumber(source: string, { start }: Finding, value: string) {
  return (
    /^\d+$/.test(value) &&
    /[:[,]\s*$/.test(source.slice(Math.max(0, start - 16), start))
  )
}

/** A reply with its markers turned back into what they stood for. */
export interface Restored {
  readonly parts: readonly { readonly text: string; readonly real: boolean }[]
  readonly text: string
  readonly restored: number
  /** Markers that this text never had. */
  readonly unknown: readonly string[]
}

/** `[EMAIL_1]`, also as markdown writes it: `\[EMAIL\_1\]`. */
const MARKER = /\\?\[([\p{Lu}\p{Lo}\\_]+_\d+)\\?\]/gu

/**
 * A text, what was found in it and what the visitor chose to do about it.
 * Immutable: every choice answers a new one.
 */
export class Redaction {
  readonly spans: readonly Span[]
  readonly source: string
  private readonly findings: readonly Finding[]
  private readonly choices: Choices

  /** `findings` come sorted and without overlaps, as the scanner gives them. */
  constructor(
    source: string,
    findings: readonly Finding[],
    choices: Choices = NONE
  ) {
    this.source = source
    this.findings = findings
    this.choices = choices

    const json = /^\s*[[{]/.test(source)
    const markers = new Map<string, string>()
    const totals = new Map<string, number>()
    this.spans = findings.map((finding) => {
      const detector = CATALOG[finding.detector]
      const value = source.slice(finding.start, finding.end)
      const base = { ...finding, category: detector.category, value }
      if (choices.off.has(detector.category) || choices.kept.has(value)) {
        return { ...base, marker: null }
      }
      const name = choices.names[detector.marker] ?? detector.marker
      // The same value gets the same marker, so whoever reads can follow it.
      const key = `${name}\n${value}`
      let marker = markers.get(key)
      if (!marker) {
        const n = (totals.get(name) ?? 0) + 1
        totals.set(name, n)
        marker = `[${name}_${n}]`
        markers.set(key, marker)
      }
      const quoted = json && isJsonNumber(source, finding, value)
      return { ...base, marker: quoted ? `"${marker}"` : marker }
    })
  }

  private with(change: Partial<Choices>) {
    return new Redaction(this.source, this.findings, {
      ...this.choices,
      ...change,
    })
  }

  toggleValue(value: string) {
    return this.with({ kept: toggled(this.choices.kept, value) })
  }

  toggleCategory(category: Category) {
    return this.with({ off: toggled(this.choices.off, category) })
  }

  named(names: MarkerNames) {
    return this.with({ names })
  }

  /** The same text scanned again, with what was already chosen. */
  following(previous: Redaction) {
    return this.with(previous.choices)
  }

  /** The way back, for the answer of whoever only saw the markers. */
  restore(reply: string): Restored {
    const values = new Map<string, string>()
    for (const { marker, value } of this.spans) {
      if (marker) values.set(marker.replaceAll('"', ""), value)
    }
    const parts: { text: string; real: boolean }[] = []
    const unknown = new Set<string>()
    let at = 0
    let restored = 0
    for (const match of reply.matchAll(MARKER)) {
      const marker = `[${match[1].replaceAll("\\", "")}]`
      const value = values.get(marker)
      if (value === undefined) {
        unknown.add(marker)
        continue
      }
      parts.push({ text: reply.slice(at, match.index), real: false })
      parts.push({ text: value, real: true })
      at = match.index + match[0].length
      restored++
    }
    parts.push({ text: reply.slice(at), real: false })
    const text = parts.map((part) => part.text).join("")
    return { parts, text, restored, unknown: [...unknown] }
  }

  isOff(category: Category) {
    return this.choices.off.has(category)
  }

  /** The text that is safe to paste, as far as the rules know. */
  output() {
    let out = ""
    let at = 0
    for (const span of this.spans) {
      if (!span.marker) continue
      out += this.source.slice(at, span.start) + span.marker
      at = span.end
    }
    return out + this.source.slice(at)
  }

  entries(): Entry[] {
    const byValue = new Map<string, Entry>()
    this.spans.forEach((span, i) => {
      const key = `${span.category}\n${span.value}`
      const seen = byValue.get(key)
      byValue.set(key, {
        first: seen?.first ?? i,
        span: seen?.span ?? span,
        count: (seen?.count ?? 0) + 1,
      })
    })
    return [...byValue.values()]
  }

  /** Distinct values per category, replaced or not. */
  categories(): [Category, number][] {
    const values = new Map<Category, Set<string>>()
    for (const { category, value } of this.spans) {
      values.set(category, (values.get(category) ?? new Set()).add(value))
    }
    return [...values].map(([category, set]) => [category, set.size])
  }

  /** How many distinct markers are in the output, and how many to check. */
  totals() {
    const replaced = this.spans.filter((span) => span.marker)
    return {
      replaced: new Set(replaced.map((span) => span.marker)).size,
      toCheck: new Set(
        replaced.filter((span) => !span.sure).map((span) => span.marker)
      ).size,
    }
  }
}
