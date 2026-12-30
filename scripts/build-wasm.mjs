/**
 * Compiles the lab's simulations and copies each module next to the adapter that
 * loads it, and the constants both languages share to the domain. The results are committed, so only this script needs Rust.
 *
 *   pnpm wasm
 */
import os from "node:os"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { constantsModule } from "./wasm-constants.mjs"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")

/** Crate in wasm/, and the folder of infrastructure/ that loads it. */
const CRATES = {
  gravity: "lab/galaxies",
  planet: "lab/planet",
  light: "lab/blackHole",
  redactor: "redaction",
  tracer: "trace",
}

const rustc = (...args) =>
  execFileSync("rustc", args, { cwd: path.join(root, "wasm/gravity") })
    .toString()
    .trim()

// Panic messages carry source paths. With the standard library's sources
// installed they point into the home folder of whoever builds; rewrite them to
// what rustc itself uses, so the module is the same everywhere and names no one.
const commit = rustc("-vV").match(/commit-hash: (\w+)/)[1]
const sources = path.join(rustc("--print", "sysroot"), "lib/rustlib/src/rust")

// The same goes for the crates fetched by cargo, which live under its home.
const cargoHome = process.env.CARGO_HOME ?? path.join(os.homedir(), ".cargo")

for (const [name, folder] of Object.entries(CRATES)) {
  const crate = path.join(root, "wasm", name)
  execFileSync(
    "cargo",
    ["build", "--release", "--target", "wasm32-unknown-unknown"],
    {
      cwd: crate,
      stdio: "inherit",
      env: {
        ...process.env,
        // Four values per instruction; a browser without SIMD gets TypeScript.
        RUSTFLAGS: `-C target-feature=+simd128 --remap-path-prefix=${sources}=/rustc/${commit} --remap-path-prefix=${cargoHome}=/cargo --remap-path-prefix=${root}=.`,
      },
    }
  )

  const output = path.join(root, `src/infrastructure/${folder}/${name}.wasm`)
  fs.copyFileSync(
    path.join(crate, `target/wasm32-unknown-unknown/release/${name}.wasm`),
    output
  )
  // Only the lab's crates share constants with the domain.
  const constants = path.join(crate, "src/constants.rs")
  if (fs.existsSync(constants)) {
    fs.writeFileSync(
      path.join(root, `src/domain/lab/constants/${name}.ts`),
      constantsModule(name, fs.readFileSync(constants, "utf8"))
    )
  }
  console.log(`${name}.wasm: ${fs.statSync(output).size} bytes`)
}
