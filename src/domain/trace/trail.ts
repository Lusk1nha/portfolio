import type { Place } from "./recording"

/**
 * What a step says about the value: it was under a disguise that can be undone,
 * or this is the form it had under them all.
 */
export type StepKind = "layer" | "form"

/**
 * Every step of `wasm/tracer` has its line here, and a test keeps the two lists
 * equal.
 */
export const STEPS = {
  url: "layer",
  escaped: "layer",
  base64: "layer",
  hex: "layer",
  gzip: "layer",
  zlib: "layer",
  plain: "form",
  md5: "form",
  sha1: "form",
  sha256: "form",
} as const satisfies Record<string, StepKind>

export type Step = keyof typeof STEPS

/** From the outside in: the layers, and last the form of the marker. */
export type Trail = readonly Step[]

/**
 * Why the absence of a trail proves nothing: the content is encrypted or in an
 * unknown format, a part was not looked at, or the recording lost it.
 */
export type Unread = "opaque" | "cut" | "damaged"

/** What was found in one stretch of bytes. */
export interface Reading {
  readonly trails: readonly Trail[]
  readonly unread: Unread | null
}

interface Spot {
  readonly place: Place
  readonly name?: string
}

/** The marker in one place, and the way it was written there. */
export interface Finding extends Spot {
  readonly steps: Trail
  /**
   * What was really there before each step was undone, shortened; `null` where
   * it could not be shown. Never made up: the visitor takes it as the proof.
   */
  readonly seen: readonly (string | null)[]
}

/** A dispatch after the search. */
export interface TracedDispatch {
  readonly url: string
  readonly method: string
  readonly trails: readonly Finding[]
  readonly unread: readonly (Spot & { readonly reason: Unread })[]
}

/** A whole visit after the search. */
export interface TracedVisit {
  readonly page: string | null
  readonly dispatches: readonly TracedDispatch[]
}
