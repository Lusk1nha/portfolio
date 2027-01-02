import { describe, it, expect, vi, afterEach } from "vitest"
import { getYearsOfExperience, getYearsLabel } from "./YearsOfExperience"

describe("getYearsOfExperience", () => {
  afterEach(() => vi.useRealTimers())

  it("returns 0 before the first anniversary", () => {
    vi.setSystemTime(new Date(2021, 8, 1))
    expect(getYearsOfExperience()).toBe(0)
  })

  it("returns the full year count after anniversary month/day", () => {
    vi.setSystemTime(new Date(2022, 8, 1))
    expect(getYearsOfExperience()).toBe(1)
  })

  it("does not count the year if anniversary has not passed yet", () => {
    vi.setSystemTime(new Date(2022, 7, 31))
    expect(getYearsOfExperience()).toBe(0)
  })

  it("counts multiple years correctly", () => {
    vi.setSystemTime(new Date(2025, 9, 15))
    expect(getYearsOfExperience()).toBe(4)
  })
})

describe("getYearsLabel", () => {
  afterEach(() => vi.useRealTimers())

  it("formats label in Portuguese", () => {
    vi.setSystemTime(new Date(2024, 8, 1))
    expect(getYearsLabel("pt")).toBe("3+ anos")
  })

  it("formats label in English", () => {
    vi.setSystemTime(new Date(2024, 8, 1))
    expect(getYearsLabel("en")).toBe("3+ years")
  })

  it("formats label in Spanish", () => {
    vi.setSystemTime(new Date(2024, 8, 1))
    expect(getYearsLabel("es")).toBe("3+ años")
  })

  it("formats label in French", () => {
    vi.setSystemTime(new Date(2024, 8, 1))
    expect(getYearsLabel("fr")).toBe("3+ ans")
  })

  it("formats label in Chinese", () => {
    vi.setSystemTime(new Date(2024, 8, 1))
    expect(getYearsLabel("zh")).toBe("3+ 年")
  })
})
