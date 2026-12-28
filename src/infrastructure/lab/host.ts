import type {
  SimulationCommand,
  SimulationEvent,
  StartOptions,
} from "./protocol"

export interface SimulationHost {
  send(command: SimulationCommand): void
  dispose(): void
}

export const canRunOffThread = () =>
  typeof Worker !== "undefined" &&
  "transferControlToOffscreen" in HTMLCanvasElement.prototype

/**
 * Starts a simulation in a worker, or on this thread where that is not
 * possible. Callers cannot tell which, beyond `canRunOffThread`.
 */
export function startSimulation(
  canvas: HTMLCanvasElement,
  options: StartOptions,
  report: (event: SimulationEvent) => void
): SimulationHost {
  if (canRunOffThread()) {
    const worker = new Worker(
      new URL("./simulation.worker.ts", import.meta.url),
      { type: "module" }
    )
    worker.onmessage = ({ data }: MessageEvent<SimulationEvent>) => report(data)
    worker.onerror = () => report({ type: "fail" })
    const offscreen = canvas.transferControlToOffscreen()
    worker.postMessage({ ...options, type: "start", canvas: offscreen }, [
      offscreen,
    ])
    return {
      send: (command) => worker.postMessage(command),
      dispose: () => worker.terminate(),
    }
  }

  let disposed = false
  const runner = Promise.all([import("./runner"), import("./sky")]).then(
    ([{ createRunner }, { createSky }]) =>
      createRunner(createSky(canvas), options, report)
  )
  runner.catch(() => report({ type: "fail" }))
  return {
    send: (command) => {
      runner.then(
        ({ send }) => !disposed && send(command),
        () => {}
      )
    },
    dispose: () => {
      disposed = true
      runner.then(
        ({ dispose }) => dispose(),
        () => {}
      )
    },
  }
}
