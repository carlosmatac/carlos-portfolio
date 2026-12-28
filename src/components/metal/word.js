/** The same letters with their corners worn away, as a liquid would leave them: blurred and cut again. */
function wear(a, w, h, r) {
  const b = new Float32Array(a.length), run = (from, to, n, m, step, next) => {
    for (let j = 0; j < m; j++) {
      let sum = 0;
      for (let i = -r; i < n; i++) {
        if (i + r < n) sum += from[j * next + (i + r) * step];
        if (i >= 0) to[j * next + i * step] = sum / (2 * r + 1);
        if (i - r >= 0) sum -= from[j * next + (i - r) * step];
      }
    }
  };
  for (let k = 0; k < 2; k++) { run(a, b, w, h, 1, w); run(b, a, h, w, w, 1); }
  for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, (a[i] - 0.5) * r * 1.2 + 0.5));
}

const done = new Map();
/** Text blown up like a balloon. It is slow, so each one is kept: whoever comes back to the page finds it done. */
export function inflate(lines, family, width = 900, most = 210, worn = 0) {
  const key = [...lines, family, width, most, worn].join("|");
  if (!done.has(key)) done.set(key, blow(lines, family, width, most, worn));
  return done.get(key);
}

/** A sheet of rubber held at the edge of the letters. For every point: its slope to the right and up, its height and the letter itself. */
function blow(lines, family, width, most, worn) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  const font = px => `800 ${px}px ${family}`;
  g.font = font(100);
  g.letterSpacing = "-3px";
  const widest = Math.max(...lines.map(l => g.measureText(l).width)), pad = 26, size = Math.min(most, ((width - pad * 2) / widest) * 100), step = size * 0.9;
  const W = (c.width = Math.ceil((widest * size) / 100 + pad * 2)), H = (c.height = Math.ceil(step * lines.length + size * 0.22 + pad * 2));
  g.font = font(size);
  g.letterSpacing = `${-size * 0.03}px`;
  g.textBaseline = "alphabetic";
  g.lineJoin = "round";
  g.lineWidth = size * 0.035;
  lines.forEach((l, i) => { g.fillText(l, pad, pad + size * 0.76 + i * step); g.strokeText(l, pad, pad + size * 0.76 + i * step); });
  const paint = g.getImageData(0, 0, W, H).data, ink = new Float32Array(W * H), h = new Float32Array(W * H), out = new Float32Array(W * H * 4), inside = [];
  for (let i = 0; i < ink.length; i++) ink[i] = paint[i * 4 + 3] / 255;
  if (worn) wear(ink, W, H, Math.round(size * worn));
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (ink[y * W + x] > 0.43) inside.push(y * W + x);
  const reach = size * 0.09, load = 2 / reach;
  for (let k = 0, turns = 90 * Math.max(1, size / 210); k < turns; k++) {
    const go = k & 1 ? 1 : -1;
    for (let j = go > 0 ? 0 : inside.length - 1; j >= 0 && j < inside.length; j += go) {
      const i = inside[j], v = (h[i - 1] + h[i + 1] + h[i - W] + h[i + W] + load) * 0.25;
      h[i] += (v - h[i]) * (k < turns - 8 ? 1.82 : 1);
    }
  }
  for (let i = 0; i < W * H; i++) { h[i] = Math.sqrt(Math.max(0, h[i]) * reach * 0.5); out[i * 4 + 2] = h[i]; out[i * 4 + 3] = ink[i]; }
  // The slope is worked out here: a texture of the height alone is too coarse for it, and the metal would show it.
  for (const i of inside) { out[i * 4] = (h[i + 1] - h[i - 1]) / 2; out[i * 4 + 1] = (h[i - W] - h[i + W]) / 2; }
  return { data: out, w: W, h: H, pad, size, lines: lines.length };
}
