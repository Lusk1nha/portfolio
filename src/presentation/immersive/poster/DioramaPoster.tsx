import { type CSSProperties, memo, useEffect, useMemo, useState } from "react"
import {
  createDiorama,
  type Mark,
  type Part,
  type Sign,
  type Solid,
  type Trail,
} from "@/domain/immersive/diorama"
import type { Station } from "@/domain/immersive/stations"
import {
  facesOf,
  type Flat,
  onFront,
  paintOrder,
  project,
  roundOf,
} from "./isometric"

const at = (value: number) => value.toFixed(2)
const points = (corners: readonly Flat[]) =>
  corners.map(([x, y]) => `${at(x)},${at(y)}`).join(" ")

const isOn = (parts: readonly Part[], part: Part) =>
  part === "floor" || parts.includes(part)

function MarkShape({ solid, mark }: { solid: Solid; mark: Mark }) {
  const { from, to, tone } = mark
  const corners = [from, [to[0], from[1]], to, [from[0], to[1]]] as const
  return (
    <polygon
      className="im-mark"
      data-tone={tone}
      points={points(corners.map((corner) => onFront(solid, corner)))}
    />
  )
}

function SolidShape({ solid }: { solid: Solid }) {
  if (solid.shape === "cylinder") {
    const { cx, cy, rx, ry, height } = roundOf(solid)
    const [left, right] = [at(cx - rx), at(cx + rx)]
    return (
      <>
        <path
          className="im-front"
          d={`M${left} ${at(cy)}v${height}A${at(rx)} ${at(ry)} 0 0 0 ${right} ${at(cy + height)}v${-height}z`}
        />
        <ellipse className="im-top" cx={cx} cy={cy} rx={rx} ry={ry} />
      </>
    )
  }
  const { top, front, right } = facesOf(solid)
  return (
    <>
      <polygon className="im-right" points={points(right)} />
      <polygon className="im-front" points={points(front)} />
      <polygon className="im-top" points={points(top)} />
      {solid.marks?.map((mark, i) => (
        <MarkShape key={i} solid={solid} mark={mark} />
      ))}
    </>
  )
}

/** Lines of the grid painted on the floor, one a unit. */
function floorGrid({ at: [x, y, z], size: [w, h, d] }: Solid) {
  const line = (a: readonly [number, number], b: readonly [number, number]) =>
    [a, b]
      .map(([px, pz], i) => {
        const [left, top] = project([px, y + h, pz])
        return `${i ? "L" : "M"}${at(left)} ${at(top)}`
      })
      .join("")
  const [left, right] = [x - w / 2, x + w / 2]
  const [back, front] = [z - d / 2, z + d / 2]
  const count = (length: number) => Array.from({ length: length - 1 })
  return [
    ...count(w).map((_, i) =>
      line([left + i + 1, back], [left + i + 1, front])
    ),
    ...count(d).map((_, i) =>
      line([left, back + i + 1], [right, back + i + 1])
    ),
  ].join("")
}

const trailPath = ({ points }: Trail) =>
  points
    .map(
      ([x, z], i) => `${i ? "L" : "M"}${project([x, 0, z]).map(at).join(" ")}`
    )
    .join("")

function SignShape({ sign, on }: { sign: Sign; on: boolean }) {
  const [x, y] = project([sign.at[0], 0, sign.at[1]])
  // Lying on the floor: along the right axis, its height along the front one.
  return (
    <text
      className="im-sign"
      data-away={!on}
      transform={`matrix(.866 .5 -.866 .5 ${at(x)} ${at(y)})`}
    >
      {sign.text}
    </text>
  )
}

interface Props {
  station: Station
  /** One colour per project, in the order of the shelf. */
  colors: readonly string[]
  chosen: number | null
  onChoose: (project: number) => void
}

/** The solids only change with what is chosen or in focus, not with the view. */
const World = memo(function World({
  parts,
  colors,
  chosen,
  onChoose,
}: Omit<Props, "station"> & { parts: readonly Part[] }) {
  const { floor, solids, trails, signs } = useMemo(() => {
    const { solids, ...rest } = createDiorama(colors.length)
    const [floor, ...others] = paintOrder(solids)
    return { floor, solids: others, ...rest }
  }, [colors.length])
  const [glowX, glowY] = project([0, 0, 1.6])

  return (
    <>
      <g data-tone="floor">
        <SolidShape solid={floor} />
        <path className="im-grid" d={floorGrid(floor)} />
      </g>
      <ellipse
        className="im-glow"
        cx={glowX}
        cy={glowY}
        rx={6}
        ry={3.4}
        fill="url(#im-glow)"
      />
      {trails.map((trail, i) => (
        <path key={i} className="im-trail" d={trailPath(trail)} />
      ))}
      {signs.map((sign) => (
        <SignShape key={sign.text} sign={sign} on={isOn(parts, sign.part)} />
      ))}
      {solids.map((solid, i) => {
        const { part, tone, project } = solid
        const choice = project !== undefined && {
          "data-chosen": project === chosen,
          onClick: () => onChoose(project),
          style: { "--project": colors[project] } as CSSProperties,
        }
        return (
          <g
            key={i}
            data-tone={tone}
            data-away={!isOn(parts, part)}
            {...(choice && { className: "im-cartridge", ...choice })}
          >
            <SolidShape solid={solid} />
          </g>
        )
      })}
    </>
  )
})

/** Half of the picture's square, in its own units. */
const HALF = 50

/** Where the first picture starts: nose to the screen of the terminal. */
const SCREEN: Pick<Station, "look" | "span"> = {
  look: [0, 2.6, 0.35],
  span: 2.6,
}

/**
 * The diorama as a drawing: the same table of parts the scene is built from,
 * seen from one fixed angle. It says nothing the panels do not say.
 */
export function DioramaPoster({ station, ...world }: Props) {
  const [arrived, setArrived] = useState(false)
  useEffect(() => {
    // One frame at the start, for the way back from it to be seen.
    const frame = requestAnimationFrame(() => setArrived(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const { look, span } = arrived ? station : SCREEN
  const [x, y] = project(look)
  const scale = (HALF * 2) / span

  return (
    <svg
      aria-hidden
      className="im-picture"
      viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`}
    >
      <defs>
        <radialGradient id="im-glow">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g
        className="im-world"
        style={{
          transform: `scale(${at(scale)}) translate(${at(-x)}px, ${at(-y)}px)`,
        }}
      >
        <World parts={station.parts} {...world} />
      </g>
    </svg>
  )
}
