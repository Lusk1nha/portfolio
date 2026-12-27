import fs from "node:fs"
import { expect, it } from "vitest"
import { MOTION } from "@/domain/motion/tokens"

const css = fs.readFileSync("src/styles/index.css", "utf-8")

it.each(["select", "fast", "base", "slow", "route"] as const)(
  "declares the %s duration as the domain does",
  (token) => {
    expect(css).toContain(`--motion-${token}: ${MOTION[token]}ms;`)
  }
)
