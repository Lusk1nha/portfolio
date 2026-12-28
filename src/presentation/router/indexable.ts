import { LANGUAGES } from "@/domain/value-objects/Language"
import { PAGES, type PageDefinition } from "./pages"

/** Every indexable path and the page behind it, before language prefixes. */
export const INDEXABLE: { path: string; page: PageDefinition }[] =
  PAGES.flatMap((page) =>
    (page.staticPaths?.() ?? [page.path]).map((path) => ({ path, page }))
  )

export const PRERENDERED_PAGES = INDEXABLE.length * LANGUAGES.length
