/** A place to remember what the visitor chose. It may refuse to. */
export interface PreferenceStorage {
  read(key: string): string | null
  write(key: string, value: string): void
}
