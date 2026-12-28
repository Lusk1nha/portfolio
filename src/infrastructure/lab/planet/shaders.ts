import { ACES, BACKDROP, HEAD, NOISE } from "../gl"

/** GLSL for the planet. The planet has radius one; the sun never moves. */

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

/** Relief is exaggerated some thirty times, or nobody would see it. */
const PLACE = `
const float RELIEF = 0.045;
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

/** Impacts: where on the turning planet, how wide, and how long ago. */
const STRIKES = `
uniform vec4 strikes[8];
uniform float since[8];

/** How far the blast has run over the ground, as an angle. */
float frontOf(int i) {
  return strikes[i].w * (1.0 + 9.0 * (1.0 - exp(-since[i] * 0.42)));
}
float awayFrom(int i, vec3 up) {
  return acos(clamp(dot(up, strikes[i].xyz), -1.0, 1.0));
}
`

/** Weather: banks drawn out by the winds, broken into cells, with storms. */
const CLOUDS = `
float clouds(vec3 p, float t) {
  float drift = t * 0.010;
  float c = cos(drift), s = sin(drift);
  vec3 q = vec3(mat2(c, s, -s, c) * p.xy, p.z * 1.7);
  vec4 bend = broad(q * 1.7 + 3.0) - 0.5;
  vec4 curl = broad(q * 4.6 + bend.xyz * 1.2 + 9.0) - 0.5;
  vec3 w = q + bend.xyz * 0.34 + curl.xyz * 0.15;
  float cover = broad(w * 2.6).x * 0.6 + (curl.w + 0.5) * 0.4;
  // Each layer is carried by the larger one, so that edges fray into wisps.
  vec3 puff = vec3(noise4(w * 11.0).xyz) - 0.5;
  float body = fbm(w * 12.0 + puff * 1.3 + t * 0.012, 6) * 1.05;
  float d = cover * 1.05 + body * 0.72 - 1.03;
  // Thin veils at the edges, thick in the middle.
  d = smoothstep(0.0, 1.0, clamp(d * 2.5, 0.0, 1.0));
  for (int i = 0; i < 8; i++) {
    if (strikes[i].w == 0.0 || since[i] < 0.0) continue;
    // A blast sweeps the sky clean, and piles vapour up on its edge.
    float r = awayFrom(i, p), front = frontOf(i);
    float calm = exp(-since[i] * 0.10);
    d *= mix(1.0, smoothstep(front - strikes[i].w * 0.5, front, r), calm);
    float ring = (r - front - (body - 0.5) * strikes[i].w * 1.3) / (strikes[i].w * 0.22);
    d += exp(-ring * ring) * exp(-since[i] * 0.75) * smoothstep(0.30, 0.72, body) * 0.8;
  }
  return min(d, 1.0);
}
`

export const GROUND_VERTEX = `${HEAD}${PLACE}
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

