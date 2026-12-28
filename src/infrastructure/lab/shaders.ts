/** GLSL for the sky. Light is added up in HDR and only toned down at the end. */

const HEAD = `#version 300 es
precision highp float;
`

/** Shared by stars and gas: where a body lands and what colour it burns. */
const BODY = `${HEAD}
layout(location = 0) in float x;
layout(location = 1) in float y;
layout(location = 2) in float z;
layout(location = 3) in float origin;
uniform vec3 eye;
uniform mat3 basis; // right, up, forward
uniform vec2 lens;
uniform vec2 screen;
uniform float flux;
uniform float burst;
out vec3 colour;

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

vec3 place() {
  vec3 p = (vec3(x, y, z) - eye) * basis;
  gl_Position = p.z < 2.0 ? vec4(2, 2, 2, 1) : vec4(p.xy * lens, 0, p.z);
  return p;
}

// Old amber stars in the middle, young blue ones in the arms.
vec3 burn(float seed) {
  float galaxy = floor(origin);
  float r = fract(origin);
  vec3 core = mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.52, 0.27), galaxy);
  vec3 body = mix(vec3(1.0, 0.80, 0.62), vec3(1.0, 0.70, 0.66), galaxy);
  vec3 rim = mix(vec3(0.26, 0.52, 1.0), vec3(0.62, 0.36, 1.0), galaxy);
  float jitter = (seed - 0.5) * 0.25;
  vec3 c = mix(core, body, smoothstep(0.04, 0.26, r + jitter));
  return mix(c, rim, smoothstep(0.2, 0.62, r + jitter));
}
`

export const STAR_VERTEX = `${BODY}
void main() {
  vec3 p = place();
  float seed = hash(float(gl_VertexID));
  float kind = hash(float(gl_VertexID) + 0.37);
  float near = 300.0 / max(p.z, 40.0);
  float giant = step(0.9975, kind);
  float nursery = step(0.965, kind) * (1.0 - giant) * step(0.25, fract(origin));

  colour = burn(seed);
  // Clouds where stars are being born glow pink, more so as galaxies meet.
  colour = mix(colour, vec3(1.0, 0.20, 0.42) * (1.4 + burst * 2.5), nursery);
  colour *= 0.35 + seed * seed * 1.6;
  colour *= 1.0 + giant * 16.0;

  float size = screen.y / 1000.0 * near * (1.25 + giant * 1.9 + nursery * 0.5);
  gl_PointSize = clamp(size, 1.5, 9.0);
  float area = gl_PointSize * gl_PointSize;
  colour *= flux * near * near / area;
}`

export const STAR_FRAGMENT = `${HEAD}
in vec3 colour;
out vec4 light;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  float fall = max(1.0 - dot(d, d), 0.0);
  light = vec4(colour * fall * fall, 1);
}`

/** The same bodies, few of them, each a wide faint cloud. */
export const GAS_VERTEX = `${BODY}
void main() {
  vec3 p = place();
  float seed = hash(float(gl_VertexID) + 0.71);
  colour = burn(seed);
  colour = mix(colour, vec3(0.95, 0.22, 0.45), step(0.72, seed) * 0.6);
  gl_PointSize = clamp(screen.y * lens.y * (6.0 + seed * 13.0) / p.z, 1.0, 180.0);
  colour *= flux * (0.6 + burst);
}`

export const GAS_FRAGMENT = `${HEAD}
in vec3 colour;
out vec4 light;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  float fall = max(1.0 - dot(d, d), 0.0);
  light = vec4(colour * fall * fall * fall, 1);
}`

/** One triangle over everything, without a buffer. */
export const SCREEN_VERTEX = `${HEAD}
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0, 1);
}`

/** A nine tap blur along \`stride\`, also used to shrink a picture. */
export const BLUR_FRAGMENT = `${HEAD}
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

/** Puts the layers together, bends light around black holes, tones it down. */
export const FINAL_FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D stars;
uniform sampler2D glow;
uniform sampler2D haze;
uniform mat3 basis;
uniform vec2 lens;
uniform vec4 holes[4]; // x, y on screen, Einstein radius, 1 when present
uniform float exposure;
out vec4 pixel;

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

void main() {
  float aspect = lens.y / lens.x;
  vec2 at = (uv * 2.0 - 1.0) * vec2(aspect, 1);
  vec2 bent = at;
  float shadow = 1.0;
  vec3 ring = vec3(0);
  for (int i = 0; i < 4; i++) {
    if (holes[i].w == 0.0) continue;
    vec2 d = at - holes[i].xy * vec2(aspect, 1);
    float r = max(length(d), 1e-4);
    float e = holes[i].z;
    // Point mass lens: light seen at r left from r - e * e / r.
    bent -= d * (e * e) / (r * r) * smoothstep(9.0 * e, 2.0 * e, r);
    shadow *= smoothstep(0.50 * e, 0.56 * e, r);
    float edge = (r - 0.62 * e) / (0.07 * e);
    // The side of the disc turning towards us looks brighter.
    ring += vec3(1.0, 0.62, 0.22) * exp(-edge * edge) * (1.5 + d.x / r);
    ring += vec3(1.0, 0.45, 0.15) * 0.16 * exp(-r / e * 1.6)
          * smoothstep(0.50 * e, 0.62 * e, r);
  }

  vec2 from = bent / vec2(aspect, 1) * 0.5 + 0.5;
  vec3 light = texture(stars, from).rgb
             + texture(glow, from).rgb * 0.30
             + texture(haze, from).rgb * 0.22;
  light *= exposure;
  vec3 ray = normalize(basis * vec3((from * 2.0 - 1.0) / lens, 1));
  light += backdrop(ray);
  light = light * shadow + ring;

  vec2 corner = uv - 0.5;
  light *= 1.0 - dot(corner, corner) * 0.55;
  light += vec3(0.0035, 0.0045, 0.009);
  // Bright light whitens instead of clipping to a flat colour.
  float peak = max(light.r, max(light.g, light.b));
  light /= 1.0 + peak * 0.32;
  light = mix(light, vec3(peak / (1.0 + peak * 0.32)),
              smoothstep(3.0, 30.0, peak) * 0.5);
  light = light * (2.51 * light + 0.03) / (light * (2.43 * light + 0.59) + 0.14);
  light = pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2));
  light += (hash(vec3(gl_FragCoord.xy, 1)) - 0.5) / 255.0;
  pixel = vec4(light, 1);
}`
