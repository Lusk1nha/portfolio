import type { SimulationCommand, StartOptions } from "./protocol"
import { start } from "./start"

type Message =
  | (StartOptions & { type: "start"; canvas: OffscreenCanvas })
  | SimulationCommand

let runner: ReturnType<typeof start> | undefined

self.onmessage = ({ data }: MessageEvent<Message>) => {
  if (data.type !== "start") {
    void runner?.then(({ send }) => send(data))
    return
  }
  runner = start(data.canvas, data, (event) => self.postMessage(event))
  // Also where a browser that cannot draw the picture ends up.
  runner.catch(() => self.postMessage({ type: "fail" }))
}
