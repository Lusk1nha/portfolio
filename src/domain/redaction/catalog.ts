import type { Category } from "./finding"

export interface Detector {
  readonly category: Category
  /** Name written inside the marker: `[<marker>_1]`. */
  readonly marker: string
}

const of = (category: Category, marker: string): Detector => ({
  category,
  marker,
})

/**
 * Every rule of `wasm/redactor` has its line here, and a test keeps the two
 * lists equal.
 */
export const CATALOG: Readonly<Record<string, Detector>> = {
  term: of("term", "TERM"),
  private_key: of("key", "PRIVATE_KEY"),
  github: of("token", "GITHUB_TOKEN"),
  anthropic: of("token", "ANTHROPIC_KEY"),
  openai: of("token", "OPENAI_KEY"),
  aws: of("token", "AWS_KEY"),
  google: of("token", "GOOGLE_KEY"),
  stripe: of("token", "STRIPE_KEY"),
  slack: of("token", "SLACK_TOKEN"),
  jwt: of("token", "JWT"),
  url_password: of("password", "PASSWORD"),
  url_parameter: of("token", "PARAM"),
  authorization: of("header", "AUTH"),
  cookie: of("header", "COOKIE"),
  session_cookie: of("header", "COOKIE"),
  quoted_secret: of("password", "SECRET"),
  assigned_secret: of("password", "SECRET"),
  cnpj: of("cnpj", "CNPJ"),
  cnpj_bare: of("cnpj", "CNPJ"),
  cpf: of("cpf", "CPF"),
  cpf_bare: of("cpf", "CPF"),
  card: of("card", "CARD"),
  email: of("email", "EMAIL"),
  phone: of("phone", "PHONE"),
  ipv4: of("ip", "IP"),
}

/** A marker in another language: `{ PASSWORD: "SENHA" }`. */
export type MarkerNames = Readonly<Partial<Record<string, string>>>
