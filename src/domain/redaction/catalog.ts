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
  npm: of("token", "NPM_TOKEN"),
  gitlab: of("token", "GITLAB_TOKEN"),
  sendgrid: of("token", "SENDGRID_KEY"),
  huggingface: of("token", "HF_TOKEN"),
  telegram: of("token", "TELEGRAM_TOKEN"),
  discord: of("token", "WEBHOOK"),
  vault: of("token", "VAULT_TOKEN"),
  password_hash: of("password", "HASH"),
  jwt: of("token", "JWT"),
  url_password: of("password", "PASSWORD"),
  url_parameter: of("token", "PARAM"),
  authorization: of("header", "AUTH"),
  cookie: of("header", "COOKIE"),
  session_cookie: of("header", "COOKIE"),
  named_value: of("header", "AUTH"),
  config_pair: of("password", "SECRET"),
  xml_secret: of("password", "SECRET"),
  mysql_flag: of("password", "PASSWORD"),
  sshpass: of("password", "PASSWORD"),
  spoken_password: of("password", "PASSWORD"),
  command_password: of("password", "PASSWORD"),
  command_flag: of("password", "SECRET"),
  login_flag: of("password", "PASSWORD"),
  netrc: of("password", "PASSWORD"),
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
