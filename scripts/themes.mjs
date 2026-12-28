/** Run after editing src/styles/themes.json: node scripts/themes.mjs */
import fs from "node:fs"
import { renderThemes } from "./themes-render.mjs"

const registry = JSON.parse(fs.readFileSync("src/styles/themes.json", "utf-8"))
const { css, ts } = renderThemes(registry)
fs.writeFileSync("src/styles/themes.css", css)
fs.writeFileSync("src/infrastructure/data/themes.data.ts", ts)
