import { zh } from "@/i18n/zh"
import {
  CAREER_INTERLUDES,
  EXPERIENCES,
} from "@/infrastructure/data/experiences.data"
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
  const text = JSON.stringify([
    zh.hero.title,
    zh.experience.present,
    zh.stack.groups,
    zh.cv,
    EXPERIENCES.map((e) => [
      e.company,
      e.role.zh,
      e.location.zh,
      e.modality.zh,
      e.description.zh,
      e.highlights.zh,
      e.stack,
    ]),
    CAREER_INTERLUDES.map((item) => item.title.zh),
    STACK_ITEMS.map((item) => item.name),
    "年",
  ])
  return [...new Set(FIXED + text)].sort().join("")
}
