/** Without the characters that are taken for one another: 0, o, 1, l, i. */
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"
const LENGTH = 10
const SHAPE = new RegExp(`^rastro-[${LETTERS}]{${LENGTH}}@example\\.com$`)

/**
 * An address that belongs to nobody, and that no two people share: finding it
 * means that it came from here. `example.com` is reserved, so nothing sent to
 * it arrives anywhere.
 */
export function createMarker(random: (length: number) => Uint8Array): string {
  const letters = Array.from(
    random(LENGTH),
    (byte) => LETTERS[byte % LETTERS.length]
  )
  return `rastro-${letters.join("")}@example.com`
}

export const isMarker = (text: string) => SHAPE.test(text)
