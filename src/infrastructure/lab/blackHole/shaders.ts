import { ACES, BACKDROP, HEAD, NOISE } from "../gl"

/** GLSL for the black hole. Rays come traced; this gives them their light. */

export const LIGHT_FRAGMENT = `${HEAD}${NOISE}
in vec2 uv;
uniform sampler2D rays;  // meetings with the disc as 1/r, and leaving angle
uniform vec2 grid;       // part of the texture in use, in rays
uniform mat3 basis;      // right, up, forward
uniform vec3 eye;
uniform vec2 lens;
uniform float time;      // simulated seconds
uniform sampler2D debris; // what is left of the stars thrown in, by angle and distance
uniform float flare;     // how much the hole is being fed
uniform float bright;
uniform float falling;   // real seconds since letting go
out vec4 light;
${BACKDROP}

const float PI = 3.14159265;
const float INNER = 6.0;
const float OUTER = 23.0;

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
vec2 threads(float r, float angle, float t) {
  float a = angle - orbit(r) * t;
  vec3 p = vec3(cos(a) * r * 0.42, sin(a) * r * 0.42, r * 1.55);
  float wide = fbm(p * 0.55 + 3.0, 4);
  float fine = fbm(vec3(p.xy * 1.3, p.z * 4.2), 5);
  // Clumps that shine on their own as they go by.
  float knots = noise(vec3(p.xy * 0.9, r * 0.8) + 20.0);
  return vec2(wide * 0.62 + fine * 0.72, smoothstep(0.72, 0.95, knots));
}

/** Colour of gas by temperature: ember, the amber of the logo, near white. */
vec3 glowOf(float heat) {
  vec3 c = mix(vec3(0.42, 0.028, 0.006), vec3(1.0, 0.22, 0.03), smoothstep(0.1, 0.45, heat));
  c = mix(c, vec3(1.0, 0.56, 0.20), smoothstep(0.4, 0.85, heat));
  c = mix(c, vec3(1.0, 0.90, 0.76), smoothstep(0.85, 1.35, heat));
  return mix(c, vec3(0.62, 0.78, 1.0), smoothstep(1.35, 2.1, heat));
}

/** What a star leaves in the plane of the disc. */
float debrisAt(float r, float angle) {
  return texture(debris, vec2(angle / (2.0 * PI), (r - 2.0) / 30.0)).r;
}

/** Light and thickness of the disc where a ray meets it. */
vec4 disc(float u, vec3 at, float spin, float deep) {
  float r = 1.0 / max(u, 0.02);
  if (r > 32.0 || u > 0.49) return vec4(0);
  float inside = smoothstep(INNER - 0.25, INNER + 1.1, r);
  float edge = inside * (1.0 - smoothstep(OUTER * 0.60, OUTER, r));
  float angle = atan(at.y, at.x);
  // Gas coming towards us is brighter and bluer, and all of it is redder for
  // having climbed out from so deep; bluer again if we are deep down too.
  float redness = sqrt(max(1.0 - 3.0 / r, 0.05)) / (1.0 - spin / pow(r, 1.5)) * deep;

  vec4 sum = vec4(0);
  if (edge > 0.0) {
    // Orbits shear any pattern to nothing: two of them take turns.
    const float SPAN = 16.0;
    float a = fract(time / SPAN), b = fract(time / SPAN + 0.5);
    vec2 gas = mix(threads(r, angle + 2.0, b * SPAN), threads(r, angle, a * SPAN),
                   1.0 - abs(a * 2.0 - 1.0));
    float gaps = 0.42 + 0.58 * smoothstep(0.30, 0.62, noise(vec3(r * 2.1, 1.7, 0)));
    float dense = smoothstep(0.42, 1.0, gas.x) * gaps;
    float heat = pow(INNER / r, 0.80) * 1.30 * redness * (0.74 + dense * 0.62 + gas.y * 0.35);
    float power = pow(INNER / r, 1.55) * pow(redness, 3.0);
    vec3 colour = glowOf(heat) * power * (0.045 + dense * dense * 5.6 + gas.y * 2.2);
    // Feeding it lights the inner edge up, in waves that run outwards.
    float wave = 0.5 + 0.5 * sin(r * 1.7 - time * 7.0);
    colour *= 1.0 + flare * exp(-(r - INNER) * 0.22) * (1.4 + 2.2 * wave);
    sum = vec4(colour * edge * 1.9, clamp(edge * (0.42 + dense * 1.1), 0.0, 0.97));
  }

  // The thin end of a stream is as hot as the thick one.
  float stuff = pow(debrisAt(r, angle), 0.62) * 1.5;
  if (stuff > 0.004) {
    float squeezed = clamp((16.0 - r) / 11.0, 0.0, 1.0);
    vec3 hot = mix(vec3(0.30, 0.55, 1.0), vec3(0.86, 0.92, 1.0), smoothstep(0.1, 1.6, stuff));
    // A whole star shines evenly, darker at its edge; a stream by its heat.
    float shine = stuff / (1.0 + stuff * 0.45) * (0.55 + squeezed * 1.9)
                * pow(min(redness, 2.0), 2.0);
    float cover = 1.0 - exp(-stuff * 1.6);
    sum.rgb = sum.rgb * (1.0 - cover * 0.7) + hot * shine * 2.2;
    sum.a = max(sum.a, cover * 0.9);
  }
  return sum;
}

/**
 * Two beams along the axis, faint until the hole is fed. Their light is taken
 * to run straight, which is close to true this far from the hole.
 */
vec3 jets(vec3 ray, float clear, bool swallowed) {
  float len = length(ray.xy);
  float nearest = -dot(eye.xy, ray.xy) / max(len * len, 1e-4);
  float reach = min(16.0 / max(len, 0.05), 60.0);
  float from = max(nearest - reach, 0.0), to = max(nearest + reach, 0.0);
  float hole = length(eye);
  float plane = -eye.z / (abs(ray.z) < 1e-4 ? 1e-4 : ray.z);
  float stride = (to - from) / 40.0;
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 sum = vec3(0);
  for (int i = 0; i < 40; i++) {
    float t = from + stride * (float(i) + jitter);
    if (swallowed && t > hole) break;
    vec3 p = eye + ray * t;
    float h = abs(p.z);
    if (h < 2.2) continue;
    float width = 0.22 + h * 0.048 + flare * 0.12;
    float rho = length(p.xy) / width;
    float core = exp(-rho * rho * 1.6);
    if (core < 0.004) continue;
    float twist = h * 0.55 - time * 5.0;
    float knots = 0.35 + 1.5 * pow(noise(vec3(h * 0.30 - time * 2.6, 3.0, sign(p.z) * 4.0)), 2.0)
                + 0.7 * noise(vec3(p.x * cos(twist) + p.y * sin(twist), p.y * 0.8, h * 0.9 - time * 7.0));
    float fade = exp(-h * 0.045) * smoothstep(2.2, 5.0, h);
    float shown = plane > 0.0 && t > plane ? clear : 1.0;
    sum += mix(vec3(0.30, 0.42, 1.0), vec3(0.80, 0.90, 1.0), core * core)
         * core * knots * fade * shown * stride;
  }
  return sum * (0.014 + flare * 1.5);
}

/** A river of far stars and dust, so that bending has something to bend. */
vec3 beyond(vec3 ray) {
  vec3 pole = normalize(vec3(0.35, 0.5, 0.79));
  float off = dot(ray, pole);
  float band = exp(-off * off * 26.0);
  float cloud = fbm(ray * 5.5, 5);
  float dust = smoothstep(0.42, 0.72, fbm(ray * 9.0 + 4.0, 5));
  vec3 river = mix(vec3(0.16, 0.20, 0.36), vec3(0.50, 0.34, 0.24), cloud)
             * band * cloud * (1.0 - dust * 0.8) * 0.95;
  // Two clouds of gas lit by young stars, so that the sky has places.
  float rose = pow(max(dot(ray, normalize(vec3(-0.8, -0.5, 0.25))), 0.0), 9.0);
  float teal = pow(max(dot(ray, normalize(vec3(0.5, -0.8, -0.1))), 0.0), 12.0);
  float wisps = fbm(ray * 7.0 + cloud, 6);
  river += (vec3(0.55, 0.12, 0.20) * rose + vec3(0.06, 0.26, 0.36) * teal)
         * pow(smoothstep(0.32, 0.88, wisps), 2.0) * 0.55;
  float speck = pow(noise(ray * 340.0), 22.0) * (0.25 + band * 1.8);
  return backdrop(ray) * 1.1 + river + vec3(0.9, 0.93, 1.0) * speck * 0.8;
}

/**
 * Dust that falls along with the visitor and overtakes them: without it the
 * half of the view taken by the hole would be a still black. "away" is 1 for
 * straight up; every grain keeps to a meridian of its own.
 */
vec3 dustfall(vec3 ray, vec3 out1, float away, float near) {
  vec3 east = normalize(cross(vec3(0, 0, 1), out1));
  float turn = atan(dot(ray, cross(out1, east)), dot(ray, east)) / (2.0 * PI) + 0.5;
  float down = acos(clamp(away, -1.0, 1.0)) / PI;
  vec3 sum = vec3(0);
  for (int layer = 0; layer < 3; layer++) {
    float lanes = 70.0 + float(layer) * 37.0;
    float lane = floor(turn * lanes);
    float luck = fract(sin(lane * 12.9898 + float(layer) * 78.233) * 43758.5453);
    float at = fract(luck * 17.0 + falling * (0.16 + luck * 0.20));
    // A streak: long behind the grain, nothing ahead of it.
    float behind = at - down;
    float streak = behind < 0.0 ? 0.0 : exp(-behind * (30.0 + luck * 40.0));
    float side = (fract(turn * lanes) - 0.5) * sin(down * PI) * 260.0 / lanes;
    float thin = exp(-side * side * 90.0);
    // It reddens and goes out on its way to the horizon.
    float left = smoothstep(1.0, 0.55, at) * smoothstep(0.0, 0.25, at);
    sum += mix(vec3(0.85, 0.16, 0.03), vec3(1.0, 0.72, 0.42), left)
         * streak * thin * left * step(0.45, luck);
  }
  return sum * near;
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
  float wide = smoothstep(5.19615 - soft, 5.19615 + soft, aim);
  // Above the orbit of light only what is aimed at the hole is lost. Below it,
  // only what points almost straight up gets out.
  float escapes = distance > 3.0 ? (away > 0.0 ? 1.0 : wide)
                                 : (away > 0.0 ? 1.0 - wide : 0.0);
  float deep = 1.0 / sqrt(1.0 - 2.0 / distance);
  // Light falling this far gains energy without end: the eye adapts.
  float seenDeep = 1.0 + 0.45 * (1.0 - 1.0 / deep);

  vec4 traced = rayAt(uv);
  float node = atan(out1.z, -across.z);
  vec3 meets = out1 * cos(node) + across * sin(node);
  // Angular momentum of the light about the axis of the disc.
  float spin = -cross(eye, ray).z / sqrt(1.0 - 2.0 / distance);

  vec3 total = vec3(0);
  float clear = 1.0;
  for (int k = 0; k < 3; k++) {
    vec4 gas = disc(traced[k], k == 1 ? -meets : meets, spin, seenDeep);
    total += gas.rgb * clear;
    clear *= 1.0 - gas.a;
  }
  if (escapes > 0.0) {
    vec3 leaving = out1 * cos(traced.w) + across * sin(traced.w);
    total += beyond(normalize(leaving)) * clear * escapes * seenDeep;
    // Rays that almost stayed bring back a thin bright ring.
    float ring = (aim - 5.215) / (0.022 + soft * 0.8);
    total += vec3(1.0, 0.80, 0.55) * exp(-ring * ring) * clear * clear * 1.1
           * (distance > 3.0 ? step(away, 0.0) : step(0.0, away));
  }
  total += jets(ray, clear, escapes < 0.5) * smoothstep(5.0, 11.0, distance);
  if (falling > 0.0) {
    total += dustfall(ray, out1, away, smoothstep(9.0, 3.5, distance)) * clear * 0.9;
  }
  light = vec4(total * bright, 1);
}`

/** Pieces of torn stars, laid out by angle and distance. */
export const DEBRIS_VERTEX = `${HEAD}
in vec2 place;
void main() {
  float r = length(place);
  float angle = atan(place.y, place.x) / (2.0 * 3.14159265);
  gl_Position = vec4(fract(angle) * 2.0 - 1.0, (r - 2.0) / 15.0 - 1.0, 0, r < 2.5 ? -1 : 1);
  gl_PointSize = 9.0;
}`

export const DEBRIS_FRAGMENT = `${HEAD}
out vec4 light;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  light = vec4(max(1.0 - dot(p, p), 0.0) * 0.022, 0, 0, 1);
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
