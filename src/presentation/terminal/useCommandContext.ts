import { useMemo } from "react"
import { GetStackGroups } from "@/application/use-cases/GetStackGroups"
import type { CommandContext } from "@/domain/terminal/command"
import { COMMANDS } from "@/domain/terminal/registry"
import { LANGUAGES } from "@/domain/value-objects/Language"
import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"
import { SITE } from "@/infrastructure/data/site.data"
import { THEMES } from "@/infrastructure/data/themes.data"
import { StaticStackRepository } from "@/infrastructure/repositories/StaticStackRepository"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useToday } from "@/presentation/hooks/useToday"
import { PRERENDERED_PAGES } from "@/presentation/router/indexable"

const groups = new GetStackGroups(new StaticStackRepository()).execute()

const THEME_LISTS = {
  signature: THEMES.filter((t) => t.signature).map((t) => t.name),
  all: THEMES.map((t) => t.name),
}

/** Everything a command may know, gathered from the page's locale. */
export function useCommandContext(): CommandContext {
  const { t, language } = useLanguage()
  const years = getYearsLabel(language, useToday())

  return useMemo(
    () => ({
      copy: t.terminal,
      profile: {
        name: SITE.name,
        role: t.hero.title,
        years,
        stack: SITE.stack,
        email: SITE.email,
        linkedin: new URL(SITE.linkedin).pathname.replace(/\/$/, ""),
        github: `@${new URL(SITE.github).pathname.slice(1)}`,
      },
      skills: groups
        .filter(({ items }) => items.length > 0)
        .map(({ group, items }) => ({
          label: t.stack.groups[group],
          names: items.filter((i) => i.featured).map((i) => i.name),
        }))
        .filter(({ names }) => names.length > 0),
      themes: THEME_LISTS,
      build: {
        commit: __BUILD_COMMIT__,
        pages: PRERENDERED_PAGES,
        languages: LANGUAGES,
      },
      commands: COMMANDS,
      random: Math.random,
    }),
    [t, years]
  )
}
