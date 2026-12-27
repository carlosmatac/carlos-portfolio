/** Text blown up like a balloon: how high it is at every point (a sheet of rubber held at the edge of the letters) and the letters themselves. */
export function inflate(lines, family, width = 900) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  const font = px => `800 ${px}px ${family}`;
  g.font = font(100);
  g.letterSpacing = "-3px";
  const widest = Math.max(...lines.map(l => g.measureText(l).width)), pad = 26, size = Math.min(210, ((width - pad * 2) / widest) * 100), step = size * 0.9;
  const W = (c.width = Math.ceil((widest * size) / 100 + pad * 2)), H = (c.height = Math.ceil(step * lines.length + size * 0.22 + pad * 2));
  g.font = font(size);
  g.letterSpacing = `${-size * 0.03}px`;
  g.textBaseline = "alphabetic";
  g.lineJoin = "round";
  g.lineWidth = size * 0.035;
  lines.forEach((l, i) => { g.fillText(l, pad, pad + size * 0.76 + i * step); g.strokeText(l, pad, pad + size * 0.76 + i * step); });
  const ink = g.getImageData(0, 0, W, H).data, h = new Float32Array(W * H), out = new Float32Array(W * H * 2), inside = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (ink[(y * W + x) * 4 + 3] > 110) inside.push(y * W + x);
  const reach = size * 0.09, load = 2 / reach;
  for (let k = 0; k < 90; k++) {
    const go = k & 1 ? 1 : -1;
    for (let j = go > 0 ? 0 : inside.length - 1; j >= 0 && j < inside.length; j += go) {
      const i = inside[j], v = (h[i - 1] + h[i + 1] + h[i - W] + h[i + W] + load) * 0.25;
      h[i] += (v - h[i]) * 1.82;
    }
  }
  for (let i = 0; i < W * H; i++) { out[i * 2] = Math.sqrt(Math.max(0, h[i]) * reach * 0.5); out[i * 2 + 1] = ink[i * 4 + 3] / 255; }
  return { data: out, w: W, h: H, pad, size, lines: lines.length };
}
