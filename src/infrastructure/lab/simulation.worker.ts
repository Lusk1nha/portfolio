import type { SimulationCommand, StartOptions } from "./protocol"
import { createRunner } from "./runner"
import { createSky } from "./sky"

type Message =
  | (StartOptions & { type: "start"; canvas: OffscreenCanvas })
  | SimulationCommand

let runner: ReturnType<typeof createRunner> | undefined

self.onmessage = ({ data }: MessageEvent<Message>) => {
  if (data.type !== "start") {
    void runner?.then(({ send }) => send(data))
    return
  }
  // A browser that cannot draw the sky rejects here, like any other failure.
  runner = Promise.resolve(data.canvas)
    .then(createSky)
    .then((sky) => createRunner(sky, data, (event) => self.postMessage(event)))
  runner.catch(() => self.postMessage({ type: "fail" }))
}
