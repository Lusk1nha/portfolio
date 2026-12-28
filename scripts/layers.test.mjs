// @vitest-environment node
import { ESLint } from "eslint"
import { describe, expect, it } from "vitest"

const eslint = new ESLint()

async function broken(filePath, code) {
  const [{ messages }] = await eslint.lintText(code, { filePath })
  return messages
    .map(({ ruleId }) => ruleId)
    .filter((rule) => rule?.startsWith("no-restricted"))
}

describe("layer boundaries", () => {
  it.each([
    ["domain", 'import "@/infrastructure/lab/host"'],
    ["domain", 'import "@/presentation/lab/Race"'],
    ["domain", 'import "../../infrastructure/lab/host"'],
    ["domain", 'import { useState } from "react"'],
    ["domain", 'export const load = () => import("@/infrastructure/lab/host")'],
    ["domain", "export const width = () => window.innerWidth"],
    ["application", 'import "@/infrastructure/lab/host"'],
    ["infrastructure", 'import "@/presentation/lab/Race"'],
    ["infrastructure", 'import "../../presentation/lab/Race"'],
  ])("%s may not: %s", async (layer, code) => {
    expect(await broken(`src/${layer}/lab/x.ts`, code)).toHaveLength(1)
  })

  it.each([
    ["domain", 'import "@/domain/lab/galaxy"'],
    ["application", 'import "@/domain/lab/galaxy"'],
    ["infrastructure", 'import "@/domain/lab/galaxy"'],
    ["presentation", 'import "@/infrastructure/lab/host"'],
  ])("%s may: %s", async (layer, code) => {
    expect(await broken(`src/${layer}/lab/x.ts`, code)).toEqual([])
  })
})
