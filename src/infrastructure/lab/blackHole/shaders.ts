import { ACES, BACKDROP, HEAD } from "../gl"

/** GLSL for the black hole. Rays come traced; this gives them their light. */

export const LIGHT_FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D rays;  // meetings with the disc as 1/r, and leaving angle
uniform vec2 grid;       // part of the texture in use, in rays
uniform mat3 basis;      // right, up, forward
uniform vec3 eye;
uniform vec2 lens;
uniform float time;      // simulated seconds
uniform vec4 fallen[4];  // distance, angle, seconds since, 1 when present
uniform float flare;
out vec4 light;
${BACKDROP}

const float PI = 3.14159265;
const float INNER = 6.0;
const float OUTER = 23.0;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float sum = 0.0, gain = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += noise3(p) * gain;
    p = p * 2.07 + 5.3;
    gain *= 0.52;
  }
  return sum;
}

/** Smooth between rays: their values change slowly, unlike the picture. */
vec4 rayAt(vec2 at) {
  vec2 p = clamp(at * grid - 0.5, vec2(0), grid - 1.001);
  ivec2 i = ivec2(p);
  vec2 f = p - vec2(i);
  return mix(
    mix(texelFetch(rays, i, 0), texelFetch(rays, i + ivec2(1, 0), 0), f.x),
    mix(texelFetch(rays, i + ivec2(0, 1), 0), texelFetch(rays, i + ivec2(1, 1), 0), f.x),
    f.y);
}

float orbit(float r) { return 9.0 / pow(r, 1.5); }

/** Gas drawn out into threads by orbits that run faster further in. */
float threads(float r, float angle, float t) {
  float a = angle - orbit(r) * t;
  vec3 p = vec3(cos(a) * r * 0.42, sin(a) * r * 0.42, r * 1.55);
  float wide = fbm(p * 0.55 + 3.0);
  float fine = fbm(vec3(p.xy * 1.2, p.z * 3.4));
  return wide * 0.65 + fine * 0.6;
}

/** Colour of gas by temperature: ember, the amber of the logo, near white. */
vec3 glowOf(float heat) {
  vec3 c = mix(vec3(0.55, 0.055, 0.008), vec3(1.0, 0.30, 0.055), smoothstep(0.1, 0.45, heat));
  c = mix(c, vec3(1.0, 0.66, 0.30), smoothstep(0.4, 0.85, heat));
  c = mix(c, vec3(1.0, 0.92, 0.80), smoothstep(0.85, 1.45, heat));
  return mix(c, vec3(0.78, 0.87, 1.0), smoothstep(1.5, 2.4, heat));
}

/** Light and thickness of the disc where a ray meets it. */
vec4 disc(float u, vec3 at, float spin) {
  float r = 1.0 / max(u, 0.02);
  float inside = smoothstep(INNER - 0.25, INNER + 1.1, r);
  float edge = inside * (1.0 - smoothstep(OUTER * 0.62, OUTER, r));
  if (edge <= 0.0) return vec4(0);
  float angle = atan(at.y, at.x);

  // Orbits shear any pattern to nothing: two of them take turns.
  const float SPAN = 16.0;
  float a = fract(time / SPAN), b = fract(time / SPAN + 0.5);
  float gas = mix(threads(r, angle + 2.0, b * SPAN), threads(r, angle, a * SPAN),
                  1.0 - abs(a * 2.0 - 1.0));
  gas = smoothstep(0.32, 0.98, gas);
  float gaps = 0.62 + 0.38 * smoothstep(0.25, 0.65, noise3(vec3(r * 2.3, 1.7, 0)));
  float dense = gas * gaps;

  // Stars thrown in: a clump first, then a thread wound around the hole.
  float extra = 0.0;
  for (int i = 0; i < 4; i++) {
    if (fallen[i].w == 0.0) continue;
    float since = fallen[i].z;
    float home = max(fallen[i].x - since * since * 0.018 * 9.0 / fallen[i].x * 4.0, INNER + 0.6);
    float width = 0.32 + since * 0.055;
    float off = (r - home) / width;
    float behind = angle - fallen[i].y - orbit(r) * since;
    behind = mod(behind + PI, 2.0 * PI) - PI;
    float along = behind / (0.10 + since * 0.21);
    extra += exp(-off * off - along * along) * 9.0 * exp(-since * 0.13)
           * smoothstep(0.0, 0.25, since);
  }

  // Gas coming towards us is brighter and bluer, and all of it is redder for
  // having climbed out from so deep.
  float redness = sqrt(max(1.0 - 3.0 / r, 0.02)) / (1.0 - spin / pow(r, 1.5));
  float heat = pow(INNER / r, 0.75) * 1.28 * redness * (0.82 + dense * 0.45 + extra * 0.10);
  float power = pow(INNER / r, 1.7) * pow(redness, 3.2);
  vec3 colour = glowOf(heat) * power * (0.10 + dense * dense * 4.6 + extra);
  colour *= 1.0 + flare * exp(-(r - INNER) * 0.35) * 2.2;
  float cover = clamp(edge * (0.55 + dense * 0.9 + extra), 0.0, 0.97);
  return vec4(colour * edge * 1.75, cover);
}

