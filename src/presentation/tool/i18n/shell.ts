/** What every tool says, each in its own words. */
export interface About {
  seoTitle: string
  lead: string
  /** What it is, why it exists, how it helps. */
  aboutTitle: string
  about: string[][]
  /** How to check that nothing leaves the page. */
  how: string[][]
}

/** What every tool says the same way. */
export interface Shell {
  local: string
  verify: string
  howTitle: string
  close: string
  undo: string
  drop: string
  madeBy: string
  madeMore: string
  portfolio: string
  code: string
  retry: string
  requests: string
  theme: {
    toggle: string
    all: string
    less: string
    dark: string
    light: string
    close: string
  }
  language: string
  home: string
  install: string
  installIos: string
  offline: string
  toastOfflineReady: string
  skip: string
  clear: string
  download: string
  noSend: string
  example: string
  file: string
  aboutLink: string
}
