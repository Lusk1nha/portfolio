import { accent, type Command, error, print } from "../command"

export const clear: Command = {
  name: "clear",
  aliases: ["cls"],
  help: (copy) => ({ text: copy.help.clear }),
  run: () => [{ type: "clear" }],
}

export const theme: Command = {
  name: "theme",
  help: (copy) => ({ text: copy.help.theme }),
  run: ([wanted], { themes, copy }) => {
    if (wanted && themes.all.includes(wanted)) {
      return [{ type: "theme", name: wanted }]
    }
    const listed = wanted === "--all" ? themes.all : themes.signature
    const lines = [
      `${copy.theme.available}:`,
      ...chunk(listed, 4).map((row) => `  ${row.join("  ")}`),
    ]
    return wanted && wanted !== "--all"
      ? [print(error(`${copy.theme.unknown}: ${wanted}`), ...lines)]
      : [print(...lines)]
  },
}

const chunk = <T>(list: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) =>
    list.slice(i * size, (i + 1) * size)
  )

/** Only facts of the build that is running. */
export const deploy: Command = {
  name: "deploy",
  help: (copy) => ({ usage: "deploy --status", text: copy.help.deploy }),
  run: (_, { build, copy }) => {
    const row = (label: string, value: string) =>
      `  ${label.padEnd(12)}${value}`
    return [
      print(
        accent(`● lucaspedro.dev — ${copy.deploy.online}`),
        row(copy.deploy.commit, build.commit),
        row(copy.deploy.pages, String(build.pages)),
        row(copy.deploy.languages, build.languages.join(" ")),
        row(copy.deploy.checks, copy.deploy.checks_value)
      ),
    ]
  },
}
