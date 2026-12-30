/** Where each line of a text starts, so only the visible ones are drawn. */
export class Lines {
  readonly starts: readonly number[]
  private readonly text: string

  constructor(text: string) {
    this.text = text
    const starts = [0]
    for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1)) {
      starts.push(i + 1)
    }
    this.starts = starts
  }

  get count() {
    return this.starts.length
  }

  /** First and past-the-last offset of line `n`, without its break. */
  range(n: number): [number, number] {
    const next = this.starts[n + 1]
    return [this.starts[n], next === undefined ? this.text.length : next - 1]
  }

  lineOf(offset: number) {
    return lastAtOrBefore(this.starts.length, (i) => this.starts[i] <= offset)
  }

  /** Index of the first span that ends after `offset`. */
  static firstAfter(
    spans: readonly { readonly end: number }[],
    offset: number
  ) {
    let [low, high] = [0, spans.length]
    while (low < high) {
      const mid = (low + high) >> 1
      if (spans[mid].end <= offset) low = mid + 1
      else high = mid
    }
    return low
  }
}

function lastAtOrBefore(length: number, fits: (i: number) => boolean) {
  let [low, high] = [0, length - 1]
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (fits(mid)) low = mid
    else high = mid - 1
  }
  return low
}
