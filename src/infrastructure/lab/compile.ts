import type { Compiled } from "./world"

export async function compileBytes(bytes: ArrayBuffer): Promise<Compiled> {
  const { instance } = await WebAssembly.instantiate(bytes)
  return { exports: instance.exports, size: bytes.byteLength }
}

export async function fetchCompiled(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status}`)
  return compileBytes(await response.arrayBuffer())
}
