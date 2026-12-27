import { locale } from "@/infrastructure/content/zh"
import { StaticExperienceRepository } from "@/infrastructure/repositories/StaticExperienceRepository"
import { STACK_ITEMS } from "@/infrastructure/data/stack.data"

/** Printable ASCII plus the symbols and accents written into CvDocument. */
const FIXED =
  Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") +
  "·—•ã"

/**
 * Every character the Chinese resume can print. The PDF font only carries
 * these; a unit test fails when it needs to be rebuilt.
 */
export function cvCharacters(): string {
  const { t: zh, content } = locale
  const repository = new StaticExperienceRepository(content)
  const text = JSON.stringify([
    zh.hero.title,
    zh.experience.present,
    zh.stack.groups,
    zh.cv,
    repository
      .getAll()
      .map((e) => [
        e.company,
        e.role,
        e.location,
        e.modality,
        e.description,
        e.highlights,
        e.stack,
      ]),
    repository.getInterludes().map((item) => item.title),
    STACK_ITEMS.map((item) => item.name),
    "年",
  ])
  return [...new Set(FIXED + text)].sort().join("")
}
