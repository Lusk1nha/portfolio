import type { Language } from "@/domain/value-objects/Language"

const COPIES: Record<
  Language,
  () => Promise<{ copy: import("@/i18n/immersive/pt").ImmersiveCopy }>
> = {
  pt: () => import("@/i18n/immersive/pt"),
  en: () => import("@/i18n/immersive/en"),
  es: () => import("@/i18n/immersive/es"),
  fr: () => import("@/i18n/immersive/fr"),
  zh: () => import("@/i18n/immersive/zh"),
}

const fetchPack = (language: Language) =>
  Promise.all([import("../ImmersiveDialog"), COPIES[language]()]).then(
    ([{ default: Dialog }, { copy }]) => ({ Dialog, copy })
  )

let ready: Awaited<ReturnType<typeof fetchPack>> | null = null

/** What was downloaded, if it was. */
export const immersivePack = () => ready

/** Everything the mode needs. Nothing of it is fetched before this is called. */
export async function loadImmersive(language: Language) {
  ready ??= await fetchPack(language)
}
