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
  it("startx asks for the immersive mode, by either name", () => {
    expect(run("startx")).toEqual([{ type: "immersive" }])
    expect(run("./run --immersive")).toEqual([{ type: "immersive" }])
  })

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

type Copy = CommandContext["copy"]

/** What each command must say, in the words of the language, and then do. */
const ANSWERS: Record<
  string,
  { says?: (copy: Copy) => string[]; does?: CommandEffect[] }
> = {
  help: {
    says: ({ help }) => [help.whoami, help.skills, help.deploy, help.secrets],
  },
  whoami: {
    says: ({ of_experience, location }) => [
      "Lucas Pedro da Hora",
      `5+ ${of_experience}`,
      location,
      "React",
    ],
  },
  skills: { says: () => ["Backend", "NestJS"] },
  contact: {
    says: () => ["a@b.c", "/in/x", "@x"],
    does: [{ type: "goto", page: "contact" }],
  },
  ...Object.fromEntries(
    (
      [
        "projects",
        "experience",
        "stack",
        "lab",
        "clients",
        "cv",
        "home",
      ] as const
    ).map((page) => [
      page,
      {
        says: ({ navigating }: Copy) => [`→ ${navigating} /${page}`],
        does: [{ type: "goto" as const, page, query: undefined }],
      },
    ])
  ),
  "projects --nest": {
    says: ({ navigating }) => [`→ ${navigating} /projects?stack=nest`],
    does: [{ type: "goto", page: "projects", query: "nest" }],
  },
  cd: { does: [{ type: "goto", page: "home", query: undefined }] },
  ls: { says: () => ["projects/", "lab/", "contact/"] },
  deploy: {
    says: ({ deploy }) => [
      deploy.online,
      deploy.commit,
      "abc1234",
      deploy.pages,
      "75",
      "en pt",
      deploy.checks_value,
    ],
  },
  theme: { says: ({ theme }) => [theme.available, "ayu-dark"] },
  clear: { does: [{ type: "clear" }] },
  secret: {
    says: ({ eggs }) => [
      eggs.matrix,
      eggs.hack,
      eggs.coffee,
      eggs.fortune,
      eggs.startx,
    ],
  },
  startx: { does: [{ type: "immersive" }] },
  sudo: { says: ({ eggs }) => [eggs.denied, eggs.reported] },
  matrix: { says: () => ["ア ア ア", "Wake up, Neo..."] },
  hack: { says: ({ eggs }) => [eggs.connecting, eggs.granted, eggs.kidding] },
  coffee: { says: ({ eggs }) => [eggs.fuel] },
  fortune: { says: () => ["Fowler"] },
}

describe("what every command answers", () => {
  it("is written down here for each of them", () => {
    expect(Object.keys(ANSWERS).sort()).toEqual(
      COMMANDS.map(({ name }) => name).sort()
    )
  })

  // One test for each command, not for each language: it is one behaviour.
  it.each(COMMANDS)("$name, in every language", async (command) => {
    const { says, does = [] } = ANSWERS[command.name]
    for (const language of LANGUAGES) {
      const { t } = await loadLocale(language)
      const effects = command.run([], context(t.terminal))

      for (const words of says?.(t.terminal) ?? []) {
        expect(words, language).toBeTruthy()
        expect(text(effects), language).toContain(words)
      }
      expect(effects.filter(({ type }) => type !== "print")).toEqual(does)
      expect(text(effects)).not.toContain("undefined")
      expect(command.help?.(t.terminal).text ?? "easter egg").toBeTruthy()
    }
  })
})
