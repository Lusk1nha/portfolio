import { accent, type Command, print } from "../command"

export const help: Command = {
  name: "help",
  aliases: ["?"],
  help: (copy) => ({ text: copy.help.help }),
  run: (_, { commands, copy }) => [
    print(
      ...commands.flatMap((command) => {
        const entry = command.help?.(copy)
        return entry
          ? [`${(entry.usage ?? command.name).padEnd(18)}— ${entry.text}`]
          : []
      }),
      copy.help.secrets
    ),
  ],
}

export const whoami: Command = {
  name: "whoami",
  help: (copy) => ({ text: copy.help.whoami }),
  run: (_, { profile, copy }) => [
    print(
      accent(profile.name),
      profile.role,
      `${profile.years} ${copy.of_experience}`,
      copy.location,
      profile.stack.join(" · ")
    ),
  ],
}

export const skills: Command = {
  name: "skills",
  help: (copy) => ({ text: copy.help.skills }),
  run: (_, { skills }) => [
    print(
      ...skills.map(
        ({ label, names }) => `${label.padEnd(14)} ${names.join(" · ")}`
      )
    ),
  ],
}

export const contact: Command = {
  name: "contact",
  aliases: ["ssh"],
  help: (copy) => ({ text: copy.help.contact }),
  run: (_, { profile }) => [
    print(
      `email      ${profile.email}`,
      `linkedin   ${profile.linkedin}`,
      `github     ${profile.github}`
    ),
    { type: "goto", page: "contact" },
  ],
}
