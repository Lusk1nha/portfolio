import { describe, expect, it } from "vitest"
import { filterByStack } from "@/domain/projects/filter"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { STACK_ITEMS } from "@/infrastructure/data/stack.data"
import { stackEvidence } from "./evidence"

const names = (list: readonly { name: string }[]) => list.map((p) => p.name)

/** The filter and the stack page must tell the same story. */
describe("stack contract", () => {
  it.each(STACK_ITEMS)("$name: filter and evidence agree", ({ name }) => {
    expect(names(filterByStack(PROJECTS, name))).toEqual(
      stackEvidence(name, PROJECTS)
    )
  })

  it.each(["React", "TypeScript", "PostgreSQL"])(
    "%s reaches work and personal projects",
    (name) => {
      const contexts = filterByStack(PROJECTS, name).map((p) => p.context)
      expect(new Set(contexts)).toEqual(new Set(["professional", "personal"]))
    }
  )
})
