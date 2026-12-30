/** Which part of a dispatch can carry a value. */
export type Place = "address" | "header" | "body" | "message"

/** One stretch of what left the browser, as the bytes that left. */
export interface Surface {
  readonly place: Place
  /** Name of the header; the other places have only one. */
  readonly name?: string
  readonly bytes: Uint8Array
  /** The recording says it existed, but not what it was, or not entirely. */
  readonly damaged: boolean
}

/** A request, or a socket and what was said through it. */
export interface Dispatch {
  readonly url: string
  readonly method: string
  readonly surfaces: readonly Surface[]
}

/** Everything the browser sent during a visit. */
export interface Recording {
  /** The last page that was open, where the marker was typed. */
  readonly page: string | null
  readonly dispatches: readonly Dispatch[]
}