export const GROUND_FRAGMENT = `${HEAD}${PLACE}${NOISE}${STRIKES}${CLOUDS}
in vec3 local;
in vec3 world;
uniform sampler2D map;
uniform mat3 turn;
uniform vec3 eye;
uniform vec3 sun;
uniform float age;   // of this world, in simulated seconds
uniform float cloudTime;
uniform vec4 rocks[4]; // falling, in the world, and how bright
out vec4 light;

/** The map without its cells showing: a cubic filter in four readings. */
vec4 smoothMap(vec2 at) {
  vec2 size = vec2(textureSize(map, 0));
  vec2 p = at * size - 0.5;
  vec2 f = fract(p);
  p -= f;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (p - 0.5 + w1 / g0 + 0.0) / size;
  vec2 b = (p + 1.5 + w3 / g1 + 0.0) / size;
  return (textureLod(map, a, 0.0) * g0.x + textureLod(map, vec2(b.x, a.y), 0.0) * g1.x) * g0.y
       + (textureLod(map, vec2(a.x, b.y), 0.0) * g0.x + textureLod(map, b, 0.0) * g1.x) * g1.y;
}

/** What erosion leaves between two cells: spurs and gullies, or dunes. */
float fine(vec3 p, float high) {
  float sum = 0.0, gain = 0.5, scale = 42.0, carry = 1.0;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(noise(p * scale) * 2.0 - 1.0);
    n *= n;
    sum += n * gain * carry;
    carry = clamp(n * 1.6, 0.0, 1.0);
    scale *= 2.13;
    gain *= 0.52;
  }
  return sum * mix(0.007, 0.15, high) * (0.35 + noise(p * 6.0) * 1.1);
}

/** The cells of the map are bent a little, so no line runs straight. */
vec3 bent(vec3 p) {
  return normalize(p + (noise4(p * 70.0).xyz - 0.5) * 0.009
                     + (noise4(p * 230.0).xyz - 0.5) * 0.0032);
}

float heightAt(vec3 p, float high) {
  return smoothMap(onMap(bent(p))).r + fine(p, high);
}

void main() {
  vec3 up = normalize(local);
  vec2 at = onMap(up);
  float far = length(eye - world);
  vec4 here = smoothMap(onMap(bent(up)));
  float high = smoothstep(0.05, 0.55, here.r);
  float extra = fine(up, high);
  float ground = here.r + extra;

  // Shallows end where the ground sticks out of them: a ragged shore.
  float depth = max(here.g - extra * 0.13, 0.0);
  float visible = smoothstep(0.0010, 0.0030, depth);

  vec3 east = normalize(vec3(-up.y, up.x, 1e-5));
  vec3 south = -normalize(cross(up, east));
  float reach = max(far * 0.0011, 0.0005);
  vec2 slope = vec2(heightAt(normalize(up + east * reach), high),
                    heightAt(normalize(up + south * reach), high)) - ground;
  slope *= RELIEF / reach;
  vec3 bumpy = normalize(up - east * slope.x * 1.5 - south * slope.y * 1.5);
  float steep = clamp(length(slope) * 0.95, 0.0, 1.0);

  // Climate: heat falls towards the poles and with height.
  vec4 wide = textureLod(map, at, 3.0), wider = textureLod(map, at, 5.0);
  float patchy = fbm(up * 14.0, 5) - 0.5;
  float speck = fbm(up * 260.0, 4) - 0.5;
  float heat = 1.12 - abs(up.z) * 1.16 - max(here.r, 0.0) * 0.55 + patchy * 0.22;
  float wet = wide.a * 0.55 + wider.a * 0.9 + 0.30 + patchy * 0.75
            + (noise(up * 3.7) - 0.5) * 0.8 - smoothstep(0.70, 1.0, heat) * 0.14;
  wet = clamp(wet, 0.0, 1.0);
  float life = smoothstep(3.0, 24.0, age + patchy * 14.0);

  // Bare ground: iron, ash and clay, in the layers the rivers cut through.
  float strata = noise(vec3(here.r * 60.0 + patchy * 5.0, 1.5, 3.5));
  vec3 rock = mix(vec3(0.105, 0.078, 0.062), vec3(0.225, 0.150, 0.100),
                  noise(up * 9.0) * 0.7 + strata * 0.45);
  rock = mix(rock, vec3(0.17, 0.165, 0.16), smoothstep(0.35, 0.85, here.r));
  vec3 sand = mix(vec3(0.30, 0.155, 0.065), vec3(0.42, 0.27, 0.135), patchy + 0.5);
  vec3 soil = mix(rock, sand, smoothstep(0.5, 0.85, heat) * (1.0 - wet) * 0.9);
  soil *= 0.86 + speck * 0.9;
  // Rivers leave pale silt where they slow down.
  soil = mix(soil, vec3(0.30, 0.245, 0.165), smoothstep(0.05, 0.5, wide.a) * 0.35);

  vec3 savanna = vec3(0.150, 0.130, 0.045);
  vec3 meadow = vec3(0.050, 0.078, 0.020);
  vec3 jungle = vec3(0.012, 0.042, 0.012);
  vec3 taiga = vec3(0.022, 0.044, 0.026);
  vec3 green = mix(savanna, meadow, smoothstep(0.18, 0.40, wet));
  green = mix(green, jungle, smoothstep(0.38, 0.70, wet + speck * 0.35));
  green = mix(taiga, green, smoothstep(0.24, 0.5, heat));
  green *= 0.72 + fbm(up * 720.0, 3) * 0.58;
  float grows = life * smoothstep(0.10, 0.34, wet + speck * 0.25)
              * smoothstep(0.03, 0.22, heat)
              * (1.0 - smoothstep(0.42, 0.85, steep));
  vec3 colour = mix(soil, green, grows);
  colour = mix(colour, rock * 0.75, smoothstep(0.5, 0.95, steep) * 0.65);
  float snow = smoothstep(0.07, -0.03, heat + speck * 0.12)
             * (1.0 - smoothstep(0.50, 0.92, steep) * 0.8);
  colour = mix(colour, vec3(0.70, 0.76, 0.84), snow);

  // Scars of impacts: burnt around, bare inside.
  vec3 fire = vec3(0);
  for (int i = 0; i < 8; i++) {
    if (strikes[i].w == 0.0) continue;
    float r = awayFrom(i, up) / strikes[i].w;
    if (since[i] < 0.0 || r > 14.0) continue;
    float t = since[i];
    float ragged = r + (fbm(up * 34.0, 4) - 0.5) * 1.1;
    float burnt = smoothstep(3.6, 1.0, ragged) * exp(-t * 0.035);
    // Lines of dust thrown out from the middle.
    vec3 aside = normalize(up - strikes[i].xyz * dot(up, strikes[i].xyz) + 1e-5);
    float rays = pow(noise(aside * 9.0 + strikes[i].xyz * 40.0), 3.0) * 3.0;
    burnt = max(burnt, rays * smoothstep(6.5, 1.5, r) * exp(-t * 0.05) * 0.8);
    colour = mix(colour, vec3(0.026, 0.021, 0.019), clamp(burnt, 0.0, 0.93));
    float cool = exp(-t * 0.16);
    // Bent and uneven: some of it closes over before the rest.
    vec3 swirl = noise4(up * 24.0).xyz * 2.0 - 1.0;
    float vein = 1.0 - abs(noise(up * 70.0 + swirl * 2.6) * 2.0 - 1.0);
    float vein2 = 1.0 - abs(noise(up * 190.0 + swirl * 5.0) * 2.0 - 1.0);
    float crust = smoothstep(1.0 - cool * (0.35 + 0.9 * noise(up * 17.0)), 1.0, max(vein, vein2 * 0.94));
    float pool = smoothstep(1.05, 0.3, ragged) * exp(-t * 0.42);
    float hot = max(crust * smoothstep(1.9, 0.7, ragged), pool) * exp(-t * 0.07);
    fire += mix(vec3(1.0, 0.09, 0.008), vec3(1.0, 0.46, 0.10), hot * cool) * hot
          * (1.2 + 9.0 * cool);
    // Forests burn on for a while where the blast passed.
    float embers = step(0.80, noise(up * 520.0 + floor(t * 5.0) * 0.21));
    fire += vec3(1.0, 0.30, 0.05) * embers * grows * smoothstep(7.0, 3.0, ragged)
          * smoothstep(1.4, 2.2, ragged) * exp(-t * 0.16) * smoothstep(0.3, 1.5, t) * 1.7;
    float ring = (r * strikes[i].w - frontOf(i)) / (strikes[i].w * 0.12);
    fire += vec3(1.0, 0.62, 0.34) * exp(-ring * ring) * exp(-t * 1.5) * 1.6;
  }

  vec3 toEye = normalize(eye - world);
  vec3 face = turn * bumpy;
  vec3 round = turn * up;
  float height = dot(round, sun);

  // Mountains throw long shadows when the sun is low.
  float lit = 1.0;
  vec3 sunHere = sun * turn;
  for (int i = 1; i <= 9; i++) {
    float d = float(i) * float(i) * 0.0009;
    vec3 p = up * (1.0 + max(here.b, 0.0) * RELIEF) + sunHere * d;
    float over = (length(p) - 1.0) / RELIEF;
    lit = min(lit, 1.0 - smoothstep(0.0, 0.10,
        textureLod(map, onMap(p), 0.0).b - over - 0.012));
  }
  // Low light has crossed more air, and is redder.
  vec3 sunlight = mix(vec3(1.0, 0.36, 0.12), vec3(1.0, 0.95, 0.88),
                      smoothstep(-0.02, 0.36, height)) * 4.3;
  float day = smoothstep(-0.12, 0.14, height);
  float shade = 1.0 - clouds(normalize(up + sunHere * 0.011), cloudTime) * 0.72;
  float above = smoothstep(-0.05, 0.03, height);
  float diffuse = max(dot(face, sun), 0.0) * lit * above;
  vec3 sky = vec3(0.16, 0.26, 0.44) * day;
  // Valleys see less of the sky than ridges.
  float open = clamp(0.85 + (ground - wide.r) * 4.5, 0.35, 1.2);
  vec3 land = colour * (sunlight * diffuse * shade + sky * open);

  // Water: what is under it fades fast, red first.
  float frozen = smoothstep(0.05, -0.03, heat + speck * 0.10 - 0.02);
  vec3 through = exp(-depth * vec3(95.0, 32.0, 21.0));
  vec3 bed = mix(sand, rock, 0.35) * (0.7 + speck);
  float swellA = noise(up * 240.0 + vec3(0, 0, cloudTime * 0.45));
  vec3 chop = noise4(up * 620.0 + cloudTime * 0.6).xyz - 0.5;
  vec3 roll = noise4(up * 150.0 - cloudTime * 0.18).xyz - 0.5;
  vec3 wave = turn * normalize(up + chop * 0.050 + roll * 0.030);
  float seen = max(dot(wave, toEye), 0.02);
  float mirror = 0.02 + 0.98 * pow(1.0 - seen, 5.0);
  // The path of the sun on a rough sea: wide, soft, and broken up by wind.
  vec3 halfway = normalize(sun + toEye);
  float aligned = max(dot(wave, halfway), 0.0);
  float wind = 0.10 + 0.16 * noise(up * 11.0 + cloudTime * 0.01);
  float a2 = wind * wind;
  float lobe = aligned * aligned * (a2 - 1.0) + 1.0;
  float glint = a2 / (PI * lobe * lobe) * 0.030;
  float current = fbm(up * 18.0 + roll * 0.2, 5);
  vec3 deep = mix(vec3(0.0014, 0.0070, 0.022), vec3(0.0024, 0.0150, 0.034), current);
  deep = mix(deep, vec3(0.005, 0.036, 0.040), through.b * through.b * 0.85);
  float onWater = max(height, 0.0);
  vec3 sea = (bed * through * 0.32 + deep) * (sunlight * onWater * shade + sky * 1.2);
  sea += sunlight * glint * shade * above * (1.0 - frozen);
  sea += vec3(0.16, 0.30, 0.55) * mirror * day * 0.55;
  // Surf along the shore, and foam wherever the surface itself is steep.
  vec2 cell = 1.5 / vec2(textureSize(map, 0));
  float swell = abs(textureLod(map, at + vec2(cell.x, 0), 0.0).b - here.b)
              + abs(textureLod(map, at + vec2(0, cell.y), 0.0).b - here.b);
  float foam = smoothstep(0.014, 0.06, swell) * smoothstep(0.01, 0.05, depth) * 0.8;
  float surf = smoothstep(0.018, 0.002, depth)
             * smoothstep(0.52, 0.74, swellA + speck * 0.5);
  foam = max(foam * (0.5 + swellA), surf * 0.55 * smoothstep(0.08, 0.30, wider.g));
  sea = mix(sea, vec3(0.62) * (sunlight * onWater * shade + sky), foam);
  // Sea ice, cracked into plates.
  float plates = smoothstep(0.03, 0.12, abs(noise(up * 52.0 + roll * 0.05) - 0.5));
  vec3 ice = vec3(0.56, 0.65, 0.74) * (0.75 + speck * 0.7);
  sea = mix(sea, ice * (sunlight * onWater * shade + sky), frozen * mix(0.35, 1.0, plates));
  vec3 total = mix(land, sea, visible);

  // Cities: near water, on gentle ground, long after the first green. Streets
  // run between them.
  float settled = smoothstep(26.0, 50.0, age);
  float town = smoothstep(0.55, 0.78, fbm(up * 9.0 + 5.0, 4) + wet * 0.14);
  float streets = smoothstep(0.66, 0.92, noise(up * 640.0)) * 1.6
                + smoothstep(0.70, 0.95, noise(up * 260.0)) * 0.7;
  float road = smoothstep(0.965, 1.0, 1.0 - abs(noise(up * 38.0) * 2.0 - 1.0));
  float night = smoothstep(0.05, -0.14, height);
  total += vec3(1.0, 0.58, 0.20) * (streets * town * 2.6 + road * 0.55 * noise(up * 900.0))
         * settled * night * (1.0 - visible) * smoothstep(0.1, 0.5, grows) * 1.5;

  // A falling rock lights the ground up before it gets there.
  for (int i = 0; i < 4; i++) {
    if (rocks[i].w == 0.0) continue;
    vec3 to = rocks[i].xyz - world;
    float d2 = dot(to, to);
    total += (colour * (1.0 - visible) + vec3(0.03)) * vec3(1.0, 0.55, 0.24)
           * max(dot(face, to) / sqrt(d2), 0.0) * rocks[i].w * 0.22 / (d2 + 0.004);
  }
  for (int i = 0; i < 8; i++) {
    if (strikes[i].w == 0.0 || since[i] < 0.0) continue;
    float r = awayFrom(i, up) / strikes[i].w;
    total += (colour + 0.02) * vec3(1.0, 0.50, 0.20) * exp(-since[i] * 1.3)
           * 26.0 / (1.0 + r * r);
  }
  total += fire * (1.0 - visible * 0.85);
  light = vec4(total, 1);
}`

