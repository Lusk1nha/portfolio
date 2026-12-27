import { describe, expect, it } from "vitest"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { neighbours } from "./neighbours"

describe("neighbours", () => {
  it.each(PROJECTS)("$slug never points to itself", ({ slug }) => {
    // Copies, as a second read of the catalogue would give.
    const found = neighbours(
      PROJECTS.map((p) => ({ ...p })),
      slug
    )!
    expect(found.previous.slug).not.toBe(slug)
    expect(found.next.slug).not.toBe(slug)
  })

  it("visits every case before coming back", () => {
    const seen = new Set<string>()
    let slug: string = PROJECTS[0].slug
    PROJECTS.forEach(() => {
      seen.add(slug)
      slug = neighbours(PROJECTS, slug)!.next.slug
    })
    expect(seen.size).toBe(PROJECTS.length)
  })

  it("offers nothing for an unknown or lonely case", () => {
    expect(neighbours(PROJECTS, "nope")).toBeNull()
    expect(neighbours([PROJECTS[0]], PROJECTS[0].slug)).toBeNull()
  })
})
