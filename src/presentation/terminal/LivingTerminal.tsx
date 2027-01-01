import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type {
  CommandContext,
  LineType,
  OutputLine,
} from "@/domain/terminal/command"
import { complete, recall } from "@/domain/terminal/input"
import { COMMAND_NAMES, runCommand } from "@/domain/terminal/registry"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { NAV_PAGES } from "@/presentation/router/pages"
import { TerminalWindow } from "./TerminalWindow"
import { useCommandContext } from "./useCommandContext"
import { useCommandEffects } from "./useCommandEffects"
import { useTerminalSession } from "./useTerminalSession"

const LINE_STYLES: Record<LineType, string> = {
  command: "text-(--fg)",
  output: "text-(--muted)",
  error: "text-(--destructive)",
  accent: "text-(--accent)",
  blank: "",
}

/** Pages offered as chips, the touch and no-JavaScript way to run commands. */
const CHIPS = NAV_PAGES.filter(({ id }) => id !== "clients")

function Line({ type, content }: OutputLine) {
  return (
    <div
      className={`min-h-5 leading-5 whitespace-pre-wrap ${LINE_STYLES[type]}`}
    >
      {content}
    </div>
  )
}

/**
 * The hero's terminal. `whoami` is already on screen in the prerendered page,
 * `deploy --status` types itself, and then it takes commands.
 */
export function LivingTerminal() {
  const context = useCommandContext()
  // The session keeps its first lines: start over if the years in them changed.
  return <Session key={context.profile.years} context={context} />
}

function Session({ context }: { context: CommandContext }) {
  const { t } = useLanguage()

  const [intro, script] = useMemo(() => {
    const lines = (input: string): OutputLine[] =>
      runCommand(input, context).flatMap((effect) =>
        effect.type === "print" ? effect.lines : []
      )
    return [
      [
        { type: "command", content: "$ whoami" } as const,
        ...lines("whoami"),
        { type: "output", content: `  ${t.terminal.hint}` } as const,
        { type: "blank", content: "" } as const,
      ],
      { command: "deploy --status", output: lines("deploy --status") },
    ]
  }, [context, t])

  const { state, print, clear } = useTerminalSession(intro, script)
  const execute = useCommandEffects({ print, clear })

  const [input, setInput] = useState("")
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [state.lines])

  function submit(raw: string) {
    if (!raw.trim()) return
    print([{ type: "command", content: `$ ${raw}` }])
    setHistory((h) => [raw, ...h])
    setHistoryIndex(-1)
    setInput("")
    execute(runCommand(raw, context))
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter") submit(input)
    else if (event.key === "Tab" && input) {
      const matches = complete(input, COMMAND_NAMES)
      if (matches.length === 0 || matches[0] === input) return
      event.preventDefault()
      setInput(matches[0])
      if (matches.length > 1) {
        print([{ type: "accent", content: `  ${matches.join("   ")}` }])
      }
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      const direction = event.key === "ArrowUp" ? "back" : "forward"
      const { index, value } = recall(history, historyIndex, direction)
      setHistoryIndex(index)
      setInput(value)
    }
  }

  return (
    <div>
      <TerminalWindow title="lucas@portfolio:~" className="text-[13px]">
        <div
          ref={outputRef}
          data-testid="terminal-output"
          role="log"
          aria-label={t.terminal.output_label}
          tabIndex={0}
          className="max-h-[34rem] min-h-80 overflow-y-auto p-3"
          // Only a mouse focuses the input: on touch it would open the keyboard.
          onPointerUp={(event) => {
            if (event.pointerType === "mouse") inputRef.current?.focus()
          }}
        >
          {state.lines.map((line) => (
            <Line key={line.id} {...line} />
          ))}
          {state.phase === "playing" && (
            <div aria-hidden data-testid="terminal-typing">
              <div className="leading-5 text-(--fg)">
                $ {state.script.command.slice(0, state.typed)}
                <span className="blink ml-px inline-block h-4 w-2 bg-(--accent) align-text-bottom" />
              </div>
              {/* Holds the room the answer will take, so nothing moves. */}
              <div className="invisible">
                {state.script.output.map((line, i) => (
                  <Line key={i} {...line} />
                ))}
              </div>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 border-t border-(--border) px-3">
          <span aria-hidden className="text-(--accent)">
            $
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] text-(--fg) caret-(--accent) placeholder:text-(--muted) sm:text-[13px]"
            aria-label={t.terminal.input_label}
            placeholder={t.terminal.placeholder}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
      </TerminalWindow>

      <ul className="mt-3 flex flex-wrap gap-2">
        {CHIPS.map(({ id, path }) => (
          <li key={id}>
            <Link
              to={path}
              onClick={(event) => {
                event.preventDefault()
                submit(id)
              }}
              className="selectable flex h-11 min-w-11 items-center justify-center rounded-sm border border-(--border) px-3 font-mono text-[13px] text-(--muted) sm:h-9"
            >
              {id}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
