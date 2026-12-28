import type { ReactNode } from "react"

export function Heading({
  command,
  children,
}: {
  command: string
  children: ReactNode
}) {
  return (
    <>
      <p aria-hidden className="im-command">
        {command}
      </p>
      <h2>{children}</h2>
    </>
  )
}
