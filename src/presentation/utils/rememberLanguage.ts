import type { Language } from "@/domain/value-objects/Language"
import { localPreferenceStorage } from "@/infrastructure/browser/localPreferenceStorage"

/** Read by the inline script in index.html, which sends returning visitors on. */
export function rememberLanguage(language: Language) {
  localPreferenceStorage.write("portfolio:language", language)
}
