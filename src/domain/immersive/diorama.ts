/** [right, up, front]. The picture is seen from the right, above and front. */
export type Point = readonly [x: number, y: number, z: number]

/** What a surface is made of. The theme decides how each one looks. */
export type Tone =
  | "floor"
  | "body"
  | "panel"
  | "line"
  | "text"
  /** The one amber: light where there is a screen, ink on paper. */
  | "accent"
  /** The colour of the project in that slot. */
  | "project"

export type Part =
  | "floor"
  | "terminal"
  | "gateway"
  | "queue"
  | "workers"
  | "database"
  | "cache"
  | "logs"
  | "projects"

/** A mark on the front of a solid, in fractions of its width and height. */
export interface Mark {
  readonly from: readonly [across: number, down: number]
  readonly to: readonly [across: number, down: number]
  readonly tone: Tone
}

export interface Solid {
  readonly part: Part
  readonly shape: "box" | "cylinder"
  /** Middle of its base. */
  readonly at: Point
  readonly size: Point
  readonly tone: Tone
  readonly marks?: readonly Mark[]
  /** Which project it stands for; the only solids that can be chosen. */
  readonly project?: number
  /** Its place in the queue. A picture that moves takes it from there on. */
  readonly slot?: number
}

/** A line of dashes on the floor, where data passes. */
export interface Trail {
  readonly points: readonly (readonly [x: number, z: number])[]
}

/** What packets do, from one thing to the next, along the trails. */
export interface Route extends Trail {
  /** When they leave, in steps of the queue; every round is the same. */
  readonly turns: readonly number[]
}

/** Steps of the queue in a round, and how far a packet goes in each. */
export const ROUND = 4
export const PACE = 2.4

export const lengthOf = ({ points }: Trail) =>
  points
    .slice(1)
    .reduce(
      (sum, [x, z], i) => sum + Math.hypot(x - points[i][0], z - points[i][1]),
      0
    )

/** A name painted on the floor, read from the left. Decoration only. */
export interface Sign {
  readonly part: Part
  readonly text: string
  /** Where the first letter starts. */
  readonly at: readonly [x: number, z: number]
}

export interface Diorama {
  readonly solids: readonly Solid[]
  readonly trails: readonly Trail[]
  readonly routes: readonly Route[]
  readonly signs: readonly Sign[]
}

/** The scene looks for the pointer among this many things at most. */
export const MOST_PROJECTS = 12

const box = (
  part: Part,
  at: Point,
  size: Point,
  tone: Tone,
  extra?: Partial<Solid>
): Solid => ({ part, shape: "box", at, size, tone, ...extra })

const mark = (
  left: number,
  top: number,
  right: number,
  bottom: number,
  tone: Tone
): Mark => ({ from: [left, top], to: [right, bottom], tone })

/** The same irregular lines for everyone: how long each line of text is. */
const LENGTHS = [0.62, 0.38, 0.75, 0.5, 0.84, 0.3, 0.68, 0.46, 0.57, 0.8]

function lines(
  count: number,
  tone: (line: number) => Tone,
  { left = 0.08, top = 0.1, wide = 0.84, tall = 0.82 } = {}
): Mark[] {
  const step = tall / count
  return Array.from({ length: count }, (_, i) =>
    mark(
      left + (i % 5 === 3 ? 0.06 : 0),
      top + i * step,
      left + wide * LENGTHS[(i * 7) % LENGTHS.length],
      top + (i + 0.5) * step,
      tone(i)
    )
  )
}

const terminal: Solid[] = [
  box("terminal", [0, 0, 0], [3.6, 0.22, 2.2], "panel"),
  box("terminal", [0, 0.22, 0], [3, 0.22, 1.5], "body"),
  box("terminal", [0, 0.44, 0], [2.7, 3.7, 0.7], "body", {
    marks: [
      mark(0.06, 0.05, 0.94, 0.95, "panel"),
      mark(0.12, 0.09, 0.16, 0.115, "line"),
      mark(0.19, 0.09, 0.23, 0.115, "line"),
      mark(0.26, 0.09, 0.3, 0.115, "accent"),
      ...lines(9, (i) => (i % 4 === 0 ? "accent" : "text"), {
        left: 0.13,
        top: 0.19,
        wide: 0.74,
        tall: 0.58,
      }),
      mark(0.13, 0.82, 0.17, 0.86, "accent"),
      mark(0.2, 0.815, 0.27, 0.865, "accent"),
    ],
  }),
]

