/**
 * Everything the film and the plates do to an image, in one fragment shader:
 * - `finish`: one common look for every shot of the hero film (exposure, one red, one blue, halation, grain)
 * - `drawing`: the same image as an ink drawing, worked out live from its own edges and shades
 * - `open`: how much of the drawing has been filled in with the image, from the left
 * - `on`, `ptr`, `pane`: the window that turns back into drawing under the cursor, with its construction lines
 */
export const VERT = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0); }`;

export const UNIFORMS = ["res", "frame", "crop", "lod", "dpr", "graded", "seed", "ptr", "pane", "on", "open", "dim"] as const;

export const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D film; uniform vec2 res; uniform vec4 frame; uniform vec4 crop; uniform float lod; uniform float dpr;
uniform bool graded; uniform float seed; uniform vec2 ptr; uniform vec2 pane; uniform float on; uniform float open; uniform float dim;
const vec3 LUM = vec3(0.299, 0.587, 0.114);
const vec3 PAGE = vec3(0.973, 0.965, 0.945);
const vec3 INK = vec3(0.13, 0.12, 0.11);
const vec3 ALMAGRA = vec3(0.72, 0.267, 0.11);

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 toHsv(vec3 c) {
  vec4 p = mix(vec4(c.bg, -1.0, 2.0 / 3.0), vec4(c.gb, 0.0, -1.0 / 3.0), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-6)), d / (q.x + 1e-6), q.x);
}
vec3 toRgb(vec3 c) { return c.z * mix(vec3(1.0), clamp(abs(fract(c.x + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0), c.y); }
vec2 at(vec2 px) { return crop.xy + (px - frame.xy) / frame.zw * crop.zw; }
float lumAt(vec2 px, float l) { return dot(textureLod(film, at(px), l).rgb, LUM); }
float line(float d, float w) { return 1.0 - smoothstep(w * 0.5, w * 0.5 + 1.0, abs(d)); }

vec3 finish(vec2 px) {
  vec2 uv = at(px);
  vec3 c = textureLod(film, uv, lod).rgb;
  if (!graded) return c;
  // Same exposure for every shot, measured on the picture itself
  float mean = dot(textureLod(film, vec2(0.5), 12.0).rgb, LUM);
  c = pow(max(c, 0.0), vec3(pow(clamp(mean / 0.42, 0.35, 1.7), 0.3)));
  // Halation: bright areas bleed a little red into their edges, as on film stock
  c += vec3(0.15, 0.045, 0.012) * smoothstep(0.6, 1.0, dot(textureLod(film, uv, 5.2).rgb, LUM)) * (1.0 - c);
  // One red (almagra) and one blue for the whole film
  vec3 h = toHsv(clamp(c, 0.0, 1.0));
  float x = h.x < 0.5 ? h.x : h.x - 1.0;
  x += 0.036 * exp(-pow((x + 0.012) / 0.032, 2.0)) * smoothstep(0.15, 0.6, h.y);
  x = x < 0.0 ? x + 1.0 : x;
  x += 0.045 * exp(-pow((x - 0.5) / 0.05, 2.0)) - 0.022 * exp(-pow((x - 0.66) / 0.035, 2.0));
  c = toRgb(vec3(x, h.y * mix(1.1, 0.94, smoothstep(0.55, 1.0, h.y)), h.z));
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  c = mix(vec3(0.078, 0.062, 0.05), vec3(0.99, 0.972, 0.935), c);
  // Grain, stronger in the mid tones
  vec2 g = px / dpr;
  float l = dot(c, LUM);
  float grain = (hash(floor(g * 1.25) + seed) + hash(floor(g * 1.25) + seed + 17.3) + noise(g * 0.62 + seed * 1.7)) / 1.5 - 1.0;
  return c + grain * 0.105 * (0.35 + 0.65 * (1.0 - pow(abs(l * 2.0 - 0.9), 2.0)));
}

// The pen follows the middle of every edge with the same fine width; hatching in the shade; reds kept as red ink
float bump(vec2 px) { return lumAt(px, lod + 1.2) - lumAt(px, lod + 4.2); }
vec3 drawing(vec2 px) {
  float e = 1.5 * dpr, m = bump(px);
  vec2 slope = vec2(bump(px + vec2(e, 0)) - bump(px - vec2(e, 0)), bump(px + vec2(0, e)) - bump(px - vec2(0, e))) / (2.0 * e);
  float k = length(slope);
  float width = mix(0.55, 0.95, smoothstep(0.015, 0.05, k * dpr)) * dpr;
  float ink = smoothstep(0.006, 0.02, k * dpr) * (1.0 - smoothstep(width * 0.6, width * 0.6 + 1.1, abs(m) / max(k, 1e-5)));
  vec3 soft = textureLod(film, at(px), lod + 3.0).rgb;
  float v = dot(soft, LUM);
  vec2 g = px / dpr;
  float h1 = line((fract((g.x + g.y) / 9.0) - 0.5) * 9.0 * 0.707 * dpr, 0.35 * dpr) * (1.0 - smoothstep(0.4, 0.5, v));
  float h2 = line((fract((g.x - g.y) / 9.0) - 0.5) * 9.0 * 0.707 * dpr, 0.35 * dpr) * (1.0 - smoothstep(0.13, 0.22, v));
  vec3 pen = mix(INK, ALMAGRA, smoothstep(0.22, 0.42, soft.r - max(soft.g, soft.b * 1.02)));
  return mix(PAGE, pen, clamp(max(ink * 0.95, max(h1, h2) * 0.42), 0.0, 1.0));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 q = clamp(px - frame.xy + 0.5, 0.0, 1.0) * clamp(frame.xy + frame.zw - px + 0.5, 0.0, 1.0);
  float a = q.x * q.y;
  if (a <= 0.0) { o = vec4(0.0); return; }

  float blank = smoothstep(-1.0, 1.0, (px.x - frame.x) - open * (frame.z + 4.0));
  vec2 k = on * pane, e = abs(px - ptr);
  float box = on > 0.02 && e.x < k.x && e.y < k.y ? 1.0 : 0.0;
  float ink = max(blank, box);
  vec3 c = ink < 1.0 ? finish(px) : vec3(0.0);
  if (ink > 0.0) c = mix(c, drawing(px), ink);
  if (open > 0.0 && open < 1.0) c = mix(c, INK, line((px.x - frame.x) - open * (frame.z + 4.0), dpr) * 0.6);
  // Construction lines through the sides of the window, dark on paper and light on the picture
  c = mix(c, PAGE * mix(1.0, 0.25, ink), max(line(e.x - k.x, dpr), line(e.y - k.y, dpr)) * on * 0.55);
  if (dim > 0.0) {
    // Shade for the headline that ends up over the film, low on the left
    vec2 r = (px - frame.xy) / frame.zw;
    c *= 1.0 - dim * (0.2 + 0.5 * (1.0 - smoothstep(0.1, 0.95, r.x)) * smoothstep(0.1, 0.75, r.y));
  }
  o = vec4(clamp(c, 0.0, 1.0) * a, a);
}`;
