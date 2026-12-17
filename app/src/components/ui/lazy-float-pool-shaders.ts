/* Shaders for Lazy Float Pool: the wave step, the pool surface, and the cast quads. */

export const MAX_DROPS = 16
export const MAX_FOAM = 10

/** How hard the pointer hits, from how far it moved since the last sample. */
export function brushStrength(distance: number) {
  return Math.min(0.012 + distance * 0.9, 0.09)
}

export const VERT = `#version 300 es
out vec2 vUv;
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

/** One step of the wave equation; foam rides in .b, spreading and fading. */
export const UPDATE = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform float uAspect;
uniform int uDropCount;
uniform vec4 uDrops[${MAX_DROPS}];
uniform int uFoamCount;
uniform vec4 uFoam[${MAX_FOAM}];
in vec2 vUv;
out vec4 o;
void main(){
  vec2 uv = vUv;
  vec4 s = texture(uState, uv);
  vec4 l = texture(uState, uv - vec2(uTexel.x, 0.0));
  vec4 r = texture(uState, uv + vec2(uTexel.x, 0.0));
  vec4 u = texture(uState, uv + vec2(0.0, uTexel.y));
  vec4 d = texture(uState, uv - vec2(0.0, uTexel.y));
  float nv = (2.0 * s.r - s.g) + (l.r + r.r + u.r + d.r - 4.0 * s.r) * 0.245;
  nv *= 0.9955;
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    if (i >= uDropCount) break;
    vec2 dp = uv - uDrops[i].xy;
    dp.x *= uAspect;
    float rr = uDrops[i].w;
    nv += uDrops[i].z * exp(-dot(dp, dp) / (rr * rr));
  }
  float f = mix(s.b, (l.b + r.b + u.b + d.b) * 0.25, 0.22) * 0.979;
  for (int i = 0; i < ${MAX_FOAM}; i++) {
    if (i >= uFoamCount) break;
    vec2 dp = uv - uFoam[i].xy;
    dp.x *= uAspect;
    float rr = uFoam[i].w;
    f += uFoam[i].z * exp(-dot(dp, dp) / (rr * rr));
  }
  vec2 e = min(uv, 1.0 - uv);
  nv *= mix(0.9, 1.0, smoothstep(0.0, 0.03, min(e.x, e.y)));
  o = vec4(clamp(nv, -1.6, 1.6), s.r, clamp(f, 0.0, 1.4), 1.0);
}`

/** The pool: tiles, walls, caustics, shadows, absorption, glints, foam. */
export const RENDER = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform sampler2D uShadow;
uniform vec2 uTexel;
uniform vec2 uPx;
uniform vec2 uResolution;
uniform float uTime;
uniform float uInset;
uniform float uTile;
uniform vec2 uShadowOff;
uniform float uHasShadow;
in vec2 vUv;
out vec4 frag;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p){ return vec2(hash(p), hash(p + 17.31)); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }

// Distance to the nearest cell border of a drifting cell field: zero on the
// borders, which is where a pool's caustic web runs.
float border(vec2 p, float t){
  vec2 i = floor(p), f = fract(p);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 o = 0.5 + 0.38 * sin(t + 6.2831 * hash2(i + g));
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return sqrt(d2) - sqrt(d1);
}
float web(vec2 p, float t){
  vec2 w = vec2(fbm(p * 0.35 + t * 0.05), fbm(p * 0.35 + 7.3 - t * 0.04)) * 1.4;
  float a = border(p + w, t * 0.55);
  float b = border(p * 1.31 + w.yx + 4.7, -t * 0.47 + 1.7);
  float la = exp(-a * a * 60.0), lb = exp(-b * b * 70.0);
  return la * 0.7 + lb * 0.5 + la * lb * 1.4;
}

