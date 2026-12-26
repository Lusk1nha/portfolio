/**
 * Rebuilds the font of the Chinese resume PDF with only the characters it
 * prints. Run it when the test in cvCharacters.test.ts asks for it.
 *
 *   pnpm cv-font [folder with NotoSansCJK-Regular.ttc and NotoSansCJK-Bold.ttc]
 *
 * Needs pyftsubset (fonttools) and Noto Sans CJK (noto-fonts-cjk on Arch).
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { createServer } from "vite"

const source = process.argv[2] ?? "/usr/share/fonts/noto-cjk"
const target = "src/assets/fonts"
/** Position of Simplified Chinese inside the collection. */
const SC = 2

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
})
const { cvCharacters } = await vite.ssrLoadModule(
  "/src/presentation/pdf/cvCharacters.ts"
)
await vite.close()

const chars = path.join(target, "cv-zh.chars.txt")
fs.writeFileSync(chars, cvCharacters())

for (const weight of ["Regular", "Bold"]) {
  const output = path.join(target, `cv-zh-${weight.toLowerCase()}.otf`)
  execFileSync("pyftsubset", [
    path.join(source, `NotoSansCJK-${weight}.ttc`),
    `--font-number=${SC}`,
    `--text-file=${chars}`,
    `--output-file=${output}`,
    "--no-ignore-missing-unicodes",
    "--no-hinting",
    "--desubroutinize",
    "--layout-features=",
  ])
  console.log(`${output} ${Math.round(fs.statSync(output).size / 1024)} KB`)
}
