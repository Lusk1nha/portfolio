import { useState, useRef, useEffect, useCallback } from "react"
import { useNavigate, type NavigateFunction } from "react-router-dom"
import { useLanguage } from "@/presentation/contexts/LanguageContext"
import type { Translations } from "@/i18n/pt"
import { getYearsLabel } from "@/domain/value-objects/YearsOfExperience"

// ============================================================================
// 1. TYPES AND HELPERS
// ============================================================================

export type LineType = "command" | "output" | "accent" | "error" | "blank"

export interface TermLine {
  id: string
  type: LineType
  content: string
}

// crypto.randomUUID() avoids id clashes across re-renders and StrictMode
const uid = () => crypto.randomUUID()

// ============================================================================
// 2. STRATEGY PATTERN: COMMAND LOGIC (Open/Closed Principle)
// ============================================================================

// Context injected into each command so it can act on the terminal
interface CommandContext {
  push: (...lines: Omit<TermLine, "id">[]) => void
  clear: () => void
  navigate: NavigateFunction
  years: string
  t: Translations["terminal"]
}

// Shared navigation helper
const navigateTo = (
  ctx: CommandContext,
  path: string,
  label: string = path
) => {
  ctx.push({ type: "accent", content: `  → ${ctx.t.navigating} ${label}...` })
  setTimeout(() => ctx.navigate(path), 600)
}

// Command registry. Add a key here to add a command.
const COMMAND_REGISTRY: Record<
  string,
  (ctx: CommandContext, args?: string[]) => void
