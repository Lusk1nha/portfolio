/** GLSL of the hero's black hole. Lengths are in units of its horizon. */

const HEAD = `#version 300 es
precision highp float;
`

export const SCREEN = `${HEAD}
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0, 1);
}`

/** How bright every dot is: one ray of light each, bent by gravity. */
export const SKY = `${HEAD}
uniform float cell;    // side of a dot's square, in CSS pixels
uniform vec2 centre;   // of the hole, in CSS pixels, y upwards
uniform float unit;    // CSS pixels in one horizon
uniform vec2 pointer;
uniform vec2 lean;     // how far the disc is tipped, and rolled
uniform float time;
uniform float flare;   // 0 when nothing has fallen in lately
out vec4 level;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 7.13);
}
/** Smooth noise that closes on itself every \`wrap\` cells of x. */
float noise(vec2 p, float wrap) {
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  float a = mod(i.x, wrap), b = mod(i.x + 1.0, wrap);
  return mix(mix(hash(vec2(a, i.y)), hash(vec2(b, i.y)), f.x),
             mix(hash(vec2(a, i.y + 1.0)), hash(vec2(b, i.y + 1.0)), f.x), f.y);
}

const float INNER = 2.7, OUTER = 12.0, TURN = 6.2831853;

float streaks(float r, float angle, float age) {
  // Gas closer in goes around faster, which draws it out.
  float a = angle / TURN + age * 0.62 * pow(r, -1.5);
  return noise(vec2(a * 9.0, r * 2.1), 9.0) * 0.55
       + noise(vec2(a * 22.0, r * 5.0 + 7.0), 22.0) * 0.45;
}

float disc(float r, float angle, float towards) {
  if (r < INNER || r > OUTER) return 0.0;
  // Two ages that take turns: a single one would wind up for ever.
  float beat = time / 16.0;
  float gas = mix(streaks(r, angle, fract(beat) * 16.0 + 4.0),
                  streaks(r, angle + 2.0, fract(beat + 0.5) * 16.0 + 4.0),
                  abs(fract(beat) * 2.0 - 1.0));
  float edge = smoothstep(INNER, INNER + 0.5, r) * smoothstep(OUTER, 6.5, r);
  // The side that comes towards us is brighter.
  float beam = pow(1.0 + 0.62 * towards * pow(INNER / r, 0.5), 2.0);
  return edge * beam * smoothstep(0.22, 0.85, gas) * 2.9 * pow(INNER / r, 1.15);
}

void main() {
  vec2 at = gl_FragCoord.xy * cell;
  vec2 b = (at - centre) / unit;
  float light = 0.0;

  // The disc's axis, and two directions in its plane.
  float ct = cos(lean.x), st = sin(lean.x), cr = cos(lean.y), sr = sin(lean.y);
  vec3 axis = vec3(-sr * ct, cr * ct, st);
  vec3 u = vec3(cr, sr, 0);
  vec3 v = cross(axis, u);

  vec3 p = vec3(b, 15.0), d = vec3(0, 0, -1);
  float swallowed = 0.0, through = 1.0;
  if (dot(b, b) < 480.0) {
    vec3 moment = cross(p, d);
    float h = dot(moment, moment);
    float side = dot(p, axis);
    for (int i = 0; i < 96; i++) {
      float r2 = dot(p, p), r = sqrt(r2);
      if (r < 1.02) { swallowed = 1.0; break; }
      if (p.z < -15.0) break;
      float dt = clamp((r - 0.8) * 0.16, 0.04, 1.3);
      vec3 before = p;
      d -= 1.5 * h * p / (r2 * r2 * r) * dt;
      p += d * dt;
      float now = dot(p, axis);
      if (now * side < 0.0) {
        vec3 hit = mix(before, p, side / (side - now));
        float x = dot(hit, u), y = dot(hit, v), far = length(hit);
        float towards = dot(cross(axis, hit) / far, -normalize(d));
        float gas = disc(far, atan(y, x), -towards) * (1.0 + flare * 0.9);
        light += gas * through;
        through *= 1.0 - min(gas * 0.7, 0.75);
      }
      side = now;
    }
  }

  if (swallowed == 0.0) {
    // What lies behind, seen where its light came from.
    vec2 sky = (p.xy + d.xy / max(-d.z, 0.2) * 10.0) * unit;
    vec2 star = floor(sky / 6.0);
    float seed = hash(star + 41.0);
    float near = length(sky / 6.0 - star - 0.5);
    float twinkle = 0.6 + 0.4 * sin(time * (0.6 + seed) + seed * 90.0);
    light += step(0.988, seed) * smoothstep(0.5, 0.2, near) * (0.15 + 0.5 * hash(star)) * twinkle * through;
    float drift = sin(sky.x * 0.0046 + time * 0.24) * sin(sky.y * 0.0065 - time * 0.17);
    light += max(drift, 0.0) * 0.045 * through;
  }

  // Light that circled the hole before leaving: too thin for rays this far apart.
  float ring = (length(b) - 2.66) / 0.075;
  light += 0.62 * exp(-ring * ring) * through;

  // What falls in comes out as two jets.
  vec2 up = normalize(axis.xy);
  float along = abs(dot(b, up)), aside = abs(dot(b, vec2(up.y, -up.x)));
  float width = 0.16 + along * 0.045;
  light += flare * 0.85 * exp(-aside * aside / (width * width))
         * smoothstep(2.6, 4.2, along) * exp(-along * 0.13);

  float reach = distance(at, pointer) / 58.0;
  light += 0.30 * exp(-reach * reach);
  level = vec4(1.0 - exp(-light * 0.85), 0, 0, 1);
}`

