/**
 * Rebuilds the heading font: Archivo with only the weights and the Latin
 * characters headings use. Run it after upgrading the package.
 *
 *   node scripts/display-font.mjs
 */
import fs from "node:fs"
import subsetFont from "subset-font"

const source =
  "node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2"
const target = "src/assets/fonts/archivo-display.woff2"

const range = (from, to) =>
  String.fromCodePoint(
    ...Array.from({ length: to - from + 1 }, (_, i) => from + i)
  )

const characters = range(0x20, 0x7e) + range(0xa0, 0xff) + "Œœ–—‘’“”•…→"

const font = await subsetFont(fs.readFileSync(source), characters, {
  targetFormat: "woff2",
  variationAxes: { wght: { min: 600, max: 800 } },
})
fs.writeFileSync(target, font)
console.log(`${target} ${(font.length / 1000).toFixed(1)} KB`)
