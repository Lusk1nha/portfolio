import { PerspectiveCamera, Spherical, Vector3 } from "three"
import type { Diorama } from "@/domain/immersive/diorama"
import type { Station } from "@/domain/immersive/stations"
import { createGaze } from "./gaze"
import { createJourney } from "./journey"
import { FOV, poseOf } from "./pose"
import type { Scope } from "./scope"

const RADIANS = Math.PI / 180

/** The camera, where it goes and how it answers to the hand on the canvas. */
export function createCamera(
  canvas: HTMLCanvasElement,
  diorama: Diorama,
  start: Station,
  scope: Scope
) {
  const camera = new PerspectiveCamera(FOV, 1, 1, 120)
  const gaze = createGaze()
  let station = start
  const pose = () => poseOf(station, diorama, camera.aspect)
  const journey = createJourney(pose())

  let hand: number | null = null
  scope.listen(canvas, "pointerdown", (event: PointerEvent) => {
    if (hand !== null || event.button !== 0) return
    hand = event.pointerId
    canvas.setPointerCapture(hand)
    gaze.grab(event.clientX, event.clientY)
  })
  scope.listen(canvas, "pointermove", (event: PointerEvent) => {
    if (event.pointerId === hand) gaze.drag(event.clientX, event.clientY)
    // A finger is only somewhere while it touches.
    if (event.pointerType !== "mouse") return
    const { left, top, width, height } = canvas.getBoundingClientRect()
    gaze.hover(
      ((event.clientX - left) / width) * 2 - 1,
      ((event.clientY - top) / height) * 2 - 1
    )
  })
  // However the hand lets go: raised, or taken by the browser or the system.
  scope.listen(canvas, "lostpointercapture", (event: PointerEvent) => {
    if (event.pointerId !== hand) return
    hand = null
    gaze.release()
  })
  scope.listen(canvas, "pointerleave", () => gaze.hover(0, 0))
  // Two fingers still zoom the page; one turns the scene.
  canvas.style.touchAction = "pinch-zoom"

  const offset = new Vector3()
  const around = new Spherical()
  let last: number | null = null

  return {
    camera,
    goTo(next: Station) {
      if (next.id === station.id) return
      station = next
      journey.travel(pose())
    },
    /** A new shape of picture: another distance to the same stop. */
    reshape(aspect: number) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      if (journey.travelling()) journey.travel(pose())
      else journey.place(pose())
    },
    tick(now: number) {
      journey.tick(now)
      gaze.tick(last === null ? 0 : now - last)
      last = now

      const { eye, target } = journey.view
      around.setFromVector3(offset.subVectors(eye, target))
      around.theta += gaze.turn.yaw * RADIANS
      around.phi -= gaze.turn.pitch * RADIANS
      camera.position.setFromSpherical(around).add(target)
      camera.lookAt(target)
    },
  }
}