> = {
  help: ({ push, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "output", content: `  help         — ${t.help.help}` },
      { type: "output", content: `  whoami       — ${t.help.whoami}` },
      { type: "output", content: `  skills       — ${t.help.skills}` },
      { type: "output", content: `  contact      — ${t.help.contact}` },
      { type: "output", content: `  projects     — ${t.help.go_to} /projects` },
      {
        type: "output",
        content: `  experience   — ${t.help.go_to} /experience`,
      },
      { type: "output", content: `  stack        — ${t.help.go_to} /stack` },
      { type: "output", content: `  cv           — ${t.help.go_to} /cv` },
      { type: "output", content: `  ls           — ${t.help.ls}` },
      { type: "output", content: `  clear        — ${t.help.clear}` },
      { type: "output", content: `  ${t.help.secrets}` },
      { type: "blank", content: "" }
    )
  },
  whoami: ({ push, years, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "accent", content: "  Lucas Pedro da Hora" },
      { type: "output", content: "  Senior Full Stack Developer" },
      { type: "output", content: `  ${years} ${t.of_experience}` },
      { type: "output", content: `  ${t.location}` },
      {
        type: "output",
        content: "  React · Next.js · TypeScript · Node.js · NestJS",
      },
      { type: "blank", content: "" }
    )
  },
  skills: ({ push }) => {
    push(
      { type: "blank", content: "" },
      {
        type: "output",
        content: "  frontend    React · Next.js · TypeScript · Tailwind",
      },
      {
        type: "output",
        content: "  backend     NestJS · Node.js · FastAPI · Rust",
      },
      {
        type: "output",
        content: "  cloud       GCP · Docker · RabbitMQ · PostgreSQL",
      },
      {
        type: "output",
        content: "  ai          GPT-4 · Azure OpenAI · Embeddings",
      },
      {
        type: "output",
        content: "  arch        DDD · Clean Arch · SOLID · Microservices",
      },
      { type: "blank", content: "" }
    )
  },
  contact: ({ push }) => {
    push(
      { type: "blank", content: "" },
      { type: "output", content: "  email      lucaspedro517@gmail.com" },
      { type: "output", content: "  linkedin   /in/olucaspedro" },
      { type: "output", content: "  github     @Lusk1nha" },
      { type: "blank", content: "" }
    )
  },
  ls: ({ push }) => {
    push(
      { type: "blank", content: "" },
      {
        type: "accent",
        content:
          "  home/  projects/  experience/  stack/  clients/  contact/  cv/",
      },
      { type: "blank", content: "" }
    )
  },
  clear: ({ clear }) => clear(),

  // Easter eggs
  sudo: ({ push, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "error", content: `  sudo: ${t.eggs.denied}` },
      { type: "output", content: `  ${t.eggs.reported}` },
      { type: "blank", content: "" }
    )
  },

  matrix: ({ push }) => {
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ"
    const rand = () => chars[Math.floor(Math.random() * chars.length)]
    const row = () => Array.from({ length: 11 }, rand).join(" ")
    push(
      { type: "blank", content: "" },
      { type: "accent", content: `  ${row()}` },
      { type: "accent", content: `  ${row()}` },
      { type: "accent", content: `  ${row()}` },
      { type: "accent", content: `  ${row()}` },
      { type: "blank", content: "" },
      { type: "output", content: "  Wake up, Neo..." },
      { type: "blank", content: "" }
    )
  },

  hack: ({ push, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "accent", content: `  ${t.eggs.connecting}` },
      { type: "output", content: `  ${t.eggs.firewall} [##########] 100%` },
      { type: "output", content: `  ${t.eggs.encryption}` },
      { type: "accent", content: `  ${t.eggs.granted}` },
      { type: "output", content: `  ${t.eggs.kidding}` },
      { type: "blank", content: "" }
    )
  },

  coffee: ({ push, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "output", content: "       ( (" },
      { type: "output", content: "        ) )" },
      { type: "output", content: "     .........." },
      { type: "output", content: "     |        |]" },
      { type: "output", content: "     \\        /" },
      { type: "output", content: "      `------'" },
      { type: "blank", content: "" },
      { type: "accent", content: `  ${t.eggs.fuel}` },
      { type: "blank", content: "" }
    )
  },

  fortune: ({ push }) => {
    const quotes = [
      "Any fool can write code that a computer can understand. Good programmers write code that humans can understand. — Fowler",
      "First, solve the problem. Then, write the code. — Johnson",
      "Code is like humor. When you have to explain it, it's bad. — House",
      "Simplicity is the soul of efficiency. — Freeman",
      "Make it work, make it right, make it fast. — Beck",
    ]
    const quote = quotes[Math.floor(Math.random() * quotes.length)]
    push(
      { type: "blank", content: "" },
      { type: "output", content: `  "${quote}"` },
      { type: "blank", content: "" }
    )
  },

  secret: ({ push, t }) => {
    push(
      { type: "blank", content: "" },
      { type: "accent", content: "  [ easter eggs ]" },
      { type: "output", content: `  matrix    — ${t.eggs.matrix}` },
      { type: "output", content: `  hack      — ${t.eggs.hack}` },
      { type: "output", content: `  coffee    — ${t.eggs.coffee}` },
      { type: "output", content: `  fortune   — ${t.eggs.fortune}` },
      { type: "output", content: `  sudo      — ${t.eggs.sudo}` },
      { type: "blank", content: "" }
    )
  },

  // Navigation
  projects: (ctx) => navigateTo(ctx, "/projects"),
  experience: (ctx) => navigateTo(ctx, "/experience"),
  stack: (ctx) => navigateTo(ctx, "/stack"),
  cv: (ctx) => navigateTo(ctx, "/cv"),
  home: (ctx) => navigateTo(ctx, "/", ctx.t.home),
}

// Aliases for existing commands
const ALIASES: Record<string, string> = {
  "?": "help",
  "ls -la": "ls",
  cls: "clear",
  exp: "experience",
  resume: "cv",
  "cd projects": "projects",
  "cd /projects": "projects",
  "cd experience": "experience",
  "cd stack": "stack",
  "cd cv": "cv",
  "cd home": "home",
  "cd /": "home",
  "sudo rm -rf /": "sudo",
  "sudo rm -rf /*": "sudo",
  "sudo su": "sudo",
  "sudo apt-get": "sudo",
}

const ALL_COMMANDS = Object.keys(COMMAND_REGISTRY)

// ============================================================================
// 3. CUSTOM HOOK (Single Responsibility Principle)
// ============================================================================

