/** What every picture of the lab is made with: HDR layers, glow, tone. */

export const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
`

/** One triangle over everything, without a buffer. */
export const SCREEN_VERTEX = `${HEAD}
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0, 1);
}`

/** A nine tap blur along \`stride\`, also used to shrink a picture. */
const BLUR_FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D source;
uniform vec2 stride;
out vec4 light;
void main() {
  vec3 sum = texture(source, uv).rgb * 0.2270;
  sum += (texture(source, uv + stride * 1.3846).rgb
        + texture(source, uv - stride * 1.3846).rgb) * 0.3162;
  sum += (texture(source, uv + stride * 3.2308).rgb
        + texture(source, uv - stride * 3.2308).rgb) * 0.0703;
  light = vec4(sum, 1);
}`

/** Distant stars, fixed to the direction we look in. Needs nothing else. */
export const BACKDROP = `
float hash(vec3 p) {
  p = fract(p * 0.3183 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

// Stars far beyond both galaxies, fixed to the direction we look in.
vec3 backdrop(vec3 ray) {
  vec3 sum = vec3(0);
  for (int i = 0; i < 2; i++) {
    vec3 q = ray * (90.0 + 80.0 * float(i));
    vec3 cell = floor(q);
    float lit = hash(cell + float(i) * 7.0);
    vec3 centre = cell + 0.3 + 0.4 * vec3(
      hash(cell + 3.1), hash(cell + 5.7), hash(cell + 9.2));
    float d = length(q - centre);
    float bright = step(0.955, lit) * smoothstep(0.13, 0.0, d);
    sum += bright * mix(vec3(1, 0.75, 0.5), vec3(0.6, 0.75, 1),
                        hash(cell + 1.3)) * (0.15 + 0.6 * hash(cell + 2.2));
  }
  return sum;
}
`

/** Film-like response, gamma, and noise that hides the steps of dark skies. */
export const ACES = `
vec3 tone(vec3 light) {
  light = light * (2.51 * light + 0.03) / (light * (2.43 * light + 0.59) + 0.14);
  light = pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2));
  return light + (hash(vec3(gl_FragCoord.xy, 1)) - 0.5) / 255.0;
}
`

/** Sides of the block of random numbers noise is read from. */
const GRAIN = 64

/** Smooth noise read from a texture: many layers of it are cheap. */
export const NOISE = `
precision highp sampler3D;
uniform sampler3D grain;
vec4 noise4(vec3 p) {
  vec3 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return textureLod(grain, (i + f + 0.5) / ${GRAIN}.0, 0.0);
}
/** The same without the steps texture units leave when seen this close. */
vec4 broad(vec3 p) {
  ivec3 i = ivec3(floor(p));
  vec3 f = p - floor(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec4 sum = vec4(0);
  for (int k = 0; k < 8; k++) {
    ivec3 c = ivec3(k & 1, (k >> 1) & 1, k >> 2);
    vec3 w = mix(1.0 - f, f, vec3(c));
    sum += texelFetch(grain, (i + c) & ${GRAIN - 1}, 0) * w.x * w.y * w.z;
  }
  return sum;
}
float noise(vec3 p) { return noise4(p).x; }
float fbm(vec3 p, int layers) {
  float sum = 0.0, gain = 0.5;
  for (int i = 0; i < layers; i++) {
    sum += noise(p) * gain;
    p = p.yzx * 2.07 + 11.7;
    gain *= 0.5;
  }
  return sum;
}
`

type Gl = WebGL2RenderingContext

/** The numbers behind `NOISE`, the same for everyone. */
export function createGrain(gl: Gl) {
  const values = new Uint8Array(GRAIN ** 3 * 4)
  let seed = 1
  for (let i = 0; i < values.length; i++) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 1013904223
    values[i] = seed >>> 24
  }
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_3D, texture)
  gl.texImage3D(
    gl.TEXTURE_3D,
    0,
    gl.RGBA8,
    GRAIN,
    GRAIN,
    GRAIN,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    values
  )
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  /** Offers it to a program, away from the units `sample` uses. */
  return (program: Program) => {
    gl.activeTexture(gl.TEXTURE7)
    gl.bindTexture(gl.TEXTURE_3D, texture)
    gl.uniform1i(program.at("grain"), 7)
  }
}

/** Throws where there is no WebGL2 or no way to add light up beyond white. */
export function openGl(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  }) as Gl | null
  if (!gl) throw new Error("no webgl2")
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  ) {
    throw new Error("no hdr buffers")
  }
  return gl
}

