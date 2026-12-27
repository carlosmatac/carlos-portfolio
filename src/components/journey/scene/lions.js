import { Toy, K, T, RY, RZ, S, mm, mul, RAD, TAU, range, circle, rect, round, seg, hash, UP } from "./toy.js";

/* Granada: a pavilion of the Court of the Lions and its fountain. It opens as he likes things to open: roof, ceiling, walls. */
const W = 3.1,
  Z = 0.36,
  COL = 2.55,
  TOP = 4.75,
  FRONT = phone => (phone ? 4.1 : 4.6);
export const FOUNT = phone => [0, -FRONT(phone) - 1.35 + 0.5, Z];
const TILE = [K.sky, K.green, K.yellow, K.white];
function column(g, x, y) {
  g.at(T(x, y, Z), g => {
    g.dye(K.white).brick(0.36, 0.36, 0.1, 0, 0, 0, 0.04);
    g.spin(
      [
        [0.15, 0.1],
        [0.11, 0.2],
        [0.1, COL - 0.55],
        [0.13, COL - 0.5],
        [0.13, COL - 0.42],
        [0.1, COL - 0.38],
        [0.18, COL - 0.2],
      ],
      { n: 14, ink: [3, 4] },
    );
    g.brick(0.42, 0.42, 0.2, 0, 0, COL - 0.2, 0.04);
  });
}
/** Half an arch with its lobes, from the left foot to the right one. */
const arch = (x, a, h, n) => {
  const o = [],
    at = u => {
      const s = Math.sin((u * Math.PI) / 2);
      return [x + a * s, h * Math.pow(Math.max(0, 1 - Math.abs(s) ** 2.2), 0.6)];
    };
  for (let k = 0; k < n; k++)
    for (let j = 0; j < 5; j++) {
      const f = j / 5,
        u = -1 + (2 * (k + f)) / n,
        p = at(u),
        c = 0.1 * (1 - Math.sin(Math.PI * f) ** 0.7),
        v = [p[0] - x, p[1] + 0.25],
        l = Math.hypot(...v) || 1;
      o.push([p[0] - (v[0] / l) * c, Math.max(0, p[1] - (v[1] / l) * c)]);
    }
  o.push([x + a, 0]);
  return o;
};
function wall(g) {
  const h = TOP - COL - Z,
    out = [
      [-W, 0],
      ...arch(-1.72, 0.5, 0.82, 5),
      ...arch(0, 0.86, 1.22, 7),
      ...arch(1.72, 0.5, 0.82, 5),
      [W, 0],
      [W, h],
      [-W, h],
    ];
  g.at(T(0, 0, Z + COL), g => {
    g.dye(K.cream).plate(out, -W, 0.34, { ang: 75, side: K.orange });
    g.at(mul(T(0, -W - 0.008, 0), UP), g => {
      // a band of tiles above, and a star on each support
      g.in(K.sky, g => g.sheet(rect(2 * W, 0.34, 0, h - 0.22)));
      for (const z of [h - 0.39, h - 0.05])
        g.line(
          [
            [-W, z, -0.004],
            [W, z, -0.004],
          ],
          1,
        );
      for (let k = 0; k < 15; k++) {
        const x = -W + ((k + 0.5) * 2 * W) / 15;
        g.in(TILE[1 + (k % 3)], g =>
          g.sheet(
            [
              [x - 0.14, h - 0.22],
              [x, h - 0.36],
              [x + 0.14, h - 0.22],
              [x, h - 0.08],
            ],
            -0.003,
          ),
        );
        g.line(
          [
            [x - 0.14, h - 0.22],
            [x, h - 0.36],
            [x + 0.14, h - 0.22],
            [x, h - 0.08],
          ].map(p => [...p, -0.005]),
          0.5,
          { close: 1 },
        );
      }
      for (const x of [-2.66, -1.06, 1.06, 2.66])
        for (let r = 0; r < (Math.abs(x) > 2 ? 3 : 2); r++) {
          const y = 0.42 + r * 0.46,
            st = range(16, i => {
              const a = i * 22.5 * RAD,
                q = i % 2 ? 0.13 : 0.19;
              return [x + q * Math.cos(a), y + (Math.abs(x) > 2 ? 0 : 0.42) + q * Math.sin(a)];
            });
          if (y + (Math.abs(x) > 2 ? 0 : 0.42) > h - 0.55) continue;
          g.in(TILE[(r + (x > 0 ? 1 : 0) + (Math.abs(x) > 2 ? 0 : 2)) % 3], g => g.sheet(st, -0.003));
          g.line(
            st.map(p => [...p, -0.005]),
            0.5,
            { close: 1 },
          );
        }
    });
  });
}
function lion(g) {
  g.dye(K.yellow);
  for (const x of [-0.2, 0.3]) for (const s of [-1, 1]) g.brick(0.17, 0.16, 0.34, x, s * 0.14, 0, 0.05);
  g.brick(0.8, 0.46, 0.36, 0.06, 0, 0.28, 0.16);
  g.dye(K.orange).at(mul(T(-0.42, 0, 0.66), RY(-90)), g =>
    g.at(T(0, 0, -0.1), g =>
      g.spin(
        [
          [0.3, 0],
          [0.37, 0.06],
          [0.37, 0.16],
          [0.3, 0.22],
        ],
        { n: 9, ink: [0, 3] },
      ),
    ),
  );
  g.at(mm(T(-0.545, 0, 0.66), RZ(-90), UP), g => {
    g.dye(K.yellow).slab(circle(0.235, 16), 0.0, 0.06, { ang: 200 });
  });
  g.at(mm(T(-0.61, 0, 0.66), RZ(-90)), g =>
    g.at(UP, g => {
      for (const s of [-1, 1]) g.in(K.ink, g => g.sheet(circle(0.034, 9, s * 0.09, 0.05), -0.004), 0.75);
      g.in(K.cream, g => g.sheet(round(0.2, 0.13, 0.06, 0, -0.08, 3), -0.004));
      g.line(
        round(0.2, 0.13, 0.06, 0, -0.08, 3).map(p => [...p, -0.006]),
        0.5,
        { close: 1 },
      );
      g.in(K.ink, g => g.sheet(circle(0.03, 8, 0, -0.045), -0.008), 0.75);
    }),
  );
}
export function lions(phone) {
  const g = new Toy(),
    up = (h, a, b) => (t, q) => T(0, 0, h * seg(q, a, b)),
    D = FRONT(phone),
    [, fy] = FOUNT(phone);
  // marble floor, with the channel that takes the water to the fountain
  g.part();
  g.dye(K.white).slab(rect(7.6, 3.8 + D + 2.1, 0, (3.8 - D - 2.1) / 2), 0, 0.18, { side: K.orange });
  g.dye(K.cream).slab(rect(7, 3.5 + D + 1.8, 0, (3.5 - D - 1.8) / 2), 0.18, Z, { side: K.lilac });
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 5; c++)
      if ((r + c) % 2) {
        const y = 3.2 - ((r + 0.5) * (3.2 + D + 1.3)) / 8;
        g.in(K.lilac, g => g.sheet(rect(1.36, (3.2 + D + 1.3) / 8 - 0.01, (c - 2) * 1.38, y), Z + 0.003));
      }
  g.in(K.sky, g => g.sheet(rect(0.42, -fy + 0.3, 0, fy / 2), Z + 0.006), 0.75);
  for (const s of [-1, 1])
    g.line(
      [
        [s * 0.21, 0.15, Z + 0.008],
        [s * 0.21, fy, Z + 0.008],
      ],
      1,
    );
  for (let k = 0; k < 5; k++) {
    g.part(t => {
      const u = (t * 0.22 + k / 5) % 1;
      return mul(T(0, -0.7 + u * (fy + 1.9), Z + 0.009), S(1, Math.min(1, Math.min(u, 1 - u) * 8), 1));
    });
    g.dye(K.white, 0.75).sheet(round(0.09, 0.42, 0.04, ((k % 2) - 0.5) * 0.16, 0, 2));
  }
  // the small basin inside
  g.part();
  g.at(T(0, 0.3, Z), g =>
    g.dye(K.white).spin(
      [
        [0.6, 0],
        [0.66, 0.14],
        [0.52, 0.14],
        [0.5, 0.1, K.sky],
        [0, 0.1],
      ],
      { n: 26, ink: [0, 1, 2] },
    ),
  );
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      for (const [x, y] of [
        [2.86, 2.86],
        [2.36, 2.86],
        [2.86, 2.36],
        [1.05, 2.86],
        [2.86, 1.05],
      ]) {
        g.part();
        column(g, s * x, t * y);
      }
  // the fountain: a bowl on the backs of the lions
  g.part();
  g.at(T(0, fy, Z), g => {
    g.dye(K.grey).spin(
      [
        [1.95, 0],
        [1.95, 0.1],
      ],
      { n: 30 },
    );
    g.dye(K.white).spin(
      [
        [0.3, 0.1],
        [0.3, 0.6],
        [1.15, 0.92],
        [1.25, 1.1],
        [1.1, 1.1],
        [1.06, 1.03, K.sky],
        [0, 1.03],
      ],
      { n: 30, ink: [2, 3, 4] },
    );
    g.dye(K.white).spin(
      [
        [0.1, 1.03],
        [0.1, 1.42],
        [0.34, 1.52],
        [0.3, 1.55, K.sky],
        [0, 1.55],
      ],
      { n: 16 },
    );
  });
  for (let k = 0; k < 6; k++) {
    g.part();
    g.at(mm(T(0, fy, Z + 0.1), RZ(k * 60 + 30), T(-1.18, 0, 0)), lion);
  }
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU,
      far = k % 2 ? 0.85 : 0.55;
    g.part(t => {
      const u = (t * 0.8 + hash(k)) % 1;
      return mul(
        T(far * u * Math.cos(a), fy + far * u * Math.sin(a), Z + 1.53 + 1.9 * u * (1 - u) * (k % 2 ? 1.1 : 1.5) - 0.5 * u),
        S(u > 0.96 ? 0.001 : 1),
      );
    });
    g.dye(K.sky).orb(0.07, { n: 8, m: 6 });
  }
  // walls slide out, the ceiling goes up ring by ring and the roof leaves
  [0, 90, 180, 270].forEach(a => {
    g.part((t, q) => mul(RZ(a), T(0, -0.95 * seg(q, 0.1, 0.8), 0.22 * seg(q, 0.1, 0.8))));
    wall(g);
  });
  const ring = [
    [2.75, 2.05, K.sky, 0],
    [2.15, 1.5, K.yellow, 0.42],
    [1.6, 0.98, K.pink, 0.84],
    [1.08, 0.0, K.green, 1.26],
  ];
  ring.forEach(([R, r, c, z], k) => {
    g.part((t, q) =>
      mm(
        T(0, 0, 4.25 + z * 0.55 + (0.2 + 1.15 * k * 0.36) * seg(q, 0.15 + k * 0.06, 0.85)),
        RZ((k % 2 ? 1 : -1) * t * 9 * seg(q, 0.5, 1)),
      ),
    );
    const star = (R, f) =>
      range(16, i => {
        const a = (i * 22.5 + 11.25 * 0) * RAD,
          q = i % 2 ? R * f : R;
        return [q * Math.cos(a), q * Math.sin(a)];
      });
    g.dye(c).slab(star(R, 0.84), 0, 0.4, { holes: r ? [star(r, 0.84)] : [], hole: K.white, side: K.white, ang: 20, under: c });
    if (!r) g.in(K.yellow, g => g.sheet(star(0.5, 0.5), -0.01, [], 1));
  });
  const E = 4.05,
    z0 = TOP + 0.02,
    H = 2.35;
  g.part(up(1.9, 0, 0.9));
  g.dye(K.wood).slab(rect(2 * W + 0.1, 2 * W + 0.1), z0, z0 + 0.26, { side: K.wood });
  g.dye(0xb86f3a).slab(rect(2 * E - 0.3, 2 * E - 0.3), z0 + 0.26, z0 + 0.4);
  for (const a of [0, 90, 180, 270])
    g.at(RZ(a), g => {
      for (let k = 0; k < 12; k++) g.dye(K.yellow).brick(0.16, 0.4, 0.14, -3.5 + (k * 7) / 11, -E + 0.38, z0 + 0.12);
    });
  for (const a of [0, 90, 180, 270]) {
    g.part(up(1.9, 0, 0.9));
    g.at(RZ(a), g => {
      const b = z0 + 0.4,
        n = 13,
        P = (u, v) => [u * E * (1 - v), -E * (1 - v), b + 0.08 + v * H];
      g.dye(K.orange).tri(P(-1, 0), P(1, 0), [0, 0, b + 0.08 + H]);
      g.dye(K.coral).quad([-E, -E, b], [E, -E, b], P(1, 0), P(-1, 0));
      g.line(
        [
          [-E, -E, b],
          [E, -E, b],
        ],
        1,
      );
      g.line([P(-1, 0), P(1, 0)], 1);
      g.line([P(-1, 0), [0, 0, b + 0.08 + H]], 1, { w: 1.5 });
      for (let k = 1; k < n; k++) {
        const x = -E + (k * 2 * E) / n,
          v = 1 - Math.abs(x) / E;
        g.line(
          [
            [x, -E, b + 0.082],
            [x, -E * (1 - v), b + 0.082 + v * H],
          ],
          0.5,
        );
      }
      for (let j = 1; j < 5; j++) {
        const v = j * 0.19,
          X = E * (1 - v),
          m = Math.max(2, Math.round(n * (1 - v)));
        g.line(
          range(m * 4 + 1, i => {
            const u = i / (m * 4),
              s = Math.abs(Math.sin(u * m * Math.PI));
            return [-X + 2 * X * u, -E * (1 - v) - 0.03 * s - 0.004, b + 0.085 + v * H - 0.035 * s];
          }),
          0.5,
        );
      }
    });
  }
  g.part(up(1.9, 0, 0.9));
  g.at(T(0, 0, z0 + 0.42 + H), g => {
    g.dye(K.yellow).spin(
      [
        [0.2, 0],
        [0.14, 0.14],
        [0.05, 0.2],
      ],
      { n: 12 },
    );
    g.at(T(0, 0, 0.32), g => g.orb(0.14, { n: 12, m: 8 }));
    g.at(T(0, 0, 0.55), g => g.orb(0.08, { n: 10, m: 6 }));
  });
  return g.done({ yaw: phone ? -28 : 33, x: phone ? 0 : -0.6, y: phone ? -1 : -0.6, k: phone ? 0.86 : 0.92 });
}
