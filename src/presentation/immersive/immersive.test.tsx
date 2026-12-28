import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"
import { STATIONS } from "@/domain/immersive/stations"
import { LANGUAGES, type Language } from "@/domain/value-objects/Language"
import type { ImmersiveCopy } from "@/i18n/immersive/pt"
import { loadLocale } from "@/infrastructure/content/loadLocale"
import { PROJECTS } from "@/infrastructure/data/projects.data"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { PANELS } from "./panels/panels"
import { DioramaPoster } from "./poster/DioramaPoster"

const COPIES = import.meta.glob<{ copy: ImmersiveCopy }>(
  "../../i18n/immersive/*.ts",
  { eager: true }
)
const copyOf = (language: Language) =>
  COPIES[`../../i18n/immersive/${language}.ts`].copy

// jsdom has no layout, so it has nothing to scroll.
Element.prototype.scrollIntoView = () => {}

const COLORS = PROJECTS.map(() => "#fff")
const PROPS = {
  colors: COLORS,
  pointed: null,
  onPoint: () => {},
  onChoose: () => {},
}

describe.each(LANGUAGES)("stops in %s", (language) => {
  it.each(STATIONS)(
    "$id has a name, a text and its content",
    async ({ id }) => {
      const locale = await loadLocale(language)
      const copy = copyOf(language)
      expect(copy.station[id]).toBeTruthy()
      expect(copy.about[id]).toBeTruthy()

      const Panel = PANELS[id]
      const { container } = render(
        <MemoryRouter>
          <LanguageProvider locale={locale}>
            <Panel {...PROPS} chosen={0} />
          </LanguageProvider>
        </MemoryRouter>
      )
      expect(
        screen.getByRole("heading", { level: 2 })
      ).not.toBeEmptyDOMElement()
      expect(container).not.toHaveTextContent(/undefined|\[object/)
    }
  )

  it("has every project, and leads to the case of the chosen one", async () => {
    const locale = await loadLocale(language)
    render(
      <MemoryRouter>
        <LanguageProvider locale={locale}>
          <PANELS.projects {...PROPS} chosen={1} />
        </LanguageProvider>
      </MemoryRouter>
    )
    const rows = screen.getAllByRole("button")
    expect(rows).toHaveLength(PROJECTS.length)
    PROJECTS.forEach(({ name }, i) => expect(rows[i]).toHaveTextContent(name))
    expect(rows.map((row) => row.getAttribute("aria-expanded"))).toEqual(
      PROJECTS.map((_, i) => String(i === 1))
    )
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/projects/${PROJECTS[1].slug}`
    )
  })
})

describe("drawing", () => {
  it("is for the eyes only, and its cartridges are the projects", () => {
    const onChoose = vi.fn()
    const { container } = render(
      <DioramaPoster
        station={STATIONS[1]}
        colors={COLORS}
        chosen={2}
        onChoose={onChoose}
      />
    )
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden")

    const cartridges = container.querySelectorAll(".im-cartridge")
    expect(cartridges).toHaveLength(PROJECTS.length)
    cartridges.forEach((cartridge) => fireEvent.click(cartridge))
    const calls = onChoose.mock.calls.map(([project]) => project)
    expect([...calls].sort()).toEqual(PROJECTS.map((_, i) => i))
    expect(container.querySelectorAll('[data-chosen="true"]')).toHaveLength(1)
  })
})
