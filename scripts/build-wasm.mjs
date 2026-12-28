/**
 * Compiles the particle simulation and copies the module next to the adapter
 * that loads it. The result is committed, so only this script needs Rust.
 *
 *   pnpm wasm
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const crate = path.join(root, "wasm/particles")

const rustc = (...args) =>
  execFileSync("rustc", args, { cwd: crate }).toString().trim()

// Panic messages carry source paths. With the standard library's sources
// installed they point into the home folder of whoever builds; rewrite them to
// what rustc itself uses, so the module is the same everywhere and names no one.
const commit = rustc("-vV").match(/commit-hash: (\w+)/)[1]
const sources = path.join(rustc("--print", "sysroot"), "lib/rustlib/src/rust")

execFileSync(
  "cargo",
  ["build", "--release", "--target", "wasm32-unknown-unknown"],
  {
    cwd: crate,
    stdio: "inherit",
    env: {
      ...process.env,
      // SIMD runs four strands at once; a browser without it gets TypeScript.
      RUSTFLAGS: `-C target-feature=+simd128 --remap-path-prefix=${sources}=/rustc/${commit} --remap-path-prefix=${root}=.`,
    },
  }
)

const output = path.join(root, "src/infrastructure/lab/particles.wasm")
fs.copyFileSync(
  path.join(crate, "target/wasm32-unknown-unknown/release/particles.wasm"),
  output
)
console.log(`particles.wasm: ${fs.statSync(output).size} bytes`)
