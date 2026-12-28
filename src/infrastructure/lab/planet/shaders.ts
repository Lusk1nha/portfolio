import { ACES, BACKDROP, HEAD } from "../gl"

/** GLSL for the planet. The planet has radius one; the sun never moves. */

/** Relief is exaggerated some thirty times, or nobody would see it. */
const RELIEF = `
const float RELIEF = 0.05;
`

/** Gathers terrain and water in one picture that can be read smoothly. */
export const PACK_FRAGMENT = `${HEAD}
uniform sampler2D terrain;
uniform sampler2D water;
uniform float relief;
out vec4 cell;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  float ground = texelFetch(terrain, at, 0).r;
  float depth = texelFetch(water, at, 0).r;
  // Ground, depth, level of the surface, and how wet: what grows follows it.
  cell = vec4(ground, depth, ground + depth, min(depth * 40.0, relief)) / relief;
}`

const PLACE = `
const float PI = 3.14159265;
vec3 onSphere(vec2 map) {
  float turn = map.x * 2.0 * PI;
  float lift = PI * 0.5 - map.y * PI;
  return vec3(cos(turn) * cos(lift), sin(turn) * cos(lift), sin(lift));
}
vec2 onMap(vec3 p) {
  return vec2(fract(atan(p.y, p.x) / (2.0 * PI)),
              0.5 - asin(clamp(p.z, -1.0, 1.0)) / PI);
}
`

export const GROUND_VERTEX = `${HEAD}${RELIEF}${PLACE}
uniform sampler2D map;
uniform ivec2 mesh;
uniform mat3 turn;
uniform mat3 basis; // right, up, forward
uniform vec3 eye;
uniform vec2 lens;
out vec3 local;
out vec3 world;
void main() {
  ivec2 corner = ivec2(gl_VertexID % (mesh.x + 1), gl_VertexID / (mesh.x + 1));
  vec2 at = vec2(corner) / vec2(mesh);
  local = onSphere(at);
  float level = max(textureLod(map, at, 0.0).b, 0.0);
  world = turn * local * (1.0 + level * RELIEF);
  vec3 p = (world - eye) * basis;
  gl_Position = vec4(p.xy * lens, p.z * 0.1 - 0.02, p.z);
}`

/** Smooth 3D noise, and layers of it. */
const NOISE = `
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
    p = p * 2.03 + 11.7;
    gain *= 0.5;
  }
  return sum;
}
`

/** Banks of cloud drawn out by the winds, with swirls. */
const CLOUDS = `
float clouds(vec3 p, float t) {
  vec3 q = vec3(p.xy, p.z * 2.1);
  float drift = t * 0.012;
  float c = cos(drift), s = sin(drift);
  q.xy = mat2(c, s, -s, c) * q.xy;
  vec3 bend = vec3(noise3(q * 2.3 + 3.0), noise3(q * 2.3 + 9.0),
                   noise3(q * 2.3 + 17.0)) - 0.5;
  float cover = fbm(q * 2.6 + bend * 2.4 + t * 0.006);
  float wisps = fbm(q * 9.0 + bend * 3.0 - t * 0.01);
  return smoothstep(0.575, 0.85, cover * 0.80 + wisps * 0.28);
}
`

