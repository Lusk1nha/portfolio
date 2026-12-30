/** What kind of data was found. The visitor switches these on and off. */
export type Category =
  | "token"
  | "key"
  | "password"
  | "header"
  | "cpf"
  | "cnpj"
  | "card"
  | "email"
  | "phone"
  | "ip"
  | "ssn"
  | "user"
  | "term"

/** A stretch of the source that looks sensitive. Offsets are in UTF-16. */
export interface Finding {
  readonly start: number
  readonly end: number
  /** Name of the rule in the engine; `CATALOG` says what it means. */
  readonly detector: string
  /** False when the shape matches but it may be an ordinary number or word. */
  readonly sure: boolean
}
