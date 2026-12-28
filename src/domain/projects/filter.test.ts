import { describe, expect, it } from "vitest"
import { filterByStack, stackSlug, topStacks } from "./filter"

const projects = [
  { name: "a", stack: ["NestJS", "React"] },
  { name: "b", stack: ["Rust", "React"] },
  { name: "c", stack: ["MongoDB Atlas Search"] },
]

const names = (query: string | null) =>
  filterByStack(projects, query).map((p) => p.name)

describe("project filter", () => {
  it("keeps everything without a query", () => {
    expect(names(null)).toEqual(["a", "b", "c"])
    expect(names("")).toEqual(["a", "b", "c"])
  })

  it("matches the start of a technology, ignoring case and punctuation", () => {
    expect(names("nest")).toEqual(["a"])
    expect(names("REACT")).toEqual(["a", "b"])
    expect(names("mongodb-atlas")).toEqual(["c"])
  })

  it("returns nothing for an unknown technology", () => {
    expect(names("cobol")).toEqual([])
  })

  it("writes a technology as a URL-safe slug", () => {
    expect(stackSlug("Node.js")).toBe("nodejs")
    expect(stackSlug("MongoDB Atlas Search")).toBe("mongodb-atlas-search")
  })

  it("lists the most used technologies first", () => {
    expect(topStacks(projects, 2)).toEqual(["React", "NestJS"])
  })
})
