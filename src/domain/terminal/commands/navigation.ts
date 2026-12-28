import type { PageId } from "@/domain/content/pages"
import { accent, type Command, print } from "../command"

const DESTINATIONS = [
  { name: "projects", page: "projects" },
  { name: "experience", page: "experience", aliases: ["exp"] },
  { name: "stack", page: "stack" },
  { name: "lab", page: "lab" },
  { name: "clients", page: "clients" },
  { name: "cv", page: "cv", aliases: ["resume"] },
  { name: "home", page: "home" },
] satisfies { name: string; page: PageId; aliases?: string[] }[]

/** `--nest` narrows the project list to one technology. */
const queryFrom = (args: readonly string[]) =>
  args.find((arg) => arg.startsWith("--"))?.slice(2)

const destination = ({
  name,
  page,
  aliases,
}: (typeof DESTINATIONS)[number]): Command => ({
  name,
  aliases,
  help:
    page === "home"
      ? undefined
      : (copy) => ({ text: `${copy.help.go_to} /${page}` }),
  run: (args, { copy }) => {
    const query = page === "projects" ? queryFrom(args) : undefined
    const target = query ? `/${page}?stack=${query}` : `/${page}`
    return [
      print(accent(`→ ${copy.navigating} ${target}`)),
      { type: "goto", page, query },
    ]
  },
})

export const destinations = DESTINATIONS.map(destination)

export const filter: Command = {
  name: "projects --nest",
  help: (copy) => ({ text: copy.help.filter }),
  run: (_, context) => destinations[0].run(["--nest"], context),
}

export const cd: Command = {
  name: "cd",
  run: ([target = "home"], context) => {
    const name = target.replace(/^[~/]+|\/+$/g, "") || "home"
    const found = destinations.find((command) => command.name === name)
    return found
      ? found.run([], context)
      : [
          print({
            type: "error",
            content: `  cd: ${target}: ${context.copy.not_found}`,
          }),
        ]
  },
}

export const ls: Command = {
  name: "ls",
  help: (copy) => ({ text: copy.help.ls }),
  run: () => [
    print(
      accent(
        DESTINATIONS.filter(({ page }) => page !== "home")
          .map(({ name }) => `${name}/`)
          .concat("contact/")
          .join("  ")
      )
    ),
  ],
}
