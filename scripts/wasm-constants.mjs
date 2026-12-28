/**
 * The TypeScript twin of a crate's `constants.rs`. Rust is the only place where
 * these numbers are written by hand; both languages then compute with the same.
 */
export function constantsModule(name, rust) {
  const lines = [
    `// Written by \`pnpm wasm\` from wasm/${name}/src/constants.rs. Do not edit.`,
    "",
  ]
  let comment = []
  for (const line of rust.split("\n")) {
    const doc = line.match(/^\/\/\/ ?(.*)/)
    if (doc) {
      comment.push(doc[1])
      continue
    }
    const constant = line.match(/^pub const (\w+): \w+ = (.+);$/)
    if (constant) {
      if (comment.length === 1) lines.push(`/** ${comment[0]} */`)
      else if (comment.length > 1) {
        lines.push("/**", ...comment.map((text) => ` * ${text}`), " */")
      }
      lines.push(`export const ${constant[1]} = ${constant[2]}`)
    } else if (line && !line.startsWith("//!")) {
      throw new Error(`${name}/constants.rs: cannot translate "${line}"`)
    }
    comment = []
  }
  return `${lines.join("\n")}\n`
}