export const GROUND_FRAGMENT = `${HEAD}${RELIEF}${PLACE}${NOISE}${CLOUDS}
in vec3 local;
in vec3 world;
uniform sampler2D map;
uniform mat3 turn;
uniform vec3 eye;
uniform vec3 sun;
uniform float age;   // of this world, in simulated seconds
uniform float cloudTime;
uniform vec4 strikes[8]; // place on the turning planet, radius
uniform float since[8];  // simulated seconds since each one fell
out vec4 light;

void main() {
  vec3 up = normalize(local);
  vec2 at = onMap(up);
  vec2 cell = 1.0 / vec2(textureSize(map, 0));
  // The map's edge is a jump for the picture, not for the planet.
  vec4 here = textureLod(map, at, 0.0);
  float ground = here.r;
  float depth = here.g;

  // Slope of the ground, east and south, then as a normal.
  vec2 s = cell;
  float e = textureLod(map, at + vec2(s.x, 0), 0.0).r
          - textureLod(map, at - vec2(s.x, 0), 0.0).r;
  float n = textureLod(map, at + vec2(0, s.y), 0.0).r
          - textureLod(map, at - vec2(0, s.y), 0.0).r;
  float shrink = max(sqrt(1.0 - up.z * up.z), 0.12);
  vec3 east = normalize(vec3(-up.y, up.x, 1e-5));
  vec3 south = cross(east, up) * -1.0;
  south = -normalize(cross(up, east));
  vec2 slope = vec2(e / (4.0 * PI * s.x * shrink), n / (2.0 * PI * s.y)) * RELIEF;
  float grain = fbm(up * 95.0) - 0.5;
  float grainE = fbm((up + east * 0.004) * 95.0) - 0.5;
  float grainS = fbm((up + south * 0.004) * 95.0) - 0.5;
  slope += (vec2(grainE, grainS) - grain) * 0.55 * smoothstep(-0.05, 0.25, ground);
  vec3 bumpy = normalize(up - (east * slope.x + south * slope.y) * 2.4);
  float steep = clamp(length(slope) * 1.6, 0.0, 1.0);

  // Climate: heat falls towards the poles and with height.
  float heat = 1.10 - abs(up.z) * 1.16 - max(ground, 0.0) * 0.55 + grain * 0.16;
  float wet = textureLod(map, at, 3.0).a * 0.55 + textureLod(map, at, 5.0).a * 0.9;
  wet = clamp(wet + 0.22 + (fbm(up * 5.0) - 0.45) * 1.1 - smoothstep(0.62, 0.95, heat) * 0.12, 0.0, 1.0);
  float life = smoothstep(3.0, 26.0, age);

  vec3 rock = mix(vec3(0.20, 0.145, 0.11), vec3(0.36, 0.27, 0.20), fbm(up * 30.0));
  rock = mix(rock, vec3(0.27, 0.25, 0.24), smoothstep(0.35, 0.8, ground));
  vec3 sand = vec3(0.50, 0.33, 0.17);
  vec3 meadow = vec3(0.13, 0.175, 0.04);
  vec3 forest = vec3(0.035, 0.095, 0.03);
  vec3 soil = mix(rock, sand, smoothstep(0.55, 0.85, heat) * (1.0 - wet) * 0.85);
  vec3 green = mix(meadow, forest, smoothstep(0.35, 0.8, wet + grain * 0.6));
  float grows = life * smoothstep(0.16, 0.40, wet) * smoothstep(0.02, 0.28, heat)
              * (1.0 - smoothstep(0.35, 0.8, steep));
  vec3 colour = mix(soil, green, grows);
  colour = mix(colour, rock * 0.8, smoothstep(0.45, 0.95, steep) * 0.7);
  float snow = smoothstep(0.06, -0.04, heat) * (1.0 - smoothstep(0.55, 1.0, steep) * 0.6);
  colour = mix(colour, vec3(0.82, 0.87, 0.94), snow);

  vec3 toEye = normalize(eye - world);
  vec3 face = turn * bumpy;
  vec3 round = turn * up;
  float height = dot(round, sun);

  // Mountains throw long shadows when the sun is low.
  float lit = 1.0;
  vec3 sunHere = sun * turn;
  for (int i = 1; i <= 10; i++) {
    float far = float(i) * float(i) * 0.0009;
    vec3 p = up * (1.0 + max(here.b, 0.0) * RELIEF) + sunHere * far;
    float over = (length(p) - 1.0) / RELIEF;
    float relief = textureLod(map, onMap(p), 0.0).b;
    lit = min(lit, 1.0 - smoothstep(0.0, 0.09, relief - over - 0.01));
  }
  // Low light has crossed more air, and is redder.
  vec3 sunlight = mix(vec3(1.0, 0.42, 0.16), vec3(1.0, 0.96, 0.90),
                      smoothstep(-0.02, 0.38, height)) * 2.5;
  float day = smoothstep(-0.12, 0.12, height);
  float shade = 1.0 - clouds(normalize(up + sunHere * 0.02), cloudTime) * 0.62;
  float diffuse = max(dot(face, sun), 0.0) * lit * smoothstep(-0.05, 0.03, height);
  vec3 sky = vec3(0.10, 0.17, 0.30) * day * (0.35 + 0.65 * dot(bumpy, up));
  // Valleys see less of the sky than ridges.
  float open = clamp(1.0 + (ground - textureLod(map, at, 3.0).r) * 5.0, 0.45, 1.25);
  vec3 land = colour * (sunlight * diffuse * shade + sky * open);

  // Water: clear at the shore, dark where it is deep.
  float frozen = smoothstep(0.02, -0.06, heat - 0.03);
  float river = max(textureLod(map, at, 0.6).g, depth);
  float visible = smoothstep(0.00035, 0.0016, river);
  float calm = mix(depth, textureLod(map, at, 2.0).g, smoothstep(0.0, 0.01, depth));
  vec3 through = exp(-calm * vec3(120.0, 30.0, 17.0));
  vec3 bed = mix(soil, sand, 0.5);
  vec3 ripples = normalize(up + (vec3(
      noise3(up * 210.0 + cloudTime * 0.5), noise3(up * 210.0 + 40.0 - cloudTime * 0.4),
      noise3(up * 210.0 + 80.0)) - 0.5) * 0.045);
  vec3 wave = turn * ripples;
  float seen = max(dot(wave, toEye), 0.0);
  float mirror = 0.02 + 0.98 * pow(1.0 - seen, 5.0);
  vec3 halfway = normalize(sun + toEye);
  float glint = pow(max(dot(wave, halfway), 0.0), 700.0) * 5.0
              + pow(max(dot(wave, halfway), 0.0), 60.0) * 0.16;
  vec3 deep = mix(vec3(0.003, 0.014, 0.042), vec3(0.012, 0.105, 0.115), through.g);
  float onWater = max(dot(round, sun), 0.0);
  vec3 sea = (bed * through * 0.7 + deep) * (sunlight * onWater * shade + sky);
  sea += sunlight * glint * shade * smoothstep(-0.02, 0.1, height) * (1.0 - frozen);
  sea += vec3(0.16, 0.30, 0.52) * mirror * day * 0.35;
  // Swell and breakers: where the surface itself is steep.
  float swell = abs(textureLod(map, at + vec2(cell.x * 1.5, 0), 0.0).b - here.b)
              + abs(textureLod(map, at + vec2(0, cell.y * 1.5), 0.0).b - here.b);
  float foam = smoothstep(0.014, 0.05, swell) * smoothstep(0.02, 0.08, depth);
  sea = mix(sea, vec3(0.8) * (sunlight * onWater + sky), foam * 0.75);
  vec3 ice = vec3(0.72, 0.82, 0.92) * (0.8 + grain * 0.5);
  sea = mix(sea, ice * (sunlight * onWater * shade + sky), frozen * 0.92);
  vec3 total = mix(land, sea, visible);

  // Cities: near water, on gentle ground, long after the first green.
  float settled = smoothstep(26.0, 50.0, age);
  float town = smoothstep(0.62, 0.80, fbm(up * 9.0 + 5.0) + wet * 0.12);
  float streets = smoothstep(0.70, 0.95, noise3(up * 420.0)) * 1.6
                + smoothstep(0.55, 0.9, noise3(up * 110.0)) * 0.35;
  float night = smoothstep(0.06, -0.16, height);
  total += vec3(1.0, 0.62, 0.22) * streets * (town * 1.9 + 0.12) * settled * night
         * (1.0 - visible) * grows * 1.6;

  // Craters glow until they cool; a ring of dust and fire runs from them.
  for (int i = 0; i < 8; i++) {
    if (strikes[i].w == 0.0 || since[i] < 0.0) continue;
    float r = acos(clamp(dot(up, strikes[i].xyz), -1.0, 1.0)) / strikes[i].w;
    float cooling = exp(-since[i] * 0.32);
    float cracks = smoothstep(0.35, 0.75, fbm(up * 60.0) + cooling * 0.45);
    vec3 lava = mix(vec3(1.0, 0.13, 0.02), vec3(1.0, 0.62, 0.18), cooling);
    total += lava * cracks * cooling * smoothstep(1.25, 0.2, r) * 9.0;
    float ring = (r - since[i] * 2.6) / (0.35 + since[i] * 0.3);
    total += vec3(1.0, 0.55, 0.25) * exp(-ring * ring) * exp(-since[i] * 0.9) * 2.2;
    float scorch = smoothstep(2.4, 0.8, r) * exp(-since[i] * 0.05);
    total *= 1.0 - scorch * 0.55 * (1.0 - visible);
  }
  light = vec4(total, 1);
}`