/** Rock and fire thrown out of a crater: lines along the arcs they fly. */
export const EJECTA_VERTEX = `${HEAD}
uniform vec4 place;   // in the world, and how wide the crater is
uniform float after;  // seconds since the impact
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 lens;
out vec3 fire;
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec3 flight(float id, float t) {
  vec3 n = place.xyz;
  vec3 a = normalize(cross(n, vec3(0.31, 0.21, 0.93)));
  vec3 b = cross(n, a);
  float turn = hash(id + 0.1) * 6.2831853;
  // Thrown in clumps: some directions get far more than others.
  turn += sin(turn * 5.0 + place.x * 30.0) * 0.45;
  float lift = mix(0.5, 1.35, pow(hash(id + 0.2), 0.7));
  float speed = place.w * mix(1.6, 7.0, pow(hash(id + 0.3), 2.4));
  vec3 v = (a * cos(turn) + b * sin(turn)) * cos(lift) + n * sin(lift);
  vec3 from = n + (a * cos(turn) + b * sin(turn)) * place.w * 0.5 * hash(id + 0.4);
  float slow = (1.0 - exp(-t * 0.6)) / 0.6;
  return from + v * speed * slow - n * 0.42 * place.w * 2.4 * t * t;
}
void main() {
  float id = float(gl_VertexID / 2);
  float tail = float(gl_VertexID % 2);
  float t = max(after - tail * mix(0.03, 0.10, hash(id + 0.5)), 0.0);
  vec3 p = flight(id, t);
  float life = mix(1.2, 4.5, hash(id + 0.6));
  float heat = clamp(1.0 - after / life, 0.0, 1.0);
  fire = mix(vec3(1.0, 0.10, 0.01), vec3(1.0, 0.66, 0.28), heat * heat)
       * heat * (1.0 - tail) * mix(1.5, 9.0, hash(id + 0.7));
  if (length(p) < 1.0) fire = vec3(0);
  vec3 q = (p - eye) * basis;
  gl_Position = vec4(q.xy * lens, q.z * 0.1 - 0.02, q.z);
}`

