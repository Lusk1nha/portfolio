import { useEffect, useRef, useState, type MouseEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { EXPERIMENTS, type ExperimentId } from "@/domain/lab/experiments"
import { useLanguage } from "@/presentation/contexts/useLanguage"
import { useHydrated } from "@/presentation/hooks/useHydrated"
import { useMotionPolicy } from "@/presentation/motion/useMotionPolicy"
import { bringIntoView } from "./bringIntoView"
import { Race } from "./Race"

const posterOf = (id: ExperimentId) => `/lab/${id}.webp`

function useFullscreen() {
  const element = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const update = () => setActive(document.fullscreenElement !== null)
    document.addEventListener("fullscreenchange", update)
    return () => document.removeEventListener("fullscreenchange", update)
  }, [])
  // Refused or missing (iPhone): the page is still there as it was.
  const toggle = () =>
    void (
      active
        ? document.exitFullscreen()
        : element.current?.requestFullscreen?.()
    )?.catch(() => {})
  return { element, active, toggle }
}

/**
 * The experiments on one stage, one at a time, each at an address of its own.
 * The others wait as small worlds at the foot of it; going to one opens a
 * wormhole there, and the visitor falls through.
 */
export function LabDeck() {
  const { t } = useLanguage()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const hydrated = useHydrated()
  const animate = useMotionPolicy()?.animate
  const { element, active: fullscreen, toggle } = useFullscreen()
  const passage = useRef<HTMLCanvasElement>(null)
  const crossing = useRef(false)
  /** A canvas keeps its context for life: each crossing gets a new one. */
  const [crossings, setCrossings] = useState(0)
  /** The one to start by itself: the visitor came from one that was running. */
  const [carried, setCarried] = useState<ExperimentId>()

  // The server does not know the address after the #.
  const asked = hydrated && EXPERIMENTS.find(({ id }) => `#${id}` === hash)
  const current = (asked || EXPERIMENTS[0]).id

  async function travel(event: MouseEvent<HTMLElement>, id: ExperimentId) {
    // New tabs and windows are the browser's business.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const deck = element.current
    const canvas = passage.current
    if (id === current || crossing.current || !deck || !canvas) return

    const stage = deck.querySelector<HTMLElement>(`#${current} [data-status]`)!
    const running = stage.dataset.status === "running"
    bringIntoView(stage, animate)
    const arrive = () => {
      // The visitor may have left the page meanwhile.
      if (!element.current) return
      setCarried(running ? id : undefined)
      navigate(`#${id}`, { preventScrollReset: true })
    }
    if (!animate) return arrive()

    crossing.current = true
    const world = event.currentTarget
      .querySelector("img")!
      .getBoundingClientRect()
    try {
      const { open } = await import("./passage")
      const cross = await open(canvas, stage, {
        from: posterOf(current),
        to: posterOf(id),
        world,
      })
      canvas.hidden = false
      arrive()
      await cross()
    } catch {
      // A crossing that cannot be drawn is not worth missing the world for.
      arrive()
    } finally {
      crossing.current = false
      setCrossings((count) => count + 1)
    }
  }

  return (
    <div
      ref={element}
      data-deck
      className="relative left-1/2 w-dvw -translate-x-1/2 bg-(--bg) [--stage:max(calc(100svh-13.5rem),30rem)] [&:fullscreen]:left-0 [&:fullscreen]:translate-x-0 [&:fullscreen]:[--stage:calc(100svh-7.5rem)]"
    >
      {EXPERIMENTS.map((experiment, i) => {
        const { id } = experiment
        const active = id === current
        return (
          <article
            key={id}
            // The whole stage is the target of #id, or its top would end up
            // under the header with only the title in sight.
            id={id}
            aria-labelledby={`${id}-title`}
            // Without JavaScript they are simply all there, one after another.
            className={active ? "" : "mt-24 [@media(scripting:enabled)]:hidden"}
          >
            <Race
              // Leaving a world ends it: they are heavy, even when paused.
              key={String(active)}
              experiment={experiment}
              first={i === 0}
              autoStart={active && carried === id}
              fullscreen={fullscreen}
              onFullscreen={toggle}
            />
          </article>
        )
      })}

      <canvas
        key={crossings}
        ref={passage}
        hidden
        aria-hidden
        className="absolute inset-x-0 top-0 z-20 h-(--stage) w-full"
      />

      <nav
        aria-label={t.lab.worlds}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-(--stage) items-end justify-center gap-3 pb-4 text-white sm:gap-8 sm:pb-5 [@media(scripting:none)]:hidden"
      >
        {EXPERIMENTS.map(({ id }) => (
          <Link
            key={id}
            to={`#${id}`}
            preventScrollReset
            aria-current={id === current ? "true" : undefined}
            onPointerEnter={() => void (new Image().src = posterOf(id))}
            onClick={(event) => void travel(event, id)}
            className="group pointer-events-auto flex w-24 flex-col items-center gap-1.5 text-center sm:w-32"
          >
            <span className="relative size-14 rounded-full transition-transform duration-300 group-hover:-translate-y-1 group-aria-[current=true]:translate-y-0 sm:size-16">
              <img
                // The whole one is only fetched for the crossing.
                src={`/lab/${id}-small.webp`}
                alt=""
                width={192}
                height={192}
                decoding="async"
                draggable={false}
                className="size-full rounded-full object-cover"
              />
              {/* The shine and the shade that make a ball of it. */}
              <span className="absolute inset-0 rounded-full bg-radial-[at_32%_26%] from-white/45 via-transparent via-35% to-black/70 shadow-[0_0_0_1px_rgb(255_255_255/0.45)] group-hover:shadow-[0_0_0_2px_#fff] group-aria-[current=true]:shadow-[0_0_0_2px_#ff9f38,0_0_24px_rgb(255_159_56/0.55)]" />
            </span>
            <span className="min-h-8 text-[12px] leading-tight text-balance [text-shadow:0_0_6px_#000,0_0_2px_#000] sm:text-[13px]">
              {t.lab.experiments[id].title}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
