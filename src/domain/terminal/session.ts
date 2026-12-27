import type { OutputLine } from "./command"

export type SessionLine = OutputLine & { readonly id: number }

/** A command the terminal types by itself. */
export interface Script {
  readonly command: string
  readonly output: readonly OutputLine[]
}

interface Screen {
  readonly lines: readonly SessionLine[]
  readonly nextId: number
}

export type SessionState = Screen &
  (
    | { readonly phase: "idle" }
    | {
        readonly phase: "playing"
        readonly script: Script
        readonly typed: number
      }
  )

export type SessionAction =
  | { type: "tick" }
  | { type: "skip" }
  | { type: "print"; lines: readonly OutputLine[] }
  | { type: "clear" }

function append(screen: Screen, lines: readonly OutputLine[]): Screen {
  return {
    lines: [
      ...screen.lines,
      ...lines.map((line, i) => ({ ...line, id: screen.nextId + i })),
    ],
    nextId: screen.nextId + lines.length,
  }
}

function finish(state: SessionState): SessionState {
  if (state.phase !== "playing") return state
  const { command, output } = state.script
  return {
    phase: "idle",
    ...append(state, [{ type: "command", content: `$ ${command}` }, ...output]),
  }
}

export function createSession(
  intro: readonly OutputLine[],
  script?: Script
): SessionState {
  const screen = append({ lines: [], nextId: 0 }, intro)
  return script
    ? { ...screen, phase: "playing", script, typed: 0 }
    : { ...screen, phase: "idle" }
}

export function sessionReducer(
  state: SessionState,
  action: SessionAction
): SessionState {
  switch (action.type) {
    case "tick": {
      if (state.phase !== "playing") return state
      const typed = state.typed + 1
      return typed < state.script.command.length
        ? { ...state, typed }
        : finish(state)
    }
    case "skip":
      return finish(state)
    case "print": {
      const ready = finish(state)
      return { ...ready, ...append(ready, action.lines) }
    }
    case "clear":
      return { phase: "idle", lines: [], nextId: state.nextId }
  }
}
