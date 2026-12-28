import { describe, expect, it } from "vitest"
import { LANGUAGES } from "@/domain/value-objects/Language"
import { loadLocale } from "@/infrastructure/content/loadLocale"
import type { CommandContext, CommandEffect } from "./command"
import { COMMANDS, findCommand, runCommand } from "./registry"
import { en } from "@/i18n/en"

const context = (copy = en.terminal): CommandContext => ({
  copy,
  profile: {
    name: "Lucas Pedro da Hora",
    role: "Senior Full Stack Developer",
    years: "5+",
    stack: ["React"],
    email: "a@b.c",
    linkedin: "/in/x",
    github: "@x",
  },
  skills: [{ label: "Backend", names: ["NestJS"] }],
  themes: { signature: ["ayu-dark"], all: ["ayu-dark", "nord"] },
  build: { commit: "abc1234", pages: 75, languages: ["en", "pt"] },
  commands: COMMANDS,
  random: () => 0,
})

const run = (input: string) => runCommand(input, context())

const text = (effects: readonly CommandEffect[]) =>
  effects
    .flatMap((e) => (e.type === "print" ? e.lines : []))
    .map((line) => line.content)
    .join("\n")

describe("command grammar", () => {
  it("ignores case and extra spaces, and accepts aliases", () => {
    expect(findCommand("  WhoAmI ", COMMANDS)?.command.name).toBe("whoami")
    expect(findCommand("?", COMMANDS)?.command.name).toBe("help")
    expect(findCommand("resume", COMMANDS)?.command.name).toBe("cv")
    expect(findCommand("sudo rm -rf /", COMMANDS)?.command.name).toBe("sudo")
  })

  it("reports what it does not know", () => {
    expect(text(run("nope"))).toContain("bash: nope: command not found")
  })
})

describe("commands", () => {
  it("sends navigation as an effect", () => {
    expect(run("cv")).toContainEqual({ type: "goto", page: "cv" })
    expect(run("cd /experience")).toContainEqual({
      type: "goto",
      page: "experience",
    })
    expect(text(run("cd nowhere"))).toContain("nowhere")
  })

  it("narrows projects with a flag", () => {
    expect(run("projects --nest")).toContainEqual({
      type: "goto",
      page: "projects",
      query: "nest",
    })
  })

  it("keeps the other themes behind --all", () => {
    expect(text(run("theme"))).not.toContain("nord")
    expect(text(run("theme --all"))).toContain("nord")
    expect(run("theme nord")).toEqual([{ type: "theme", name: "nord" }])
    expect(text(run("theme neon"))).toContain("neon")
  })

  it("reports the running build", () => {
    const status = text(run("deploy --status"))
    expect(status).toContain("abc1234")
    expect(status).toContain("75")
  })

  it("has no name or alias twice", () => {
    const names = COMMANDS.flatMap((c) => [c.name, ...(c.aliases ?? [])])
    expect(new Set(names).size).toBe(names.length)
  })
})

/** The contract every registered command keeps, in every language. */
describe.each(LANGUAGES)("command contract in %s", (language) => {
  it.each(COMMANDS)("$name answers without gaps", async (command) => {
    const { t } = await loadLocale(language)
    const effects = command.run([], context(t.terminal))
    const help = command.help?.(t.terminal)

    expect(effects.length).toBeGreaterThan(0)
    expect(text(effects)).not.toContain("undefined")
    if (help) expect(help.text).not.toContain("undefined")
  })
})
