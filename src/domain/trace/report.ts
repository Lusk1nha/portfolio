import { siteOf } from "./site"
import type { Finding, TracedDispatch, TracedVisit, Unread } from "./trail"

/** One way in which the marker reached a destination. */
export interface Way extends Finding {
  /** How many dispatches carried it like this. */
  readonly sends: number
}

/** Everything that went to one host. */
export interface Destination {
  readonly host: string
  readonly own: boolean
  /** How many dispatches carried the marker. */
  readonly sends: number
  /** The most used first. */
  readonly ways: readonly Way[]
  /** Why a part of what was sent there could not be read. */
  readonly unread: readonly Unread[]
}

/**
 * What the visitor came to know. A destination is in one group only, and one
 * that could not be read never counts as clean.
 */
export type Group = "received" | "unread" | "own" | "clean"

export const GROUPS: readonly Group[] = ["received", "unread", "own", "clean"]

export function groupOf({ own, ways, unread }: Destination): Group {
  if (own) return "own"
  if (ways.length) return "received"
  return unread.length ? "unread" : "clean"
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}

const sameWay = (a: Finding, b: Finding) =>
  a.place === b.place && a.steps.join() === b.steps.join()

/** Its own findings, with what repeats counted once per dispatch. */
function gather(
  host: string,
  own: boolean,
  dispatches: readonly TracedDispatch[]
): Destination {
  const ways: Way[] = []
  const unread = new Set<Unread>()
  let sends = 0
  for (const { trails, unread: lost } of dispatches) {
    if (trails.length) sends++
    for (const { reason } of lost) unread.add(reason)
    const mine: Finding[] = []
    for (const trail of trails) {
      if (!mine.some((other) => sameWay(other, trail))) mine.push(trail)
    }
    for (const trail of mine) {
      const at = ways.findIndex((way) => sameWay(way, trail))
      if (at < 0) ways.push({ ...trail, sends: 1 })
      else ways[at] = { ...ways[at], sends: ways[at].sends + 1 }
    }
  }
  ways.sort((a, b) => b.sends - a.sends)
  return { host, own, sends, ways, unread: [...unread] }
}

/** Who received the marker, how, and what could not be read. */
export class Report {
  /** The site that was visited, when the recording says it. */
  readonly site: string | null
  readonly destinations: readonly Destination[]
  private readonly visit: TracedVisit
  /** Other sites the visitor said that belong to the one visited. */
  private readonly alsoOwn: ReadonlySet<string>

  constructor(visit: TracedVisit, alsoOwn: ReadonlySet<string> = new Set()) {
    this.visit = visit
    this.alsoOwn = alsoOwn
    const page = visit.page && hostOf(visit.page)
    this.site = page ? siteOf(page) : null

    const sent = new Map<string, TracedDispatch[]>()
    for (const dispatch of visit.dispatches) {
      const host = hostOf(dispatch.url)
      if (!host) continue
      const known = sent.get(host)
      if (known) known.push(dispatch)
      else sent.set(host, [dispatch])
    }
    this.destinations = Array.from(sent, ([host, dispatches]) =>
      gather(host, this.isOwn(host), dispatches)
    ).sort((a, b) => b.sends - a.sends || a.host.localeCompare(b.host))
  }

  private isOwn(host: string) {
    const site = siteOf(host)
    return site === this.site || this.alsoOwn.has(site)
  }

  in(group: Group): readonly Destination[] {
    return this.destinations.filter((found) => groupOf(found) === group)
  }

  /** Nobody received it, not even the site: it may not have been typed. */
  get nowhere(): boolean {
    return this.destinations.every(({ sends }) => sends === 0)
  }

  /** The same visit, with everything under the host's name as the site's own,
   *  or back to a third party. */
  toggleOwn(host: string): Report {
    const own = new Set(this.alsoOwn)
    if (!own.delete(siteOf(host))) own.add(siteOf(host))
    return new Report(this.visit, own)
  }

  /** Said by the visitor, and not by the address. */
  saidOwn(host: string): boolean {
    return this.alsoOwn.has(siteOf(host))
  }
}
