import type { PreferenceStorage } from "@/domain/ports/PreferenceStorage"

/** Private windows and blocked storage throw; the site works without memory. */
export const localPreferenceStorage: PreferenceStorage = {
  read(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Nothing to do: the choice lasts for this page.
    }
  },
}
