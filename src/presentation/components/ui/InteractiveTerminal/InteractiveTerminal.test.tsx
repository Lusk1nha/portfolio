import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { LanguageProvider } from "@/presentation/contexts/LanguageContext"
import { locale } from "@/infrastructure/content/en"
import { InteractiveTerminal } from "./InteractiveTerminal"

function setup() {
  const router = createMemoryRouter([
    { path: "*", element: <InteractiveTerminal /> },
  ])
  render(
    <LanguageProvider locale={locale}>
      <RouterProvider router={router} />
    </LanguageProvider>
  )
  const input = screen.getByRole("textbox")
  const output = screen.getByRole("log")
  const run = (command: string) => userEvent.type(input, `${command}{Enter}`)
  return { router, input, output, run }
}

describe("terminal", () => {
  it("answers whoami", async () => {
    const { output, run } = setup()
    await run("whoami")
    expect(output).toHaveTextContent("Lucas Pedro da Hora")
  })

  it("lists its commands, also through an alias", async () => {
    const { output, run } = setup()
    await run("?")
    expect(output).toHaveTextContent("whoami")
    expect(output).toHaveTextContent("contact")
  })

  it("reports an unknown command", async () => {
    const { output, run } = setup()
    await run("nope")
    expect(output).toHaveTextContent("nope: command not found")
  })

  it("navigates to a page", async () => {
    const { router, run } = setup()
    await run("cv")
    await expect.poll(() => router.state.location.pathname).toBe("/cv")
  })

  it("clears the screen", async () => {
    const { output, run } = setup()
    await run("whoami")
    await run("clear")
    expect(output).toBeEmptyDOMElement()
  })

  it("recalls history with the arrows", async () => {
    const { input, run } = setup()
    await run("whoami")
    await userEvent.type(input, "{ArrowUp}")
    expect(input).toHaveValue("whoami")
    await userEvent.type(input, "{ArrowDown}")
    expect(input).toHaveValue("")
  })
})
