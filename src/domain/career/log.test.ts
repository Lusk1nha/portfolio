import { describe, expect, it } from "vitest"
import { careerLog, type LogEntry } from "./log"

const role = (
  id: string,
  company: string,
  level: "intern" | "junior" | "mid" | "senior",
  startDate: string,
  endDate: string | null
) => ({ id, company, level, startDate, endDate })

const roles = [
  role("senior", "B", "senior", "2026-08", null),
  role("mid-b", "B", "mid", "2025-08", "2026-08"),
  role("mid-a", "A", "mid", "2024-06", "2025-01"),
  role("junior", "A", "junior", "2023-01", "2024-06"),
]
const break2025 = { id: "study", startDate: "2025-02", endDate: "2025-07" }

const summary = (
  entries: LogEntry<ReturnType<typeof role>, typeof break2025>[]
) =>
  entries.map((e) =>
    e.kind === "role"
      ? e.role.id
      : e.kind === "promotion"
        ? `${e.from}>${e.to}`
        : e.interlude.id
  )

describe("careerLog", () => {
  it("merges at each promotion and keeps the gap where it happened", () => {
    expect(summary(careerLog(roles, [break2025]))).toEqual([
      "senior",
      "mid>senior",
      "mid-b",
      "study",
      "mid-a",
      "junior>mid",
      "junior",
    ])
  })

  it("does not call a move to another company a promotion", () => {
    expect(
      summary(
        careerLog([roles[0], role("x", "C", "mid", "2020-01", "2021-01")], [])
      )
    ).toEqual(["senior", "x"])
  })
})