/** Clouds, air, sun and falling rocks over the ground, then tone. */
export const FINAL_FRAGMENT = `${HEAD}${NOISE}${CLOUDS}
in vec2 uv;
uniform sampler2D picture;
uniform mat3 basis;
uniform mat3 turn;
uniform vec3 eye;
uniform vec2 lens;
uniform vec3 sun;
uniform float cloudTime;
uniform vec4 rocks[4]; // where each falling rock is, and how bright
uniform vec3 trails[4]; // where it comes from
out vec4 light;
${BACKDROP}

const float AIR = 1.055;
const vec3 SCATTER = vec3(5.8, 13.5, 33.1) * 0.55;
const float THIN = 0.011;

vec2 sphere(vec3 from, vec3 ray, float radius) {
  float b = dot(from, ray);
  float d = b * b - dot(from, from) + radius * radius;
  if (d < 0.0) return vec2(1e5, -1e5);
  d = sqrt(d);
  return vec2(-b - d, -b + d);
}

float airAt(vec3 p) { return exp(-(length(p) - 1.0) / THIN); }

/** Sunlight left after crossing the air from p outwards. */
float airAbove(vec3 p) {
  float far = sphere(p, sun, AIR).y;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) sum += airAt(p + sun * far * (float(i) + 0.5) / 4.0);
  return sum * far / 4.0;
}

void main() {
  vec3 ray = normalize(basis * vec3((uv * 2.0 - 1.0) / lens, 1));
  vec2 body = sphere(eye, ray, 1.0);
  bool ground = body.x < 1e4 && body.x > 0.0;
  vec4 seen = texture(picture, uv);
  vec3 total = seen.rgb;
  if (seen.a < 0.5) {
    total = backdrop(ray) * 0.9;
    float facing = max(dot(ray, sun), 0.0);
    total += vec3(1.0, 0.93, 0.82) * smoothstep(0.99965, 0.99985, facing) * 60.0;
    total += vec3(1.0, 0.72, 0.42) * pow(facing, 900.0) * 1.6;
  }

  vec2 shell = sphere(eye, ray, 1.012);
  if (shell.x < 1e4) {
    vec3 p = eye + ray * shell.x;
    vec3 local = p * turn;
    float cover = clouds(normalize(local), cloudTime);
    if (cover > 0.002) {
      float towards = clouds(normalize(local + (sun * turn) * 0.018), cloudTime);
      float height = dot(normalize(p), sun);
      float thick = clamp(1.0 - (towards - cover * 0.35) * 0.95, 0.22, 1.0);
      vec3 sunlight = mix(vec3(1.0, 0.38, 0.14), vec3(1.0, 0.97, 0.93),
                          smoothstep(-0.03, 0.32, height)) * 2.7;
      vec3 cloud = sunlight * thick * smoothstep(-0.10, 0.22, height)
                 + vec3(0.09, 0.14, 0.23) * smoothstep(-0.15, 0.2, height);
      float edge = smoothstep(0.0, 0.28, dot(normalize(p), -ray));
      total = mix(total, cloud, cover * 0.92 * edge);
    }
  }

  // Air between the eye and whatever is behind it, lit by the sun.
  vec2 air = sphere(eye, ray, AIR);
  if (air.x < 1e4) {
    float from = max(air.x, 0.0);
    float to = ground ? body.x : air.y;
    float stride = (to - from) / 14.0;
    float crossed = 0.0;
    vec3 gathered = vec3(0);
    for (int i = 0; i < 14; i++) {
      vec3 p = eye + ray * (from + stride * (float(i) + 0.5));
      float here = airAt(p) * stride;
      crossed += here;
      vec2 shadow = sphere(p, sun, 0.995);
      if (shadow.x < 1e4 && shadow.x > 0.0) continue;
      gathered += here * exp(-SCATTER * (crossed + airAbove(p)));
    }
    float c = dot(ray, sun);
    float around = 0.75 * (1.0 + c * c);
    float g = 0.78;
    float haze = 0.18 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
    vec3 glow = gathered * (SCATTER * around + haze * 4.5) * (ground ? 0.42 : 0.66);
    total = total * exp(-SCATTER * crossed * 0.8) + glow;
  }

  for (int i = 0; i < 4; i++) {
    if (rocks[i].w == 0.0) continue;
    vec3 back = trails[i] - rocks[i].xyz;
    // Closest approach of this ray to the trail behind the rock.
    float len = length(back);
    vec3 axis = back / len;
    vec3 w = rocks[i].xyz - eye;
    float b = dot(ray, axis), d = dot(ray, w), e = dot(axis, w);
    float along = clamp((b * d - e) / (1.0 - b * b), 0.0, len);
    vec3 on = w + axis * along;
    float off = length(on - ray * dot(on, ray));
    float behind = dot(on, ray);
    if (ground && behind > body.x + 0.05) continue;
    float width = 0.004 + along * 0.020;
    float fade = exp(-along * 7.0);
    total += vec3(1.0, 0.45, 0.14) * exp(-off * off / (width * width)) * fade * 5.0
           * rocks[i].w;
    float head = length(w - ray * dot(w, ray));
    total += vec3(1.0, 0.85, 0.6) * exp(-head * head / 0.00012) * 40.0 * rocks[i].w;
  }
  light = vec4(total, 1);
}`

export const TONE_FRAGMENT = `${HEAD}
in vec2 uv;
uniform sampler2D picture;
uniform sampler2D glow;
uniform sampler2D haze;
out vec4 pixel;
float hash(vec3 p) {
  p = fract(p * 0.3183 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
${ACES}
void main() {
  vec3 light = texture(picture, uv).rgb
             + max(texture(glow, uv).rgb - 0.8, 0.0) * 0.22
             + texture(haze, uv).rgb * 0.035;
  vec2 corner = uv - 0.5;
  light *= 1.0 - dot(corner, corner) * 0.4;
  light = max(mix(vec3(dot(light, vec3(0.21, 0.72, 0.07))), light, 1.28), 0.0);
  pixel = vec4(tone(light * 0.74), 1);
}`
