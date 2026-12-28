import { cross } from "@/infrastructure/lab/wormhole"

/** Enough for a picture that is bent and in motion. */
const WIDEST = 1600

/**
 * What a stage shows, as one picture of its shape: the poster, and over it the
 * two sides of `running`, each on its side of the line.
 */
async function pictureOf(
  poster: string,
  stage: HTMLElement,
  running?: HTMLElement
): Promise<HTMLCanvasElement> {
  const { offsetWidth, offsetHeight } = stage
  const scale = Math.min(WIDEST / offsetWidth, window.devicePixelRatio, 2)
  const picture = document.createElement("canvas")
  const width = (picture.width = Math.round(offsetWidth * scale))
  const height = (picture.height = Math.round(offsetHeight * scale))
  const context = picture.getContext("2d")!

  const image = new Image()
  image.src = poster
  await image.decode()
  const cover = Math.max(width / image.width, height / image.height)
  const [w, h] = [image.width * cover, image.height * cover]
  context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)

  const sides = running?.querySelectorAll<HTMLCanvasElement>(
    "canvas[data-shown=true]"
  )
  const split = Number(running?.style.getPropertyValue("--split") || 50) / 100
  sides?.forEach((side, i) => {
    context.save()
    context.beginPath()
    // One side alone fills the stage.
    if (sides.length === 1) context.rect(0, 0, width, height)
    else if (i === 0) context.rect(0, 0, width * split, height)
    else context.rect(width * split, 0, width, height)
    context.clip()
    context.drawImage(side, 0, 0, width, height)
    context.restore()
  })
  return picture
}

/**
 * Gets both worlds ready while the visitor still sees the first one. Calling
 * the answer goes through, from where the small `world` is on the screen.
 */
export async function open(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  { from, to, world }: { from: string; to: string; world: DOMRect }
): Promise<() => Promise<void>> {
  const there = await pictureOf(to, stage)
  // Last, so that a running world is caught where it is.
  const here = await pictureOf(from, stage, stage)
  const box = stage.getBoundingClientRect()
  canvas.width = here.width
  canvas.height = here.height
  return cross(canvas, {
    here,
    there,
    centre: {
      x: (world.left + world.width / 2 - box.left) / box.width,
      y: 1 - (world.top + world.height / 2 - box.top) / box.height,
    },
    radius: world.height / 2 / box.height,
  })
}
