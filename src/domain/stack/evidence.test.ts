import { describe, expect, it } from "vitest"
import { EXPERIENCES } from "@/infrastructure/data/experiences.data"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { STACK_ITEMS } from "@/infrastructure/data/stack.data"
import { THIS_SITE } from "@/infrastructure/data/site.data"
import { stackEvidence } from "./evidence"

describe("stackEvidence", () => {
  it("lists each place once, matching the ways a name is written", () => {
    expect(
      stackEvidence("React", [
        { name: "A", stack: ["React.js"] },
        { name: "A", stack: ["React"] },
        { name: "B", stack: ["React Native"] },
      ])
    ).toEqual(["A"])
  })
})

/** A skill nobody can trace to work does not belong on the site. */
it.each(STACK_ITEMS)("$name is backed by real work", ({ name }) => {
  const places = [
    ...PROJECTS,
    ...EXPERIENCES.map((e) => ({ name: e.company, stack: e.stack })),
    THIS_SITE,
  ]
  expect(stackEvidence(name, places)).not.toEqual([])
})