const gateway: Solid[] = [
  box("gateway", [-7.2, 0, 3.6], [0.5, 2.5, 0.9], "body"),
  box("gateway", [-5.2, 0, 3.6], [0.5, 2.5, 0.9], "body"),
  box("gateway", [-6.2, 2.5, 3.6], [2.7, 0.5, 1.1], "body", {
    marks: [
      mark(0.08, 0.3, 0.92, 0.42, "accent"),
      mark(0.08, 0.62, 0.5, 0.74, "text"),
    ],
  }),
  box("gateway", [-6.2, 0, 3.6], [1.5, 0.08, 0.9], "accent"),
]

/** Packets stand on whole slots: some are taken, some are free. */
const SLOTS = [1, 1, 0, 1, 1, 1, 0, 1]

/** The row of slots: where the first one is, and from one to the next. */
export const QUEUE = {
  first: [-4, 0.3, 3.6] as Point,
  step: 0.86,
  slots: SLOTS.length,
}

const queue: Solid[] = [
  box("queue", [-1, 0, 3.6], [6.6, 0.3, 1.1], "body", {
    marks: SLOTS.map((_, i) =>
      mark(i / 8 + 0.02, 0.35, (i + 1) / 8 - 0.02, 0.6, "line")
    ),
  }),
  ...SLOTS.flatMap((taken, i) =>
    taken
      ? box(
          "queue",
          [QUEUE.first[0] + i * QUEUE.step, QUEUE.first[1], QUEUE.first[2]],
          [0.48, 0.48, 0.48],
          i === 4 ? "accent" : "panel",
          { slot: i }
        )
      : []
  ),
]

const workers: Solid[] = [0, 1, 2].flatMap((i) => {
  const at = (y: number): Point => [4.6, y, 3.3 - i * 1.7]
  return [
    box("workers", at(0), [1.7, 0.16, 1.2], "panel"),
    box("workers", at(0.16), [1.4, 1.1, 0.95], "body", {
      marks: [
        ...lines(4, () => "line", { tall: 0.6, wide: 0.6 }),
        mark(0.76, 0.12, 0.88, 0.26, i === 1 ? "accent" : "text"),
      ],
    }),
  ]
})

const database: Solid[] = [0, 1, 2, 3].flatMap((i): Solid[] => [
  {
    part: "database",
    shape: "cylinder",
    at: [6.2, i * 0.62, -4.2],
    size: [2.8, 0.5, 2.8],
    tone: "body",
  },
  {
    part: "database",
    shape: "cylinder",
    at: [6.2, i * 0.62 + 0.5, -4.2],
    size: [2.5, 0.12, 2.5],
    tone: i === 3 ? "panel" : "line",
  },
])

const cache: Solid[] = [
  box("cache", [2.6, 0, -4], [1.5, 0.2, 1.5], "panel"),
  box("cache", [2.6, 0.2, -4], [0.95, 0.95, 0.95], "body", {
    marks: [mark(0.2, 0.42, 0.8, 0.58, "accent")],
  }),
]

const logs: Solid[] = [
  box("logs", [-3.4, 0, -5.2], [7.6, 0.24, 1], "panel"),
  ...[0, 1, 2].map((i) =>
    box("logs", [-5.9 + i * 2.5, 0.24, -5.2], [2.3, 3.4, 0.36], "body", {
      marks: [
        mark(0.04, 0.03, 0.96, 0.97, "panel"),
        ...lines(
          12,
          // The newest line is the one being written.
          (line) =>
            i === 0 && line === 0 ? "accent" : line % 3 ? "line" : "text",
          { left: 0.1, wide: 0.8 }
        ),
      ],
    })
  ),
]

