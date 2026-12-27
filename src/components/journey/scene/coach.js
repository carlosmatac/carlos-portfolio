import { Toy, K, T, RY, RZ, S, mm, mul, range, circle, rect, round, seg, GONE, wheel, UP } from "./toy.js";
import { frauen, petrov } from "./cities.js";

/* The green coach of his Erasmus year, front at -x. The skin comes off in sections, from the front to the back, and inside there are seats for twenty-eight. */
const L = 10.8,
  W = 2.8,
  FLOOR = 0.74,
  SILL = 1.36,
  HEAD = 2.72,
  TOP = 3.02,
  R = 0.8;
export const SEATS = range(28, i => {
    const r = Math.floor(i / 4),
      c = i % 4;
    return [-3.05 + r * 1.17, [-1.02, -0.44, 0.44, 1.02][c], FLOOR];
  }),
  DRIVER = [-4.45, -0.55, FLOOR];

/** The outline of the coach from above, between two cuts: the near side (s = -1) or the far one. */
const edge = (s, x0, x1) => {
  const o = [];
  const n = 9;
  if (x0 < -L / 2 + R)
    for (let i = 0; i <= n; i++) {
      const a = ((i / n) * Math.PI) / 2;
      o.push([-L / 2 + R - R * Math.cos(a), s * (W / 2 - R + R * Math.sin(a))]);
    }
  else o.push([x0, (s * W) / 2]);
  if (x1 > L / 2 - R * 0.5)
    for (let i = 0; i <= n; i++) {
      const a = ((i / n) * Math.PI) / 2,
        r = R * 0.5;
      o.push([L / 2 - r + r * Math.sin(a), s * (W / 2 - r + r * Math.cos(a))]);
    }
  else o.push([x1, (s * W) / 2]);
  return o;
};
const strip = (g, p, z0, z1, c, o = {}) => {
  g.in(
    c,
    g => {
      for (let i = 0; i < p.length - 1; i++) g.quad([...p[i], z0], [...p[i + 1], z0], [...p[i + 1], z1], [...p[i], z1]);
    },
    o.a,
  );
  if (o.low !== 0)
    g.line(
      p.map(v => [...v, z0]),
      1,
    );
  if (o.top !== 0)
    g.line(
      p.map(v => [...v, z1]),
      1,
    );
  if (o.ends !== 0)
    for (const v of [p[0], p.at(-1)])
      g.line(
        [
          [...v, z0],
          [...v, z1],
        ],
        1,
      );
};

