import type { Translations } from "@/i18n/pt"
import type { ProjectSlug } from "@/domain/content/slugs"
import type { ClientId } from "@/domain/entities/Client"
import type { ExperienceId, InterludeId } from "@/domain/entities/Experience"
import type { Language } from "@/domain/value-objects/Language"

export interface ProjectText {
  readonly tagline: string
  readonly problem: string
  readonly built: readonly string[]
  readonly result: string
  readonly outcome?: string
  /** Name and plain explanation of each architecture layer, top to bottom. */
  readonly layers: readonly (readonly [label: string, note: string])[]
  /** Alt text of the public screenshots, in their order. */
  readonly shots?: readonly string[]
}

export interface ExperienceText {
  readonly role: string
  readonly location: string
  readonly modality: string
  readonly description: string
  readonly highlights: readonly string[]
  readonly outcome?: string
}

/** Portfolio content written in one language. The keys make gaps a type error. */
export interface Content {
  readonly projects: Readonly<Record<ProjectSlug, ProjectText>>
  readonly experiences: Readonly<Record<ExperienceId, ExperienceText>>
  readonly interludes: Readonly<Record<InterludeId, string>>
  readonly clients: Readonly<Record<ClientId, string>>
}

/** Everything a page in one language needs; downloaded as one chunk. */
export interface Locale {
  readonly language: Language
  readonly t: Translations
  readonly content: Content
}