void main(){
  vec2 uv = vUv, t = uTexel;
  vec4 S = texture(uState, uv);
  float hc = S.r;
  float hl = texture(uState, uv - vec2(t.x, 0.0)).r, hr = texture(uState, uv + vec2(t.x, 0.0)).r;
  float hu = texture(uState, uv + vec2(0.0, t.y)).r, hd = texture(uState, uv - vec2(0.0, t.y)).r;
  float hpp = texture(uState, uv + t).r, hmm = texture(uState, uv - t).r;
  float hpm = texture(uState, uv + vec2(t.x, -t.y)).r, hmp = texture(uState, uv + vec2(-t.x, t.y)).r;
  float hx = (hr - hl) * 0.5, hy = (hu - hd) * 0.5;
  float hxx = hr - 2.0 * hc + hl, hyy = hu - 2.0 * hc + hd, hxy = (hpp - hpm - hmp + hmm) * 0.25;

  // Measured caustic: area compression of the refracted-ray map.
  float A = 11.0;
  float jxx = 1.0 - A * hxx, jyy = 1.0 - A * hyy, jxy = -A * hxy;
  float det = jxx * jyy - jxy * jxy;
  float ca = clamp(1.0 / max(abs(det), 0.06), 0.0, 6.0);
  ca = clamp(pow(ca, 1.35), 0.0, 9.0);

  // Where the eye ray lands, bent by the surface slope.
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uPx;
  vec2 bed = px + vec2(hx, -hy) * 2.6 * uPx.y;
  vec2 c = uPx * 0.5;

  // The pool box: an inset floor and four walls seen in perspective.
  float K = 0.42;
  float sD = 1.0 - 1.0 / (1.0 + K);
  vec4 tt = vec4(bed.x, uPx.x - bed.x, bed.y, uPx.y - bed.y) / uInset;
  float tm = min(min(tt.x, tt.y), min(tt.z, tt.w));
  float second = 9.0;
  for (int i = 0; i < 4; i++) { float v = tt[i]; if (v > tm && v < second) second = v; }
  bool floorHit = tm >= 1.0;
  float zn = 1.0, z = K;
  vec2 tileP;
  float wallLight = 1.0;
  if (floorHit) {
    tileP = (bed - c) / uTile;
  } else {
    float q = clamp(tm, 0.0, 1.0);
    z = 1.0 / (1.0 - q * sD) - 1.0;
    zn = z / K;
    float wallDepth = 2.2 * uInset / uTile;
    if (tm == tt.x || tm == tt.y) {
      float side = tm == tt.x ? -1.0 : 1.0;
      float along = (bed.y - c.y) * (1.0 + z) / (1.0 + K) / uTile;
      float edge = (uPx.x * 0.5 - uInset) / uTile;
      tileP = vec2(side * (edge + (1.0 - zn) * wallDepth), along);
      wallLight = side < 0.0 ? 0.62 : 0.95;
    } else {
      float side = tm == tt.z ? -1.0 : 1.0;
      float along = (bed.x - c.x) * (1.0 + z) / (1.0 + K) / uTile;
      float edge = (uPx.y * 0.5 - uInset) / uTile;
      tileP = vec2(along, side * (edge + (1.0 - zn) * wallDepth));
      wallLight = side < 0.0 ? 0.7 : 0.92;
    }
  }

  // Tiles: glazed squares with a little colour drift, darker grout.
  vec2 cell = floor(tileP + 0.5);
  vec2 g = abs(fract(tileP + 0.5) - 0.5);
  float aa = fwidth(tileP.x) + fwidth(tileP.y);
  float grout = 1.0 - smoothstep(0.035, 0.035 + aa, 0.5 - max(g.x, g.y));
  vec3 tile = vec3(0.80, 0.94, 0.95) * (0.95 + 0.07 * hash(cell));
  tile = mix(tile, vec3(0.50, 0.70, 0.74), grout * 0.8);

  // Seams: soft occlusion where walls meet the floor and each other.
  float ao = 1.0;
  if (floorHit) ao *= mix(0.72, 1.0, smoothstep(0.0, 0.55, tm - 1.0));
  else {
    ao *= mix(0.78, 1.0, smoothstep(0.0, 0.08, second - tm));
    ao *= mix(0.8, 1.0, smoothstep(1.0, 0.6, tm));
  }

  // Sunlight on the bed: the walls nearest the light shade a strip of floor.
  vec2 fl = bed - vec2(uInset);
  float sun = 1.0;
  if (floorHit) sun = smoothstep(0.6, 1.25, fl.x / max(uShadowOff.x, 1.0)) * smoothstep(0.6, 1.25, fl.y / max(uShadowOff.y, 1.0));
  sun = mix(0.5, 1.0, sun);

  // Bodies on the surface shadow the bed, offset along the light, softer deeper.
  float shade = 0.0;
  if (uHasShadow > 0.5) {
    vec2 so = uShadowOff * zn;
    vec2 su = (bed - so) / uPx;
    su.y = 1.0 - su.y;
    float bl = (3.0 + 5.0 * zn) / uPx.y;
    shade = texture(uShadow, su).r * 0.4
      + (texture(uShadow, su + vec2(bl, 0.0)).r + texture(uShadow, su - vec2(bl, 0.0)).r
      + texture(uShadow, su + vec2(0.0, bl)).r + texture(uShadow, su - vec2(0.0, bl)).r) * 0.15;
  }
  float lit = sun * (1.0 - 0.82 * shade);

  // Light on the bed: a sharp web that the waves bend, plus the measured term.
  vec2 wp = (bed - c + vec2(hx, -hy) * 9.0 * uPx.y) / (uTile * 1.25);
  float w = web(wp, uTime * 0.9);
  float light = 0.46 + (w * 0.95 + (ca - 1.0) * 0.32) * mix(0.55, 1.0, zn);
  light = max(light, 0.2);
  vec3 col = tile * ao * wallLight * (0.3 + lit * light);
  col += vec3(0.55, 0.95, 1.0) * max(ca - 1.4, 0.0) * 0.06 * lit;
  col *= 1.0 - 0.5 * shade;

  // Water: absorb with depth, shallow at the rim.
  float depth = mix(0.38, 1.0, zn) * 1.05 - hc * 0.8;
  col *= exp(-vec3(1.25, 0.34, 0.24) * max(depth, 0.05) * 1.15);
  col += vec3(0.0, 0.10, 0.13) * depth * 0.35;

  // Surface: two suns and a sky, from the same slopes.
  vec3 N = normalize(vec3(-hx * 9.0, -hy * 9.0, 1.0)), V = vec3(0.0, 0.0, 1.0);
  vec3 s1 = normalize(vec3(-0.32, 0.42, 0.85));
  vec3 s2 = normalize(vec3(0.5, -0.1, 0.8));
  float sp = pow(max(dot(N, normalize(s1 + V)), 0.0), 170.0) + pow(max(dot(N, normalize(s2 + V)), 0.0), 80.0) * 0.35;
  col += sp * vec3(1.0, 0.98, 0.92) * 0.95;
  col = mix(col, vec3(0.62, 0.86, 0.92), pow(1.0 - N.z, 3.0) * 0.4);

  col = vec3(1.0) - exp(-col * 1.85);
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  // Foam: broken white where the water was churned.
  float fo = S.b;
  if (fo > 0.01) {
    vec2 fp = px / 7.0 + vec2(uTime * 0.6, -uTime * 0.4);
    float bub = smoothstep(0.25, 0.75, vnoise(fp) * 0.6 + vnoise(fp * 2.3 + 3.1) * 0.4);
    float m = smoothstep(0.18, 0.75, fo * (0.55 + 0.9 * bub));
    col = mix(col, vec3(0.93, 0.99, 1.0), m * 0.92);
  }

  col += (hash(uv * uResolution + fract(uTime)) - 0.5) * 0.018;
  frag = vec4(col, 1.0);
}`

/** One cast piece: a quad placed on the CPU, rocked by the water on the GPU. */
export const SPRITE_VERT = `#version 300 es
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uPx;
uniform vec4 uChar;   // x, y (px), rotation, size factor
uniform vec4 uLocal;  // offset x, y (px, character space), rotation, rock gain
uniform vec2 uSize;   // px
uniform vec2 uPivot;  // 0..1 within the piece
uniform vec4 uRect;   // atlas u0 v0 u1 v1
out vec2 vTex;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main(){
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  vec2 a = vec2(uChar.x / uPx.x, 1.0 - uChar.y / uPx.y);
  float h = texture(uState, a).r;
  float gx = (texture(uState, a + vec2(uTexel.x * 3.0, 0.0)).r - texture(uState, a - vec2(uTexel.x * 3.0, 0.0)).r);
  float gy = (texture(uState, a + vec2(0.0, uTexel.y * 3.0)).r - texture(uState, a - vec2(0.0, uTexel.y * 3.0)).r);
  float k = uLocal.w;
  vec2 drift = clamp(vec2(-gx, gy) * 26.0 * k, -14.0, 14.0);
  float tilt = clamp((gx - gy) * 0.55 * k, -0.3, 0.3);
  float bob = 1.0 + clamp(h, -1.0, 1.0) * 0.05 * k;
  vec2 p = (corner - uPivot) * uSize;
  p = rot(uLocal.z) * p + uLocal.xy;
  p = rot(uChar.z + tilt) * (p * uChar.w * bob) + uChar.xy + drift;
  vTex = mix(uRect.xy, uRect.zw, corner);
  vec2 clip = p / uPx * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

export const SPRITE_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform sampler2D uState;
uniform vec2 uCanvas;
uniform float uSub;
uniform float uShadowPass;
in vec2 vTex;
out vec4 o;
void main(){
  vec2 su = gl_FragCoord.xy / uCanvas;
  vec2 wob = vec2(0.0);
  if (uSub > 0.0) {
    float l = texture(uState, su - vec2(0.004, 0.0)).r, r = texture(uState, su + vec2(0.004, 0.0)).r;
    float d = texture(uState, su - vec2(0.0, 0.004)).r, u = texture(uState, su + vec2(0.0, 0.004)).r;
    wob = vec2(r - l, u - d) * 0.02 * uSub;
  }
  vec4 t = texture(uAtlas, vTex + wob);
  if (uShadowPass > 0.5) { o = vec4(t.a * (1.0 - 0.45 * uSub)); return; }
  // Under the surface: absorbed toward the water's colour and half seen.
  vec3 under = t.rgb * vec3(0.26, 0.6, 0.64) + vec3(0.03, 0.2, 0.22) * t.a;
  vec3 c = mix(t.rgb, under, uSub);
  float k = 1.0 - 0.58 * uSub;
  o = vec4(c * k, t.a * k);
}`
