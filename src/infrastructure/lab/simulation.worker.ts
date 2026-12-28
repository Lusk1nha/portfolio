import type { SimulationCommand, StartOptions } from "./protocol"
import { createRunner } from "./runner"

type Message =
  | (StartOptions & { type: "start"; canvas: OffscreenCanvas })
  | SimulationCommand

let runner: ReturnType<typeof createRunner> | undefined

self.onmessage = ({ data }: MessageEvent<Message>) => {
  if (data.type !== "start") {
    void runner?.then(({ send }) => send(data))
    return
  }
  runner = createRunner(data.canvas, data, (event) => self.postMessage(event))
  runner.catch(() => self.postMessage({ type: "fail" }))
}