function useTerminal() {
  const navigate = useNavigate()
  const { t: translations, language } = useLanguage()
  const t = translations.terminal
  const years = getYearsLabel(language)

  const [lines, setLines] = useState<TermLine[]>([])
  // Kept apart from the lines so it follows a language change.
  const [showIntro, setShowIntro] = useState(true)
  const [input, setInput] = useState("")
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [tabState, setTabState] = useState<{
    matches: string[]
    idx: number
  } | null>(null)

  const push = useCallback((...newLines: Omit<TermLine, "id">[]) => {
    setLines((prev) => [...prev, ...newLines.map((l) => ({ ...l, id: uid() }))])
  }, [])

  const clear = useCallback(() => {
    setLines([])
    setShowIntro(false)
  }, [])

  const handleCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim().toLowerCase()
      if (!cmd) return

      push({ type: "command", content: `$ ${raw}` })
      setCmdHistory((h) => [raw, ...h])
      setHistoryIdx(-1)

      // Resolve aliases (e.g. "?" becomes "help")
      const resolvedCmd = ALIASES[cmd] || cmd
      const action = COMMAND_REGISTRY[resolvedCmd]

      if (action) {
        const context: CommandContext = { push, clear, navigate, years, t }
        action(context)
      } else {
        push(
          { type: "error", content: `  bash: ${cmd}: ${t.not_found}` },
          { type: "output", content: `  ${t.not_found_hint}` },
          { type: "blank", content: "" }
        )
      }
    },
    [push, clear, navigate, years, t]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault()
      if (tabState) {
        const nextIdx = (tabState.idx + 1) % tabState.matches.length
        setTabState({ ...tabState, idx: nextIdx })
        setInput(tabState.matches[nextIdx])
        return
      }

      const matches = ALL_COMMANDS.filter((c) =>
        c.startsWith(input.toLowerCase())
      )
      if (matches.length === 0) return

      setInput(matches[0])
      if (matches.length > 1) {
        push(
          { type: "command", content: `$ ${input}` },
          { type: "accent", content: "  " + matches.join("   ") },
          { type: "blank", content: "" }
        )
        setTabState({ matches, idx: 0 })
      }
      return
    }

    setTabState(null)

    if (e.key === "Enter") {
      handleCommand(input)
      setInput("")
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      const next = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(next)
      setInput(cmdHistory[next] ?? "")
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      const next = Math.max(historyIdx - 1, -1)
      setHistoryIdx(next)
      setInput(next === -1 ? "" : cmdHistory[next])
    }
  }

  return {
    t,
    showIntro,
    lines,
    input,
    setInput,
    tabState,
    setTabState,
    handleKeyDown,
  }
}

// ============================================================================
// 4. VIEW (rendering only)
// ============================================================================

const LINE_STYLES: Record<LineType, string> = {
  command: "text-(--fg)",
  output: "text-(--muted)",
  error: "text-(--destructive)",
  accent: "text-(--accent)",
  blank: "",
}

export function InteractiveTerminal() {
  const { t, showIntro, lines, input, setInput, setTabState, handleKeyDown } =
    useTerminal()

  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [lines])

  return (
    <div
      className="flex h-95 cursor-text flex-col overflow-hidden rounded-sm border border-(--border) bg-(--surface) font-mono text-[13px]"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Header / Chrome */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-(--border) bg-(--surface-2) px-3 py-2">
        <span className="size-2.5 rounded-full bg-red-500/70" />
        <span className="size-2.5 rounded-full bg-yellow-500/70" />
        <span className="size-2.5 rounded-full bg-green-500/70" />
        <span className="ml-2 text-[13px] text-(--muted)">
          lucas@portfolio:~
        </span>
      </div>

      {/* Output */}
      <div
        ref={outputRef}
        data-testid="terminal-output"
        role="log"
        aria-label={t.output_label}
        tabIndex={0}
        className="flex-1 space-y-0.5 overflow-y-auto p-3"
      >
        {showIntro && (
          <div className="pb-5 leading-5">
            <div className={LINE_STYLES.accent}>lucas-portfolio v1.0.0</div>
            <div className={LINE_STYLES.output}>{t.hint}</div>
          </div>
        )}
        {lines.map((line) => (
          <div key={line.id} className={`leading-5 ${LINE_STYLES[line.type]}`}>
            {line.content}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex shrink-0 items-center gap-2 border-t border-(--border) px-3 py-2">
        <span className="text-(--accent)">$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setTabState(null)
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-[16px] text-(--fg) caret-(--accent) placeholder:text-(--muted) sm:text-[13px]"
          aria-label={t.input_label}
          placeholder={t.placeholder}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  )
}
