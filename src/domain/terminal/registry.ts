import { type Command, type CommandContext, error, print } from "./command"
import { contact, help, skills, whoami } from "./commands/about"
import { eggs } from "./commands/eggs"
import { cd, destinations, filter, ls } from "./commands/navigation"
import { clear, deploy, theme } from "./commands/system"

/** In the order `help` lists them. A new command is one entry here. */
export const COMMANDS: readonly Command[] = [
  help,
  whoami,
  skills,
  contact,
  ...destinations,
  filter,
  cd,
  ls,
  deploy,
  theme,
  clear,
  ...eggs,
]

/** Names that can be typed, for completion. */
export const COMMAND_NAMES = COMMANDS.map((c) => c.name).filter(
  (name) => !name.includes(" ")
)

export function findCommand(input: string, commands: readonly Command[]) {
  const [head, ...args] = input.trim().toLowerCase().split(/\s+/)
  const command = commands.find(
    (c) => c.name === head || c.aliases?.includes(head)
  )
  return command ? { command, args } : null
}

export function runCommand(input: string, context: CommandContext) {
  const found = findCommand(input, context.commands)
  if (found) return found.command.run(found.args, context)

  const { copy } = context
  return [
    print(
      error(`bash: ${input.trim()}: ${copy.not_found}`),
      copy.not_found_hint
    ),
  ]
}
