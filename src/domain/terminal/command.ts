import type { PageId } from "@/domain/content/pages"

export type LineType = "command" | "output" | "accent" | "error" | "blank"

export interface OutputLine {
  readonly type: LineType
  readonly content: string
}

/** What a command asks for. The application never touches the screen. */
export type CommandEffect =
  | { readonly type: "print"; readonly lines: readonly OutputLine[] }
  | { readonly type: "clear" }
  | { readonly type: "goto"; readonly page: PageId; readonly query?: string }
  | { readonly type: "theme"; readonly name: string }
  | { readonly type: "immersive" }

/** The words the terminal speaks, in the reader's language. */
export interface TerminalCopy {
  readonly navigating: string
  readonly not_found: string
  readonly not_found_hint: string
  readonly of_experience: string
  readonly location: string
  readonly help: {
    readonly help: string
    readonly whoami: string
    readonly skills: string
    readonly contact: string
    readonly go_to: string
    readonly filter: string
    readonly theme: string
    readonly deploy: string
    readonly ls: string
    readonly clear: string
    readonly secrets: string
  }
  readonly deploy: {
    readonly online: string
    readonly commit: string
    readonly pages: string
    readonly languages: string
    readonly checks: string
    readonly checks_value: string
  }
  readonly theme: { readonly available: string; readonly unknown: string }
  readonly eggs: {
    readonly denied: string
    readonly reported: string
    readonly connecting: string
    readonly firewall: string
    readonly encryption: string
    readonly granted: string
    readonly kidding: string
    readonly fuel: string
    readonly matrix: string
    readonly hack: string
    readonly coffee: string
    readonly fortune: string
    readonly sudo: string
    readonly startx: string
  }
}

export interface CommandContext {
  readonly copy: TerminalCopy
  readonly profile: {
    readonly name: string
    readonly role: string
    readonly years: string
    readonly stack: readonly string[]
    readonly email: string
    readonly linkedin: string
    readonly github: string
  }
  readonly skills: readonly {
    readonly label: string
    readonly names: readonly string[]
  }[]
  readonly themes: {
    readonly signature: readonly string[]
    readonly all: readonly string[]
  }
  readonly build: {
    readonly commit: string
    readonly pages: number
    readonly languages: readonly string[]
  }
  readonly commands: readonly Command[]
  readonly random: () => number
}

export interface Command {
  readonly name: string
  readonly aliases?: readonly string[]
  /** The line shown by `help`. Commands without one are easter eggs. */
  readonly help?: (copy: TerminalCopy) => { usage?: string; text: string }
  readonly run: (
    args: readonly string[],
    context: CommandContext
  ) => readonly CommandEffect[]
}

/** Output framed by blank lines, as a shell prints it. */
export function print(...lines: (OutputLine | string)[]): CommandEffect {
  const blank: OutputLine = { type: "blank", content: "" }
  return {
    type: "print",
    lines: [
      blank,
      ...lines.map((line) =>
        typeof line === "string"
          ? { type: "output" as const, content: `  ${line}` }
          : line
      ),
      blank,
    ],
  }
}

export const accent = (content: string): OutputLine => ({
  type: "accent",
  content: `  ${content}`,
})

export const error = (content: string): OutputLine => ({
  type: "error",
  content: `  ${content}`,
})
