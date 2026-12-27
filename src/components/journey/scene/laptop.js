import { Toy, K, T, RX, S, mm, RAD, I4, range, circle, round, seg, hash, GONE } from "./toy.js";
import { frauen } from "./cities.js";

/* His laptop, so big that the keys are made to be jumped on. Shut at q = 0. */
const P = phone => (phone ? { w: 7, d: 5.6, cols: 7, rows: 3, key: 0.8 } : { w: 9.4, d: 6.4, cols: 10, rows: 4, key: 0.78 }),
  BASE = 0.42;
export const lid = q => 104 * seg(q, 0.05, 0.95);
/** The middle of each key, and its size. */
export const keys = phone => {
  const p = P(phone),
    px = (p.w - 0.9) / p.cols,
    z = BASE,
    y0 = p.d / 2 - 1.15;
  return range(p.rows * p.cols, i => {
    const r = Math.floor(i / p.cols),
      c = i % p.cols;
    return [-(p.w - 0.9) / 2 + (c + 0.5) * px, y0 - r * 0.94, z, px - 0.12];
  });
};
export const press = (i, t) => {
  const s = Math.sin(t * (3.1 + hash(i) * 1.6) + i * 2.3);
  return Math.max(0, s) ** 1.5;
}; // how high the one who works on it is
const TINT = [K.red, K.yellow, K.sky, K.pink, K.cream, K.cream, K.cream, K.green, K.orange, K.purple];
export const PAD = phone => {
  const p = P(phone);
  return [0, -p.d / 2 + 0.95, BASE + 0.02];
};

export function laptop(phone) {
  const g = new Toy(),
    { w, d, cols, rows } = P(phone),
    all = keys(phone);
  g.part();
  g.dye(K.grey).slab(round(w, d, 0.5, 0, 0, 5), 0.06, BASE, { side: 0xa9aebb, ang: 60 });
  g.dye(K.dark).slab(round(w - 1, d - 1, 0.4, 0, 0, 4), 0, 0.06);
  g.part();
  g.dye(K.coal).sheet(round(w - 0.66, rows * 0.94 + 0.18, 0.18, 0, d / 2 - 1.15 - (rows - 1) * 0.47, 3), BASE + 0.006);
  g.line(
    round(w - 0.66, rows * 0.94 + 0.18, 0.18, 0, d / 2 - 1.15 - (rows - 1) * 0.47, 3).map(p => [...p, BASE + 0.008]),
    1,
    { close: 1 },
  );
  g.part();
  g.dye(K.white).sheet(round(w * 0.32, 1.1, 0.16, 0, -d / 2 + 0.82, 3), BASE + 0.006);
  g.line(
    round(w * 0.32, 1.1, 0.16, 0, -d / 2 + 0.82, 3).map(p => [...p, BASE + 0.008]),
    1,
    { close: 1 },
  );
  all.forEach(([x, y, z, kw], i) => {
    g.part((t, q) => T(x, y, z + 0.02 + 0.13 * (1 - (press(i, t) < 0.04 ? 0.75 : 0)) - 0.1 + (q < 0.3 ? -0.05 : 0)));
    g.dye(TINT[(i * 7 + Math.floor(i / cols) * 3) % 10]).chunk(round(kw, 0.82, 0.16, 0, 0, 3), -0.05, 0.15, 0.07);
  });
  // the lid, on its hinge, with the code that is being written
  const h = d - 0.1,
    L = (t, q) => mm(T(0, d / 2 - 0.1, BASE + 0.08), RX(-lid(q)), T(0, 0, 0)); // the lid lies towards -y when it is shut
  g.part(L);
  g.dye(K.grey).at(I4, g => {
    g.slab(round(w, h, 0.45, 0, -h / 2, 5), 0.02, 0.2, { side: 0xa9aebb, ang: 60, under: K.dark });
  });
  g.dye(K.dark).sheet(round(w - 0.1, h - 0.1, 0.4, 0, -h / 2, 5), 0.014, [], 1);
  g.at(T(0, -h / 2, 0.205), g => {
    g.dye(K.white);
    const s = circle(0.62, 26);
    g.sheet(
      range(34, i => {
        const a = (40 + (i / 33) * 280) * RAD;
        return [0.52 * Math.cos(a), 0.52 * Math.sin(a)];
      }).concat(
        range(34, i => {
          const a = (320 - (i / 33) * 280) * RAD;
          return [0.27 * Math.cos(a), 0.27 * Math.sin(a)];
        }),
      ),
    );
    void s;
  });
  // the screen looks down when shut: x to the right, up along +y of the lid from the far edge
  const scr = (t, q) => mm(L(t, q), T(0, 0, 0.008), RX(180));
  g.part(scr);
  g.dye(0x1d1a29, 0.75).sheet(round(w - 0.5, h - 0.62, 0.2, 0, h / 2 + 0.03, 3));
  g.dye(K.coal).at(T(0, 0, 0.002), g => {
    for (let k = 0; k < 3; k++)
      g.in([K.red, K.yellow, K.green][k], g => g.sheet(circle(0.1, 10, -w / 2 + 0.6 + k * 0.3, h - 0.6), 0.002), 0.75);
  });
  const ind = [0, 1, 2, 2, 1, 2, 3, 2, 1, 0],
    N = phone ? 8 : 9,
    step = (h - 1.5) / N;
  for (let k = 0; k < N; k++) {
    let x = -w / 2 + 0.65 + ind[k] * 0.55;
    const n = 2 + Math.floor(hash(k * 3 + 1) * 2.6);
    for (let j = 0; j < n && x < w * 0.32; j++) {
      const l = 0.55 + hash(k * 7 + j * 3) * (phone ? 0.9 : 1.5),
        x0 = x,
        o = k * 0.5 + j * 0.16;
      g.part((t, q) => {
        const u = (((t * 0.75 - o) % 9) + 9) % 9,
          e = q < 0.5 ? 0 : seg(u, 0, 0.22) * (1 - seg(u, 8.4, 8.9));
        return e < 0.01 ? GONE : mm(scr(t, q), T(x0, h - 1.15 - k * step, 0.006), S(e, 1, 1));
      });
      g.dye([K.pink, K.sky, K.yellow, K.mint, K.orange, K.white][Math.floor(hash(k * 5 + j * 11) * 6)], 0.75).sheet(
        round(l, step * 0.5, step * 0.25, l / 2, 0, 4),
      );
      x += l + 0.22;
    }
  }
  g.part();
  g.at(mm(T(phone ? 1.6 : w / 2 + 1.9, d / 2 + (phone ? 2.6 : 0.9), 0), S(phone ? 1.55 : 1.25)), g => frauen(g));
  return g.done({ yaw: phone ? 17 : 20, x: 0, y: phone ? 0.6 : 0.4 });
}
export const LID = phone => {
  const p = P(phone);
  return [p.w, p.d];
};
