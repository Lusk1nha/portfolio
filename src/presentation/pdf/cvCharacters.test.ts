import fs from "node:fs"
import { expect, it } from "vitest"
import { cvCharacters } from "./cvCharacters"

it("the Chinese PDF font has every character of the resume", () => {
  const inFont = new Set(
    fs.readFileSync("src/assets/fonts/cv-zh.chars.txt", "utf-8")
  )
  const missing = [...cvCharacters()].filter((char) => !inFont.has(char))
  expect(missing, 'run "pnpm cv-font"').toEqual([])
})
