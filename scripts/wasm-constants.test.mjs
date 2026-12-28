// @vitest-environment node
import fs from "node:fs"
import { describe, expect, it } from "vitest"
import { constantsModule } from "./wasm-constants.mjs"

describe("constants shared by Rust and TypeScript", () => {
  it.each(["gravity", "planet", "light"])(
    "the committed ones of %s come from the crate",
    (name) => {
      const rust = fs.readFileSync(`wasm/${name}/src/constants.rs`, "utf8")
      const committed = fs.readFileSync(
        `src/domain/lab/constants/${name}.ts`,
        "utf8"
      )
      expect(constantsModule(name, rust)).toBe(committed)
    }
  )

  it("refuses what it cannot translate, rather than leave it out", () => {
    expect(() => constantsModule("x", "pub static A: u8 = 1;")).toThrow("A")
  })
})
