import type { ScreenPoint } from "@/domain/lab/camera"
import { compile, drawScreen, HEAD, sample, SCREEN_VERTEX } from "./gl"

/**
 * The mouth of a wormhole: a ball through which another world is seen, bending
 * the light of this one around it. It grows until this world is behind us.
 */
const FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D here;
uniform sampler2D there;
uniform vec2 centre;
uniform float aspect;
uniform float mouth; // its radius now, in heights of the picture
uniform float passed; // from 0 to 1
uniform float time;
out vec4 pixel;

vec3 through(sampler2D world, vec2 at) {
  return texture(world, clamp(at, 0.001, 0.999)).rgb;
}

void main() {
  vec2 square = vec2(aspect, 1);
  vec2 p = (uv - centre) * square;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  float x = r / mouth;
  float strength = smoothstep(0.0, 0.10, passed);
  vec3 colour;
  float edge = 1.5 * fwidth(r);

  // This world: light that passes close is bent, and dragged around.
  float bend = strength / max(x, 1.0);
  vec3 before;
  for (int i = 0; i < 3; i++) {
    float k = bend * (1.0 + float(i - 1) * 0.07);
    float swirl = k * k * k * 1.5;
    vec2 d = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * dir;
    before[i] = through(here, centre + d * (r - mouth * k * 1.25) / square)[i];
  }
  before *= 1.0 - 0.55 * strength * exp(-(x - 1.0) * 5.0);

  // The other one: whole inside the ball at first, all around us at the end.
  float q = min(x, 1.0);
  float ball = asin(q * 0.995) / 1.4709;
  vec2 inBall = 0.5 + dir * ball * vec2(0.5 / max(aspect, 1.0), 0.5) * 0.98;
  float arrive = smoothstep(0.45, 1.0, passed);
  vec2 at = mix(inBall, uv, arrive);
  float shear = (1.0 - arrive) * q * q * 0.012;
  vec3 after = vec3(through(there, at + dir * shear).r, through(there, at).g,
                    through(there, at - dir * shear).b);
  after *= mix(1.0 - 0.35 * pow(q, 6.0), 1.0, arrive);

  colour = mix(after, before, smoothstep(-edge, edge, r - mouth));
  // Light that went around it many times gathers in a ring.
  float off = (r - mouth) / (0.006 + mouth * 0.022);
  float flicker = 0.8 + 0.2 * sin(atan(p.y, p.x) * 7.0 + time * 9.0);
  float ring = exp(-off * off) + 0.32 * exp(-abs(off) * 0.42);
  colour += vec3(1.0, 0.62, 0.22) * ring * flicker * strength * (1.0 - passed * passed);
  pixel = vec4(colour, 1);
}`

/** Milliseconds from one world to the other. */
const CROSSING = 1700

export interface Passage {
  /** Pictures of the same shape: this world and the next. */
  readonly here: TexImageSource
  readonly there: TexImageSource
  /** Where it opens, from 0 to 1 and y upwards, and how large it already is. */
  readonly centre: ScreenPoint
  readonly radius: number
}

/** Draws the first instant. Calling the answer goes through. */
export function cross(
  canvas: HTMLCanvasElement,
  { here, there, centre, radius }: Passage
): () => Promise<void> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false })
  if (!gl) return () => Promise.resolve()
  const program = compile(gl, SCREEN_VERTEX, FRAGMENT)
  const upload = (picture: TexImageSource) => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR)
    }
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE)
    }
    return texture
  }
  const worlds = { here: upload(here), there: upload(there) }
  const aspect = canvas.width / canvas.height
  // Far enough to leave the furthest corner behind.
  const whole = Math.hypot(
    Math.max(centre.x, 1 - centre.x) * aspect,
    Math.max(centre.y, 1 - centre.y)
  )
  gl.viewport(0, 0, canvas.width, canvas.height)

  function draw(passed: number, time: number) {
    // It opens slowly and then rushes at us.
    const grown = passed * passed * (0.35 + 0.65 * passed)
    program.start()
    sample(gl!, program, worlds)
    gl!.uniform2f(program.at("centre"), centre.x, centre.y)
    gl!.uniform1f(program.at("aspect"), aspect)
    gl!.uniform1f(
      program.at("mouth"),
      radius * (1 - grown) + whole * 1.12 * grown
    )
    gl!.uniform1f(program.at("passed"), passed)
    gl!.uniform1f(program.at("time"), time)
    drawScreen(gl!)
  }

  draw(0, 0)
  return () =>
    new Promise((resolve) => {
      let started: number | undefined
      requestAnimationFrame(function frame(now) {
        started ??= now
        const passed = Math.min((now - started) / CROSSING, 1)
        draw(passed, (now - started) / 1000)
        if (passed < 1) requestAnimationFrame(frame)
        else {
          gl.getExtension("WEBGL_lose_context")?.loseContext()
          resolve()
        }
      })
    })
}