export function coach(phone) {
  const g = new Toy(),
    road = 17,
    cuts = [-L / 2, -3.62, -1.86, -0.1, 1.66, 3.42, L / 2],
    off =
      (k, h = 2.35) =>
      (t, q) =>
        T(0, 0, h * seg(q, 0.02 + k * 0.07, 0.5 + k * 0.07));
  // the road, which never stops
  g.part();
  g.dye(0x3a3543).slab(round(road, 5.4, 0.7, 0, 0.1, 5), -0.16, 0, { side: K.dark, ang: 60 });
  for (const s of [-1, 1]) g.in(K.cream, g => g.sheet(rect(road - 1.6, 0.09, 0, 0.1 + s * 2.35), 0.006), 0.75);
  for (let k = 0; k < 6; k++) {
    g.part(t => {
      const x = ((k * 2.6 + t * 5.2) % 15.6) - 7.8,
        e = Math.min(1, (7.8 - Math.abs(x)) * 2);
      return e < 0.05 ? GONE : mul(T(x, -1.98, 0.012), S(e, 1, 1));
    });
    g.dye(K.yellow, 0.75).sheet(rect(1.2, 0.16));
  }
  // what goes past the window
  [
    [frauen, 0],
    [petrov, 0.5],
  ].forEach(([f, at]) => {
    g.part(t => {
      const u = (t / 15 + at) % 1,
        x = -13 + 26 * u,
        e = Math.min(1, Math.min(u, 1 - u) * 9);
      return e < 0.03 ? GONE : mm(T(x, 5.4, -0.2), S(1.25, 1.25, 1.25 * e));
    });
    f(g);
  });
  // floor, bumpers and wheels
  g.part();
  g.dye(K.dark).slab(round(L - 0.5, W - 0.3, 0.5, 0, 0, 4), 0.42, FLOOR - 0.1, { ang: 60 });
  g.dye(K.grey).slab(round(L - 0.3, W - 0.16, 0.6, 0, 0, 4), FLOOR - 0.1, FLOOR, { ang: 60, top: K.lilac });
  g.in(K.purple, g => g.sheet(rect(L - 1.9, 0.42, 0.3, 0), FLOOR + 0.004));
  for (const x of [-3.35, 2.5, 3.72])
    for (const s of [-1, 1]) {
      const M = mm(T(x, s * (W / 2 - 0.07), 0.56), RZ(s > 0 ? 180 : 0));
      g.part(t => mul(M, RY((s * -t * 420) % 360)));
      wheel(g, 0.56, 0.42, K.grey);
    }
  // seats
  for (const [i, [x, y, z]] of SEATS.entries()) {
    g.part();
    g.at(T(x, y, z), g => {
      g.dye(i % 8 < 4 ? K.purple : K.red).brick(0.5, 0.52, 0.2, 0.06, 0, 0.03, 0.1);
      g.at(T(0.28, 0, 0.2), g =>
        g.at(RY(8), g => {
          g.brick(0.14, 0.5, 0.72, 0, 0, 0, 0.06);
          g.dye(K.cream).brick(0.17, 0.36, 0.18, 0, 0, 0.52, 0.05);
        }),
      );
    });
  }
  g.part();
  g.at(T(...DRIVER), g => {
    g.dye(K.dark).brick(0.5, 0.52, 0.2, 0.06, 0, 0.03, 0.1);
    g.brick(0.14, 0.5, 0.8, 0.3, 0, 0.1, 0.06);
  });
  g.dye(K.coal).brick(0.3, 1.9, 0.5, -5.0, 0, FLOOR, 0.12);
  g.at(mm(T(-4.8, -0.55, 1.32), RY(-65)), g => g.dye(K.ink).slab(circle(0.27, 16), 0, 0.05, { holes: [circle(0.19, 16)] }));
  // the skin, in six sections
  for (let k = 0; k < 6; k++) {
    const a = cuts[k],
      b = cuts[k + 1];
    for (const s of [-1, 1]) {
      g.part(off(k));
      const p = edge(s, a, b),
        low = p.map(([x, y]) => [x, y]);
      strip(g, low, 0.4, 0.62, K.dark);
      strip(g, low, 0.62, SILL, K.green);
      strip(
        g,
        low.map(([x, y]) => [x, y + s * 0.006]),
        0.9,
        1.06,
        K.orange,
        { ends: 0 },
      );
      strip(g, p, HEAD, TOP, K.green);
      // pillars; the glass goes round the front
      if (k === 0) {
        const f = p.slice(0, 9);
        g.in(K.sky, g => strip(g, f, SILL, HEAD, K.sky, { a: 0.1, low: 0, top: 0, ends: 0 }));

        strip(g, [p[8], p[9], [p[9][0] + 0.16, p[9][1]]], SILL, HEAD, K.green);
        if (s < 0)
          strip(
            g,
            [
              [-3.78, -W / 2],
              [-3.62, -W / 2],
            ],
            SILL,
            HEAD,
            K.green,
          );
        else
          strip(
            g,
            [
              [-3.78, W / 2],
              [-3.62, W / 2],
            ],
            SILL,
            HEAD,
            K.green,
          );
      } else {
        strip(
          g,
          [
            [a, (s * W) / 2],
            [a + 0.09, (s * W) / 2],
          ],
          SILL,
          HEAD,
          K.green,
        );
        if (k < 5)
          strip(
            g,
            [
              [b - 0.09, (s * W) / 2],
              [b, (s * W) / 2],
            ],
            SILL,
            HEAD,
            K.green,
          );
        else
          strip(
            g,
            p.slice(p.length > 9 ? 0 : 1).map((v, i) => (i ? v : [4.5, v[1]])),
            SILL,
            HEAD,
            K.green,
          );
      }
      // wheel arches, luggage doors and lights
      for (const x of [-3.35, 2.5, 3.72])
        if (x > a && x < b)
          g.at(mul(T(x, s * (W / 2 + 0.012), 0.56), UP), g => {
            const p = [
              ...range(15, i => {
                const u = (i / 14) * Math.PI;
                return [0.72 * Math.cos(u), 0.72 * Math.sin(u)];
              }),
              [-0.72, -0.18],
              [0.72, -0.18],
            ];
            g.in(K.ink, g => g.sheet(p), 0.75);
          });
      if (k > 1 && k < 4)
        g.at(mul(T((a + b) / 2, s * (W / 2 + 0.01), 1.17), UP), g =>
          g.line(
            [
              [-0.14, 0],
              [0.14, 0],
            ],
            1,
            { w: 1.6 },
          ),
        );
    }
    g.part(off(k, 3));
    const x0 = a,
      x1 = b,
      half = [...edge(-1, x0, x1), ...edge(1, x0, x1).reverse()];
    g.dye(K.green);
    const q = inset2(half, 0.3, k);
    g.slab(half, TOP, TOP + 0.28, { q, ang: 50 });
    if (k === 2 || k === 4) {
      g.dye(K.cream).chunk(round(1.3, 1.3, 0.22, (a + b) / 2, 0, 3), TOP + 0.28, TOP + 0.52, 0.08);
      for (let j = -2; j <= 2; j++)
        g.line(
          [
            [(a + b) / 2 - 0.35, j * 0.17, TOP + 0.525],
            [(a + b) / 2 + 0.35, j * 0.17, TOP + 0.525],
          ],
          0.5,
        );
    }
    if (k === 1 || k === 3) g.dye(K.mint).slab(round(0.9, 0.9, 0.15, (a + b) / 2, 0, 3), TOP + 0.28, TOP + 0.34);
  }
  // the front: windscreen, sign, lights
  g.part(off(0));
  const X = -L / 2,
    f = W / 2 - R,
    F = mul(T(X, 0, 0), [0, 0, 1, 0, -1, 0, 0, 0, 0, 1, 0, 0]);
  strip(
    g,
    [
      [X, -f],
      [X, f],
    ],
    0.4,
    0.62,
    K.dark,
    { ends: 0 },
  );
  strip(
    g,
    [
      [X, -f],
      [X, f],
    ],
    0.62,
    SILL,
    K.green,
    { ends: 0 },
  );
  strip(
    g,
    [
      [X, -f],
      [X, f],
    ],
    HEAD,
    TOP,
    K.green,
    { ends: 0 },
  );
  strip(
    g,
    [
      [X, -f],
      [X, f],
    ],
    SILL,
    HEAD,
    K.sky,
    { a: 0.1, ends: 0 },
  );
  g.at(F, g => {
    g.in(K.cream, g => {
      g.sheet(round(1.9, 0.3, 0.08, 0, 2.52, 3), -0.05);
    });
    g.line(
      round(1.9, 0.3, 0.08, 0, 2.52, 3).map(p => [...p, -0.052]),
      1,
      { close: 1 },
    );
    g.in(K.orange, g => g.sheet(rect(2 * f, 0.16, 0, 0.98), -0.008));
    g.line(
      [
        [-f, 0.9, -0.012],
        [f, 0.9, -0.012],
      ],
      1,
    );
    g.line(
      [
        [-f, 1.06, -0.012],
        [f, 1.06, -0.012],
      ],
      1,
    );
    g.in(K.white, g => g.sheet(round(0.56, 0.16, 0.04, 0, 0.74, 2), -0.02));
    g.line(
      round(0.56, 0.16, 0.04, 0, 0.74, 2).map(p => [...p, -0.022]),
      0.5,
      { close: 1 },
    );
  });
  for (const s of [-1, 1]) {
    g.at(mm(T(X + R * (1 - Math.cos(0.6)), s * (f + R * Math.sin(0.6)), 0.8), RZ(s < 0 ? 34.4 : -34.4)), g =>
      g.at([0, 0, 1, 0, -1, 0, 0, 0, 0, 1, 0, 0], g => {
        g.in(K.yellow, g => g.sheet(circle(0.15, 16), -0.04));
        g.line(
          circle(0.15, 16).map(p => [...p, -0.042]),
          1,
          { close: 1 },
        );
      }),
    );
    g.dye(K.dark).rod([X + 0.55, s * (W / 2 - 0.1), 2.95], [X - 0.1, s * (W / 2 + 0.32), 2.75], 0.035);
    g.dye(K.dark).at(T(X - 0.12, s * (W / 2 + 0.34), 2.35), g => g.brick(0.12, 0.22, 0.46, 0, 0, 0, 0.05));
    g.line(
      [
        [X - 0.02, s * 0.1, SILL + 0.02],
        [X - 0.02, s * 0.75, SILL + 0.5],
      ],
      1,
      { w: 1.6 },
    );
  }
  g.at(mul(T(X - 0.056, 0, 2.52), RZ(-90)), g => g.text("MUNICH", 0.22, 0, K.ink));
  g.part(off(5));
  {
    const r = R * 0.5,
      y = W / 2 - r,
      X = L / 2;
    for (const [z0, z1, c] of [
      [0.4, 0.62, K.dark],
      [0.62, SILL, K.green],
      [SILL, HEAD, K.dark],
      [HEAD, TOP, K.green],
    ])
      strip(
        g,
        [
          [X, -y],
          [X, y],
        ],
        z0,
        z1,
        c,
        { ends: 0 },
      );
  }
  return g.done({ yaw: phone ? 52 : 27, x: phone ? 0 : 0 });
}
function inset2(p, d, k) {
  const lo = Math.min(...p.map(v => v[0])),
    hi = Math.max(...p.map(v => v[0]));
  return p.map(([x, y]) => {
    const s = Math.sign(y),
      X = k === 0 ? hi - (hi - x) * (1 - d / (hi - lo)) : k === 5 ? lo + (x - lo) * (1 - d / (hi - lo)) : x;
    return [X, y - s * d * Math.min(1, Math.abs(y))];
  });
}
