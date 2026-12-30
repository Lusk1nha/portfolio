/*
 * An invented visit, in the format the browser writes. It goes through the
 * same engine as a real one: the example shows the tool working, not a picture
 * of it. Every host is under `.example`, which nobody can register.
 */
export const EXAMPLE_MARKER = "rastro-m4x7qkt2wd@example.com"
/** The SHA-256 of the marker, as text and as the bytes in base64. */
export const EXAMPLE_HEX =
  "dd577b0b26d927e107f4fa1d99c078e9ed3538ef7fb0ba291654ca4fc761c2ac"
export const EXAMPLE_BASE64 = "3Vd7CybZJ-EH9PodmcB46e01OO9_sLopFlTKT8dhwqw"

const SHOP = "https://www.loja.example/"
const QUIET = [
  "fontes",
  "imagens",
  "mapa",
  "chat",
  "videos",
  "medidas",
  "avaliacoes",
  "estoque",
  "cupons",
  "tradutor",
  "clima",
  "vitrine",
]

const get = (url: string) => ({ request: { method: "GET", url } })
const post = (url: string, text: string) => ({
  request: { method: "POST", url, postData: { text } },
})

/** Encrypted content looks like this: nothing to read in it. */
const sealed = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(240))))

export function exampleRecording(): File {
  const marker = encodeURIComponent(EXAMPLE_MARKER)
  const entries = [
    get(SHOP),
    ...QUIET.map((name) => get(`https://${name}.example/arquivo?v=3`)),
    get(`https://anuncios.example/pixel?ev=lead&em=${EXAMPLE_BASE64}`),
    get(`https://anuncios.example/pixel?ev=page&em=${EXAMPLE_BASE64}`),
    get(`https://fotos.example/tag?event=signup&pd=${EXAMPLE_HEX}`),
    get(`https://newsletter.example/validar?email=${marker}`),
    post("https://www.loja.example/api/newsletter", `email=${marker}`),
    post("https://pagamento.example/sessao", sealed()),
  ]
  const log = { pages: [{ id: "1", title: SHOP }], entries }
  return new File([JSON.stringify({ log })], "loja.example.har")
}