export function compile(gl: Gl, vertex: string, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl
      .getAttachedShaders(program)!
      .map((shader) => gl.getShaderInfoLog(shader))
    throw new Error([gl.getProgramInfoLog(program), ...logs].join("\n"))
  }
  const places = new Map<string, WebGLUniformLocation | null>()
  return {
    start: () => gl.useProgram(program),
    at(name: string) {
      if (!places.has(name)) {
        places.set(name, gl.getUniformLocation(program, name))
      }
      return places.get(name)!
    },
  }
}

export type Program = ReturnType<typeof compile>

/** One triangle over everything; it needs no buffer. */
export function drawScreen(gl: Gl) {
  gl.bindVertexArray(null)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

/** Binds each texture to the sampler of the same name. */
export function sample(
  gl: Gl,
  program: Program,
  textures: Record<string, WebGLTexture>
) {
  Object.entries(textures).forEach(([name, texture], unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(program.at(name), unit)
  })
}

export function createTexture(gl: Gl, filter: number, wrap: number) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, filter],
    [gl.TEXTURE_MAG_FILTER, filter],
    [gl.TEXTURE_WRAP_S, wrap],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value)
  }
  return texture
}

/** HDR pictures to draw into, each the screen's size divided by its number. */
export function createLayers<Name extends string>(
  gl: Gl,
  shrink: Record<Name, number>,
  withDepth = false
) {
  interface Layer {
    readonly texture: WebGLTexture
    readonly frame: WebGLFramebuffer
    readonly depth: WebGLRenderbuffer | null
    readonly width: number
    readonly height: number
  }
  let layers = {} as Record<Name, Layer>

  function create(width: number, height: number): Layer {
    const texture = createTexture(gl, gl.LINEAR, gl.CLAMP_TO_EDGE)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, width, height)
    const frame = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    )
    const depth = withDepth ? gl.createRenderbuffer() : null
    if (depth) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
      gl.renderbufferStorage(
        gl.RENDERBUFFER,
        gl.DEPTH_COMPONENT24,
        width,
        height
      )
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        depth
      )
    }
    return { texture, frame, depth, width, height }
  }

  return {
    resize(width: number, height: number) {
      for (const layer of Object.values<Layer>(layers)) {
        gl.deleteTexture(layer.texture)
        gl.deleteFramebuffer(layer.frame)
        gl.deleteRenderbuffer(layer.depth)
      }
      layers = Object.fromEntries(
        Object.entries<number>(shrink).map(([name, by]) => [
          name,
          create(
            Math.max(Math.ceil(width / by), 1),
            Math.max(Math.ceil(height / by), 1)
          ),
        ])
      ) as Record<Name, Layer>
    },
    at: (name: Name) => layers[name].texture,
    /** What is drawn next lands here; null is the screen. */
    into(name: Name | null) {
      const { frame, width, height } = name
        ? layers[name]
        : { frame: null, width: gl.canvas.width, height: gl.canvas.height }
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.viewport(0, 0, width, height)
      return { width, height }
    },
  }
}

/** Light spilling around what is bright: a near `glow` and a wide `haze`. */
export function createGlow(gl: Gl) {
  const blur = compile(gl, SCREEN_VERTEX, BLUR_FRAGMENT)
  const layers = createLayers(gl, { glow: 4, glow2: 4, haze: 16, haze2: 16 })
  type Name = Parameters<typeof layers.at>[0]

  function soften(from: WebGLTexture, to: Name, x: number, y: number) {
    const { width, height } = layers.into(to)
    sample(gl, blur, { source: from })
    gl.uniform2f(blur.at("stride"), x / width, y / height)
    drawScreen(gl)
  }

  return {
    resize: layers.resize,
    /** `extra` may add light of its own before it is spread. */
    spread(from: WebGLTexture, extra?: () => void) {
      blur.start()
      soften(from, "glow", 0.5, 0)
      extra?.()
      blur.start()
      soften(layers.at("glow"), "glow2", 0, 1)
      soften(layers.at("glow2"), "glow", 1, 0)
      soften(layers.at("glow"), "haze", 1, 0)
      soften(layers.at("haze"), "haze2", 0, 1.6)
      soften(layers.at("haze2"), "haze", 1.6, 0)
      soften(layers.at("haze"), "haze2", 0, 1)
      soften(layers.at("haze2"), "haze", 1, 0)
    },
    textures: () => ({ glow: layers.at("glow"), haze: layers.at("haze") }),
  }
}