export const EJECTA_FRAGMENT = `${HEAD}
in vec3 fire;
out vec4 light;
void main() { light = vec4(fire, 0); }`

/** Clouds, air, sun, falling rocks and pillars of fire over the ground. */
export const FINAL_FRAGMENT = `${HEAD}${NOISE}${STRIKES}${CLOUDS}
in vec2 uv;
uniform sampler2D picture;
uniform mat3 basis;
uniform mat3 turn;
uniform vec3 eye;
uniform vec2 lens;
uniform vec3 sun;
uniform float cloudTime;
uniform vec4 rocks[4];  // where each falling rock is, and how bright
uniform vec3 trails[4]; // where it comes from
out vec4 light;
${BACKDROP}

const float AIR = 1.050;
const vec3 SCATTER = vec3(5.8, 13.5, 33.1) * 0.55;
const float THIN = 0.0095;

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

/**
 * Fire and dust standing over a crater: a stem, and a cap that rolls outwards
 * as it climbs. Returns light, and how much of what is behind still shows.
 */
vec4 pillar(vec3 ray, float end, int i, float jitter) {
  float t = since[i], size = strikes[i].w;
  vec3 up = turn * strikes[i].xyz;
  float grown = 1.0 - exp(-t * 1.25);
  float top = size * (0.35 + 1.75 * grown + t * 0.09);
  float cap = size * (0.40 + 0.62 * grown + t * 0.05);
  vec3 middle = up * (1.0 + top * 0.55);
  vec2 span = sphere(eye - middle, ray, top * 0.62 + cap * 1.3);
  if (span.x > 1e4) return vec4(0, 0, 0, 1);
  float from = max(span.x, 0.0), to = min(span.y, end);
  if (to <= from) return vec4(0, 0, 0, 1);
  float stride = (to - from) / 34.0;
  float fade = smoothstep(7.5, 2.5, t);
  vec3 sum = vec3(0);
  float clear = 1.0;
  float day = smoothstep(-0.1, 0.2, dot(up, sun));
  for (int s = 0; s < 34; s++) {
    vec3 p = eye + ray * (from + stride * (float(s) + jitter));
    vec3 q = p - up;
    float h = dot(q, up);
    vec3 side = q - up * h;
    float rho = length(side);
    // Around the cap's ring, everything turns: up inside, down outside.
    vec2 ring = vec2(rho - cap * 0.62, h - top);
    float angle = atan(ring.y, ring.x) + t * 0.9;
    vec3 swirl = side / size * 1.5 + up * (h / size * 1.3 - t * 0.9)
               + vec3(cos(angle), sin(angle), 0) * 0.35;
    float billow = fbm(swirl * 2.4 + float(i) * 3.0, 5);
    float head = 1.0 - length(ring / vec2(cap * 0.66, cap * 0.50));
    float neck = size * (0.26 + 0.30 * exp(-h / size * 2.2));
    float stem = (1.0 - rho / neck) * smoothstep(top * 1.05, top * 0.8, h);
    float skirt = 1.0 - length(vec2(rho - size * (0.7 + 0.9 * grown), h)
                               / vec2(size * 0.55, size * 0.20));
    float d = max(max(head, stem * 0.8), skirt * 0.65);
    d = smoothstep(0.0, 0.42, d + (billow - 0.50) * 1.25) * step(-0.02, h);
    // Nothing reaches the edge of the space it is looked for in.
    d *= smoothstep(1.0, 0.8, length(p - middle) / (top * 0.62 + cap * 1.3));
    if (d < 0.004) continue;
    float thick = d * fade * stride / size * 9.0;
    float inner = clamp(d * 0.75 + (billow - 0.45) * 1.3, 0.0, 1.0);
    float heat = inner * exp(-t * 0.85) * 1.35;
    vec3 glow = vec3(1.0, 0.20, 0.025) * smoothstep(0.08, 0.5, heat) * 1.5
              + vec3(1.0, 0.62, 0.20) * smoothstep(0.42, 0.95, heat) * 2.6
              + vec3(1.0, 0.92, 0.75) * smoothstep(0.85, 1.3, heat) * 9.0;
    float facing = 0.5 + 0.5 * dot(normalize(ring.x * side / max(rho, 1e-4) + up * ring.y + 1e-5), sun);
    vec3 dust = mix(vec3(0.022, 0.019, 0.018), vec3(0.20, 0.155, 0.12), billow)
              * (0.10 + facing * 1.9 * day);
    float stop = 1.0 - exp(-thick);
    sum += (dust + glow) * stop * clear;
    clear *= 1.0 - stop;
    if (clear < 0.02) break;
  }
  return vec4(sum, clear);
}

void main() {
  vec3 ray = normalize(basis * vec3((uv * 2.0 - 1.0) / lens, 1));
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 body = sphere(eye, ray, 1.0);
  bool ground = body.x < 1e4 && body.x > 0.0;
  vec4 seen = texture(picture, uv);
  vec3 total = seen.rgb;
  if (seen.a < 0.5) {
    total += backdrop(ray) * 0.9;
    float facing = max(dot(ray, sun), 0.0);
    total += vec3(1.0, 0.93, 0.82) * smoothstep(0.99965, 0.99985, facing) * 60.0;
    total += vec3(1.0, 0.72, 0.42) * pow(facing, 900.0) * 1.6;
  }

  vec2 shell = sphere(eye, ray, 1.0085);
  if (shell.x < 1e4) {
    vec3 p = eye + ray * shell.x;
    vec3 up = normalize(p * turn);
    float cover = clouds(up, cloudTime);
    if (cover > 0.003) {
      vec3 sunHere = sun * turn;
      // Thick cloud towards the sun leaves this one in its shade.
      float before = clouds(normalize(up + sunHere * 0.006), cloudTime) * 0.6
                   + clouds(normalize(up + sunHere * 0.016), cloudTime) * 0.4;
      float height = dot(normalize(p), sun);
      float bright = clamp(0.95 - (before - cover * 0.62) * 1.9, 0.12, 1.2);
      vec3 sunlight = mix(vec3(1.0, 0.32, 0.10), vec3(1.0, 0.96, 0.91),
                          smoothstep(-0.03, 0.30, height)) * 1.75;
      vec3 cloud = sunlight * bright * smoothstep(-0.09, 0.24, height)
                 + vec3(0.10, 0.15, 0.24) * smoothstep(-0.15, 0.2, height);
      for (int i = 0; i < 8; i++) {
        if (strikes[i].w == 0.0 || since[i] < 0.0) continue;
        float r = awayFrom(i, up) / strikes[i].w;
        cloud += vec3(1.0, 0.45, 0.16) * exp(-since[i] * 1.6) * 14.0 / (1.0 + r * r);
      }
      float edge = smoothstep(0.0, 0.22, dot(normalize(p), -ray));
      total = mix(total, cloud, (1.0 - exp(-cover * 2.3)) * 0.96 * edge);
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
    vec3 glow = gathered * (SCATTER * around + haze * 4.0) * (ground ? 0.55 : 1.0);
    total = total * exp(-SCATTER * crossed * 0.7) + glow;
  }

  float end = ground ? body.x + 0.02 : 1e4;
  for (int i = 0; i < 8; i++) {
    if (strikes[i].w == 0.0 || since[i] < 0.0 || since[i] > 9.0) continue;
    // Not through the planet.
    vec4 smoke = pillar(ray, end, i, jitter);
    total = total * smoke.a + smoke.rgb;
    // The flash itself outshines the sun.
    vec3 to = normalize(turn * strikes[i].xyz * 1.01 - eye);
    float off = acos(clamp(dot(to, ray), -1.0, 1.0)) / strikes[i].w;
    float front = step(0.0, dot(eye - turn * strikes[i].xyz, turn * strikes[i].xyz));
    float flash = exp(-since[i] * 7.0) * front;
    total += vec3(1.0, 0.86, 0.66) * flash * (30.0 / (1.0 + off * off * 6.0) + 0.12);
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
    if (ground && dot(on, ray) > body.x + 0.05) continue;
    float size = 0.012 * rocks[i].w;
    float torn = noise(vec3(along * 26.0 - cloudTime * 14.0, off * 90.0, float(i)));
    float width = size * (0.75 + along * 4.5) * (0.55 + torn * 0.9);
    float x = off / width;
    float fade = exp(-along * 3.4);
    total += (vec3(1.0, 0.26, 0.05) * exp(-x * x * 0.45) * 2.4
            + vec3(1.0, 0.68, 0.30) * exp(-x * x * 2.2) * 7.0) * fade * (0.4 + torn);
    // Air burning in front of it.
    float head = length(w - ray * dot(w, ray)) / size;
    total += vec3(1.0, 0.88, 0.68) * exp(-head * head * 0.55) * 45.0;
    total += vec3(0.45, 0.62, 1.0) * exp(-abs(head - 1.7) * 3.0) * 2.2;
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
  // A little sharpening: this is a photograph from orbit.
  vec2 px = 1.0 / vec2(textureSize(picture, 0));
  vec3 middle = texture(picture, uv).rgb;
  vec3 around = texture(picture, uv + vec2(px.x, 0)).rgb + texture(picture, uv - vec2(px.x, 0)).rgb
              + texture(picture, uv + vec2(0, px.y)).rgb + texture(picture, uv - vec2(0, px.y)).rgb;
  vec3 light = max(middle + clamp(middle - around * 0.25, -0.06, 0.06) * 0.7, 0.0)
             + max(texture(glow, uv).rgb - 0.9, 0.0) * 0.24
             + texture(haze, uv).rgb * 0.045;
  vec2 corner = uv - 0.5;
  light *= 1.0 - dot(corner, corner) * 0.45;
  light = max(mix(vec3(dot(light, vec3(0.21, 0.72, 0.07))), light, 1.22), 0.0);
  pixel = vec4(tone(light * 0.70), 1);
}`
