import { Toy, K, T, RX, RY, RZ, S, mm, mul, TAU, range, circle, rect, round, soft, hash, GONE, wheel, UP } from "./toy.js";

/* The drive from Granada to Munich: a road that comes out of one roll and goes into the other, and a small yellow car loaded to the roof. */
export const ROAD = 0.2,
  SIT = [
    [0.02, -0.42, ROAD + 0.42],
    [0.02, 0.42, ROAD + 0.42],
  ],
  LEN = phone => (phone ? 8.4 : 14);
export function car(phone) {
  const g = new Toy(),
    L = LEN(phone),
    W = 4.4,
    V = 3.6,
    r = 0.62;
  g.part();
  g.dye(0x3a3543).slab(rect(L, W), 0.06, ROAD, { side: K.dark });
  for (const s of [-1, 1]) g.in(K.cream, g => g.sheet(rect(L, 0.1, 0, s * (W / 2 - 0.28)), ROAD + 0.005), 0.75);
  const n = phone ? 4 : 6,
    pitch = L / n;
  for (let k = 0; k < n; k++) {
    g.part(t => {
      const x = L / 2 - ((k * pitch + t * V) % L),
        e = Math.min(1, (L / 2 - Math.abs(x)) * 1.6);
      return e < 0.04 ? GONE : mul(T(x, -1.35, ROAD + 0.008), S(e, 1, 1));
    });
    g.dye(K.yellow, 0.75).sheet(rect(1.1, 0.17));
  }
  for (const s of [-1, 1]) {
    g.part(t => mul(T((s * L) / 2, 0, r + 0.02), RY((((-t * V) / r) * 57.3 * 1) % 360)));
    g.at(RX(90), g => {
      g.dye(0x3a3543).spin(
        [
          [r, -W / 2],
          [r, W / 2],
        ],
        { n: 26 },
      );
      for (const z of [-W / 2 - 0.005, W / 2 + 0.005])
        g.line(
          range(60, i => {
            const a = (i / 59) * 3.2 * TAU,
              q = 0.06 + ((r - 0.06) * i) / 59;
            return [q * Math.cos(a), q * Math.sin(a), z];
          }),
          1,
        );
    });
  }
  // where from and where to
  [
    ["GRANADA", -L / 2 + (phone ? 1.5 : 1.9), K.orange],
    ["MUNICH", L / 2 - (phone ? 1.5 : 1.9), K.sky],
  ].forEach(([w, x, c], k) => {
    g.part();
    g.dye(K.grey).rod([x, 2.7, 0], [x, 2.7, 2.6], 0.08);
    g.dye(c).plate(round(k ? 2.6 : 3, 0.86, 0.16, x, 2.95, 4), 2.52, 0.14, { ang: 60, side: K.dark });
    g.at(T(x, 2.5, 2.95), g => g.text(w, k ? 0.42 : 0.4, 0, K.ink));
  });
  // mountains go by
  for (let k = 0; k < (phone ? 2 : 4); k++) {
    const n = phone ? 2 : 4,
      h = 1.7 + hash(k * 3 + 2) * 1.5;
    g.part(t => {
      const u = (t / 17 + k / n) % 1,
        x = L / 2 + 1.5 - u * (L + 3),
        e = Math.min(1, Math.min(u, 1 - u) * 7);
      return e < 0.03 ? GONE : mul(T(x, 4.4 + (k % 2) * 0.9, 0), S(1, 1, e));
    });
    const p = circle(1.5 + h * 0.25, 7, 0, 0, k),
      q = f => p.map(([x, y]) => [x * f, y * f]);
    g.dye([K.purple, K.denim, K.green, K.purple][k]).slab(p, 0, h * 0.62, { q: q(0.38), ang: 30 });
    g.dye(K.white).slab(q(0.38), h * 0.62, h, { q: q(0.03), ang: 30 });
  }
  // the car, front at +x
  const bob = t => T(0, 0, ROAD + 0.022 * Math.sin(t * 11) + 0.012 * Math.sin(t * 17)),
    w = 1.8,
    F = 2.05;
  g.part(bob);
  const side = soft(
    [
      [-1.98, 0.34, 0.16],
      [F, 0.34, 0.16],
      [F + 0.04, 0.86, 0.3],
      [1.05, 1.06, 0.2],
      [-1.92, 1.06, 0.2],
    ],
    0.15,
    4,
  );
  g.dye(K.yellow).plate(side, -w / 2, w, { ang: 70 });
  g.dye(K.cream).brick(0.22, w + 0.1, 0.2, F, 0, 0.32, 0.06);
  g.brick(0.22, w + 0.1, 0.2, -1.98, 0, 0.32, 0.06);
  for (const s of [-1, 1]) {
    g.at(mul(T(F + 0.045, s * 0.58, 0.72), RZ(90)), g =>
      g.at(UP, g => {
        g.in(K.white, g => g.sheet(circle(0.15, 14), -0.012), 0.75);
        g.line(
          circle(0.15, 14).map(p => [...p, -0.014]),
          1,
          { close: 1 },
        );
      }),
    );
    const y = s * (w / 2 + 0.008);
    g.at(mul(T(0, y, 0), UP), g => {
      g.line(
        [
          [-0.52, 0.42],
          [-0.52, 1.05],
        ],
        0.5,
      );
      g.line(
        [
          [0.66, 0.42],
          [0.66, 1.05],
        ],
        0.5,
      );
      g.line(
        [
          [0.3, 0.86],
          [0.52, 0.86],
        ],
        1,
        { w: 1.6 },
      );
      for (const x of [-1.2, 1.22])
        g.in(
          K.ink,
          g =>
            g.sheet([
              ...range(13, i => {
                const a = (i / 12) * Math.PI;
                return [x + 0.5 * Math.cos(a), 0.36 + 0.5 * Math.sin(a)];
              }),
              [x - 0.5, 0.3],
              [x + 0.5, 0.3],
            ]),
          0.75,
        );
    });
  }
  for (const x of [-1.2, 1.22])
    for (const s of [-1, 1]) {
      const M = mm(T(x, s * (w / 2 - 0.02), 0.4), RZ(s > 0 ? 180 : 0));
      g.part(t => mul(T(0, 0, ROAD - 0.02), mul(M, RY(((s * -t * 560) % 360) * -1))));
      wheel(g, 0.4, 0.3, K.grey);
    }
  // cabin: pillars, glass and roof
  g.part(bob);
  const b = [
      [-1.62, 1.06],
      [0.98, 1.06],
    ],
    t = [
      [-1.36, 1.78],
      [0.52, 1.78],
    ],
    y = w / 2 - 0.06;
  for (const s of [-1, 1]) {
    const P = (u, v) => {
      const x0 = b[0][0] + (b[1][0] - b[0][0]) * u,
        x1 = t[0][0] + (t[1][0] - t[0][0]) * u;
      return [x0 + (x1 - x0) * v, s * (y - 0.1 * v), 1.06 + 0.72 * v];
    };
    for (const [u0, u1] of [
      [0, 0.09],
      [0.47, 0.53],
      [0.93, 1],
    ]) {
      g.dye(K.yellow).quad(P(u0, 0), P(u1, 0), P(u1, 1), P(u0, 1));
      for (const u of [u0, u1]) g.line([P(u, 0), P(u, 1)], 1);
    }
    g.dye(K.sky, 0.1).quad(P(0.09, 0), P(0.93, 0), P(0.93, 1), P(0.09, 1));
    g.dye(K.yellow);
  }
  g.dye(K.sky, 0.1).quad([b[1][0], -y, 1.06], [b[1][0], y, 1.06], [t[1][0], y - 0.1, 1.78], [t[1][0], -y + 0.1, 1.78]);
  g.dye(K.yellow);
  g.chunk(round(2, w - 0.28, 0.2, (t[0][0] + t[1][0]) / 2, 0, 4), 1.76, 1.92, 0.07);
  g.in(K.red, g => {
    for (const s of [-1, 1]) g.brick(0.5, 0.5, 0.5, -0.35, s * 0.42, 0.62, 0.1);
  });
  // luggage
  g.part(bob);
  g.dye(K.dark);
  for (const x of [-1, 0.15]) g.rod([x, -0.7, 1.98], [x, 0.7, 1.98], 0.04);
  for (const [x, yy, W_, D, H, c, z] of [
    [-0.75, -0.25, 0.95, 0.6, 0.42, K.red, 2.02],
    [0.12, -0.22, 0.62, 0.7, 0.34, K.sky, 2.02],
    [-0.5, 0.42, 1.2, 0.5, 0.36, K.green, 2.02],
    [-0.5, -0.1, 0.8, 0.62, 0.34, K.pink, 2.45],
  ]) {
    g.part(bob);
    g.dye(c).chunk(round(W_, D, 0.1, x, yy, 3), z, z + H, 0.05);
    g.in(K.cream, g => {
      for (const s of [-0.26, 0.26])
        g.at(mul(T(x + s * W_, yy - D / 2 - 0.006, z), UP), g => {
          g.sheet(rect(0.07, H - 0.06, 0, H / 2 - 0.03));
        });
    });
    g.dye(K.dark).at(T(x, yy - D / 2 - 0.03, z + H * 0.55), g => g.brick(0.2, 0.05, 0.07));
  }
  return g.done({ yaw: phone ? -34 : -16, x: 0 });
}
