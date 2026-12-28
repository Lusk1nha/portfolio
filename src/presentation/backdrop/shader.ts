/** One pixel of the canvas covers this many of the screen: cheap, and dithered. */
const CELL = 4

/** How much of the distance to the pointer the light covers each frame. */
const FOLLOW = 0.14

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 light;
uniform vec3 color;
uniform float time;

// Ordered 4x4 dither, built from the 2x2 one. Coordinates are wrapped first:
// squaring a large one loses the fraction on GPUs with short floats.
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) {
  vec2 cell = mod(floor(a), 4.0);
  return bayer2(cell * 0.5) * 0.25 + bayer2(cell);
}

void main() {
  vec2 at = gl_FragCoord.xy;
  float spot = smoothstep(70.0, 0.0, distance(at, light));
  vec2 uv = at / size;
  float wave = sin(uv.x * 7.0 + time) * sin(uv.y * 5.0 - time * 0.7);
  float level = spot * 0.55 + max(wave, 0.0) * 0.12 * uv.y;
  float on = step(bayer4(at) + 0.04, level);
  float alpha = on * 0.18;
  gl_FragColor = vec4(color * alpha, alpha);
}`

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

/**
 * Amber dither that follows the pointer, behind the hero. Returns how to stop
 * it; without WebGL it does nothing and the CSS grid stands alone.
 */
export function mountShader(
  canvas: HTMLCanvasElement,
  onFrame: (callback: () => void) => () => void
): () => void {
  // A software renderer would cost more than the effect is worth.
  const gl = canvas.getContext("webgl", {
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return () => {}

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {}
  gl.useProgram(program)

  // A triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  const corners = new Float32Array([-1, -1, 3, -1, -1, 3])
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const uSize = uniform("size")
  const uLight = uniform("light")
  const uColor = uniform("color")
  const uTime = uniform("time")

  const resize = () => {
    canvas.width = Math.ceil(canvas.clientWidth / CELL)
    canvas.height = Math.ceil(canvas.clientHeight / CELL)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uSize, canvas.width, canvas.height)
  }

  const recolor = () => {
    const accent = getComputedStyle(canvas).getPropertyValue("--accent").trim()
    const [r, g, b] = rgb(accent)
    gl.uniform3f(uColor, r, g, b)
  }

  const target = { x: -999, y: -999 }
  const light = { ...target }
  const follow = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    target.x = (event.clientX - box.left) / CELL
    target.y = (box.bottom - event.clientY) / CELL
  }

  let visible = true
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  const size = new ResizeObserver(resize)
  const theme = new MutationObserver(recolor)

  view.observe(canvas)
  size.observe(canvas)
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] })
  window.addEventListener("pointermove", follow, { passive: true })
  resize()
  recolor()

  const started = performance.now()
  const stopClock = onFrame(() => {
    if (!visible) return
    light.x += (target.x - light.x) * FOLLOW
    light.y += (target.y - light.y) * FOLLOW
    gl.uniform2f(uLight, light.x, light.y)
    gl.uniform1f(uTime, (performance.now() - started) / 4000)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })

  return () => {
    stopClock()
    view.disconnect()
    size.disconnect()
    theme.disconnect()
    window.removeEventListener("pointermove", follow)
    gl.clear(gl.COLOR_BUFFER_BIT)
  }
}