/** Dust, as points of light added to the picture. */
export const DUST_VERTEX = `${HEAD}
in vec3 dust; // place in CSS pixels, y upwards, and how bright
uniform vec2 size;
out float glow;
void main() {
  gl_Position = vec4(dust.xy / size * 2.0 - 1.0, 0, 1);
  gl_PointSize = 1.0;
  glow = dust.z;
}`
export const DUST_FRAGMENT = `${HEAD}
in float glow;
out vec4 level;
void main() { level = vec4(glow, 0, 0, 1); }`

/** Areas with text over them. */
export const QUIET = 4

/** Every level becomes a round dot, larger where there is more light. */
export const DOTS = `${HEAD}
uniform sampler2D sky;
uniform float side;   // of a dot's square, in pixels of the screen
uniform float scale;  // pixels of the screen in a CSS pixel
uniform vec3 color;
uniform float heat;   // how white the brightest are; none on light themes
uniform vec4 quiet[${QUIET}]; // left, bottom, right, top
uniform float shown;
out vec4 pixel;
void main() {
  ivec2 dot = ivec2(gl_FragCoord.xy / side);
  float light = texelFetch(sky, dot, 0).r;
  vec2 middle = (vec2(dot) + 0.5) * side;
  float calm = 0.0;
  for (int i = 0; i < ${QUIET}; i++) {
    vec2 out_ = max(quiet[i].xy - middle / scale, middle / scale - quiet[i].zw);
    calm = max(calm, smoothstep(44.0, 0.0, max(out_.x, out_.y)));
  }
  float radius = side * 0.56 * sqrt(min(light, 1.0));
  float on = smoothstep(0.5, -0.5, distance(gl_FragCoord.xy, middle) - radius)
           * smoothstep(0.012, 0.04, light);
  // Text stays readable: under it the dots never get past this.
  float alpha = on * mix(0.32 + 0.68 * min(light * 1.4, 1.0), 0.15, calm) * shown;
  vec3 tint = mix(color, vec3(1.0, 0.95, 0.86), heat * smoothstep(0.7, 1.0, light) * (1.0 - calm));
  pixel = vec4(tint * alpha, alpha);
}`