/** In an arc at the front, open towards who is looking. */
function shelf(count: number): Solid[] {
  if (count > MOST_PROJECTS) throw new RangeError("too many projects")
  const middle = Math.PI / 4
  const step = Math.min(0.165, 1.35 / Math.max(count - 1, 1))
  return Array.from({ length: count }, (_, i) => {
    const turn = middle - (i - (count - 1) / 2) * step
    const [x, z] = [Math.sin(turn) * 9.3, Math.cos(turn) * 9.3]
    return [
      box("projects", [x, 0, z], [0.92, 0.14, 0.58], "panel"),
      box("projects", [x, 0.14, z], [0.8, 1.25, 0.3], "body", {
        project: i,
        marks: [
          mark(0.12, 0.1, 0.88, 0.5, "project"),
          mark(0.12, 0.62, 0.7, 0.69, "text"),
          mark(0.12, 0.76, 0.5, 0.83, "line"),
        ],
      }),
    ]
  }).flat()
}

const trails: Trail[] = [
  {
    points: [
      [-9, 3.6],
      [-7.6, 3.6],
    ],
  },
  {
    points: [
      [-5, 3.6],
      [-4.3, 3.6],
    ],
  },
  {
    points: [
      [2.3, 3.6],
      [3.2, 3.6],
      [3.2, -0.1],
      [3.7, -0.1],
    ],
  },
  {
    points: [
      [3.2, 3.3],
      [3.7, 3.3],
    ],
  },
  {
    points: [
      [3.2, 1.6],
      [3.7, 1.6],
    ],
  },
  {
    points: [
      [5.5, 3.3],
      [6.6, 3.3],
      [6.6, -2.8],
    ],
  },
  {
    points: [
      [5.5, 1.6],
      [6.6, 1.6],
    ],
  },
  {
    points: [
      [5.5, -0.1],
      [6.6, -0.1],
    ],
  },
  {
    points: [
      [3.2, -0.1],
      [3.2, -3.2],
    ],
  },
  {
    points: [
      [3.4, -4],
      [4.8, -4],
    ],
  },
  {
    points: [
      [0, -1.1],
      [0, -4.7],
    ],
  },
  {
    points: [
      [-1.8, 0],
      [-6.2, 0],
      [-6.2, 3.1],
    ],
  },
]

const way = (...points: Trail["points"]) => ({ points })

/** The workers from the front to the back: where their trails are. */
const DOORS = [3.3, 1.6, -0.1]

/** Steps of the queue a worker takes with each packet. */
const WORK = 0.6

const fromQueue = (turn: number, ...rest: Trail["points"]): Route => ({
  ...way([2.3, 3.6], [3.2, 3.6], ...rest),
  turns: [turn],
})

/** What goes in on its turn comes out when it got there and was worked on. */
const after = (route: Route) =>
  route.turns.map((turn) => turn + lengthOf(route) / PACE + WORK)

const dispatched = DOORS.map((z, i) => fromQueue(i, [3.2, z], [3.7, z]))
const kept = fromQueue(3, [3.2, -3.2])

const routes: Route[] = [
  // Asked, let in, and put in line.
  { ...trails[0], turns: [0, 1, 2, 3] },
  { ...trails[1], turns: [0.5, 1.5, 2.5, 3.5] },
  // One leaves the line at every step: a worker each, and the cache.
  ...dispatched,
  kept,
  ...dispatched.map((route, i) => ({
    ...way([5.5, DOORS[i]], [6.6, DOORS[i]], [6.6, -2.8]),
    turns: after(route),
  })),
  { ...trails[9], turns: after(kept) },
  // The terminal writes down all it does, and asks for more.
  { ...trails[10], turns: [0, 2] },
  { ...trails[11], turns: [1, 3] },
]

const signs: Sign[] = [
  { part: "terminal", text: "terminal", at: [-1.7, 1.85] },
  { part: "gateway", text: "gateway", at: [-7.4, 5] },
  { part: "queue", text: "queue", at: [-4.2, 5] },
  { part: "workers", text: "workers", at: [3.3, 4.7] },
  { part: "database", text: "database", at: [4.9, -2.15] },
  { part: "cache", text: "cache", at: [1.9, -2.75] },
  { part: "logs", text: "logs", at: [-7.1, -3.9] },
]

/** A system at work, as a table of parts. Every picture is made from this. */
export function createDiorama(projects: number): Diorama {
  return {
    solids: [
      box("floor", [0, -0.4, 1.7], [20, 0.4, 17], "floor"),
      ...logs,
      ...cache,
      ...database,
      ...terminal,
      ...workers,
      ...queue,
      ...gateway,
      ...shelf(projects),
    ],
    trails,
    routes,
    signs,
  }
}
