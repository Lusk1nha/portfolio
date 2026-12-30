import { describe, expect, it } from "vitest"
import { createMarker, isMarker } from "./marker"
import { Report } from "./report"
import { siteOf } from "./site"
import type { TracedDispatch, Trail, Unread } from "./trail"

const sent = (
  url: string,
  trails: Trail[] = [],
  unread: Unread[] = []
): TracedDispatch => ({
  url,
  method: "GET",
  trails: trails.map((steps) => ({ place: "address", steps, seen: [] })),
  unread: unread.map((reason) => ({ place: "body", reason })),
})
const report = (...dispatches: TracedDispatch[]) =>
  new Report({ page: "https://www.loja.com.br/x", dispatches })
const hosts = (list: readonly { host: string }[]) => list.map((d) => d.host)

describe("the marker", () => {
  it("is an address that nobody has, told apart from any other", () => {
    const marker = createMarker((n) => new Uint8Array(n).fill(200))
    expect(isMarker(marker)).toBe(true)
    expect(isMarker("ana@example.com")).toBe(false)
  })
})

describe("whose a host is", () => {
  it.each([
    ["www.loja.com.br", "loja.com.br"],
    ["a.b.shop.co.uk", "shop.co.uk"],
    ["ads.example", "ads.example"],
    ["www.google.com", "google.com"],
    ["t.co", "t.co"],
    ["www.app.co", "app.co"],
    ["api.blog.io", "blog.io"],
    ["www.silva.adv.br", "silva.adv.br"],
    ["localhost", "localhost"],
    ["one.vercel.app", "one.vercel.app"],
    ["x.s3.sa-east-1.amazonaws.com", "x.s3.sa-east-1.amazonaws.com"],
    ["127.0.0.1", "127.0.0.1"],
  ])("%s belongs to %s", (host, site) => expect(siteOf(host)).toBe(site))
})

describe("the report", () => {
  it("puts each destination in one group", () => {
    const found = report(
      sent("https://api.loja.com.br/", [["plain"]]),
      sent("https://ads.example/", [["sha256"]], ["opaque"]),
      sent("https://closed.example/", [], ["opaque"]),
      sent("https://fonts.example/")
    )
    expect(hosts(found.in("own"))).toEqual(["api.loja.com.br"])
    expect(hosts(found.in("received"))).toEqual(["ads.example"])
    expect(hosts(found.in("unread"))).toEqual(["closed.example"])
    expect(hosts(found.in("clean"))).toEqual(["fonts.example"])
    expect(found.nowhere).toBe(false)
  })

  it("counts dispatches, and not how often one repeats it", () => {
    const [ads] = report(
      sent("https://ads.example/1", [["sha256"], ["sha256"]]),
      sent("https://ads.example/2", [["sha256"], ["plain"]])
    ).in("received")
    expect(ads.sends).toBe(2)
    expect(ads.ways.map((w) => [w.steps.join(), w.sends])).toEqual([
      ["sha256", 2],
      ["plain", 1],
    ])
  })

  it("lets the visitor say that a host is the site's, and take it back", () => {
    const first = report(
      sent("https://loja.com.br/"),
      sent("https://api.loja-cdn.com/", [["plain"]])
    )
    const second = first.toggleOwn("api.loja-cdn.com")
    expect(second.in("received")).toEqual([])
    expect(second.saidOwn("api.loja-cdn.com")).toBe(true)
    expect(second.toggleOwn("api.loja-cdn.com").in("received")).toHaveLength(1)
  })

  it("knows when the marker went nowhere", () => {
    expect(report(sent("https://loja.com.br/")).nowhere).toBe(true)
  })
})