/** A river of far stars and dust, so that bending has something to bend. */
vec3 beyond(vec3 ray) {
  vec3 pole = normalize(vec3(0.35, 0.5, 0.79));
  float off = dot(ray, pole);
  float band = exp(-off * off * 26.0);
  float cloud = fbm(ray * 5.5);
  float dust = smoothstep(0.42, 0.72, fbm(ray * 9.0 + 4.0));
  vec3 river = mix(vec3(0.16, 0.20, 0.36), vec3(0.50, 0.34, 0.24), cloud)
             * band * cloud * (1.0 - dust * 0.8) * 0.42;
  float speck = pow(noise3(ray * 340.0), 22.0) * (0.25 + band * 1.8);
  return backdrop(ray) * 1.1 + river + vec3(0.9, 0.93, 1.0) * speck * 0.8;
}

void main() {
  vec3 ray = normalize(basis * vec3((uv * 2.0 - 1.0) / lens, 1));
  float distance = length(eye);
  vec3 out1 = eye / distance;
  float away = dot(ray, out1);
  float sine = sqrt(max(1.0 - away * away, 1e-7));
  vec3 across = (ray - out1 * away) / sine;
  // Light that would pass closer than this never comes out.
  float aim = distance * sine / sqrt(1.0 - 2.0 / distance);
  float soft = fwidth(aim) * 1.2 + 1e-4;
  float escapes = away > 0.0 ? 1.0 : smoothstep(5.19615 - soft, 5.19615 + soft, aim);

  vec4 traced = rayAt(uv);
  float node = atan(out1.z, -across.z);
  vec3 meets = out1 * cos(node) + across * sin(node);
  // Angular momentum of the light about the axis of the disc.
  float spin = -cross(eye, ray).z / sqrt(1.0 - 2.0 / distance);

  vec3 total = vec3(0);
  float clear = 1.0;
  for (int k = 0; k < 3; k++) {
    vec4 gas = disc(traced[k], k == 1 ? -meets : meets, spin);
    total += gas.rgb * clear;
    clear *= 1.0 - gas.a;
  }
  if (escapes > 0.0) {
    vec3 leaving = out1 * cos(traced.w) + across * sin(traced.w);
    total += beyond(normalize(leaving)) * clear * escapes;
    // Rays that almost stayed bring back a thin bright ring.
    float ring = (aim - 5.215) / (0.022 + soft * 0.8);
    total += vec3(1.0, 0.80, 0.55) * exp(-ring * ring) * clear * clear * 1.1 * step(away, 0.0);
  }
  light = vec4(total, 1);
}`

export const TONE_FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D picture;
uniform sampler2D glow;
uniform sampler2D haze;
uniform float flare;
out vec4 pixel;
float hash(vec3 p) {
  p = fract(p * 0.3183 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
${ACES}
void main() {
  vec3 light = texture(picture, uv).rgb * 0.80
             + texture(glow, uv).rgb * 0.15
             + texture(haze, uv).rgb * (0.07 + flare * 0.08);
  vec2 corner = uv - 0.5;
  light *= 1.0 - dot(corner, corner) * 0.6;
  float peak = max(light.r, max(light.g, light.b));
  light /= 1.0 + peak * 0.16;
  pixel = vec4(tone(light), 1);
}`
