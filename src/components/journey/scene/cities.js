import { K, T, RZ, mul, RAD, TAU, range, circle, round, arch, UP } from "./toy.js";

/* One building for each city, as thick and simple as the figures. They stand at the origin, about four figures tall; g is a Toy. */
const window_ = (g, x, y, z, w, h, c = K.dark) =>
  g.at(mul(T(x, y, z), UP), g =>
    g.in(c, g => {
      const p = arch(w, h, 0, 0, 7);
      g.sheet(p, -0.012);
      g.line(
        p.map(v => [...v, -0.014]),
        0.5,
        { close: 1 },
      );
    }),
  );
const four = f => {
  for (const a of [0, 90, 180, 270]) f(RZ(a));
};

/** Munich: the two brick towers with their green domes. */
export function frauen(g) {
  g.dye(K.brick).brick(1.5, 2.6, 1.55, 0, 1.55, 0);
  g.at(T(0, 1.55, 1.55), g => {
    const p = [
      [-0.85, 0],
      [0.85, 0],
      [0, 1.15],
    ];
    g.at(T(0, 1.35, 0), g => g.at([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0], g => g.dye(K.red).slab(p, 0, 2.7, { top: K.brick })));
  });
  window_(g, 0, 0.25, 0, 0.55, 0.95, K.ink);
  for (const s of [-1, 1])
    g.at(T(s * 0.92, 0, 0), g => {
      g.dye(K.brick).brick(0.86, 0.86, 2.9);
      g.dye(K.cream).brick(0.96, 0.96, 0.1, 0, 0, 1.2);
      g.brick(0.96, 0.96, 0.1, 0, 0, 2.2);
      g.brick(1, 1, 0.12, 0, 0, 2.9);
      four(M =>
        g.at(M, g => {
          window_(g, 0, -0.43, 0.3, 0.24, 0.7);
          window_(g, 0, -0.43, 1.42, 0.24, 0.62);
          g.at(mul(T(0, -0.44, 2.6), UP), g => {
            g.in(K.cream, g => g.sheet(circle(0.2, 14), -0.01));
            g.line(
              circle(0.2, 14).map(p => [...p, -0.014]),
              0.5,
              { close: 1 },
            );
            g.line(
              [
                [0, 0.13, -0.02],
                [0, 0, -0.02],
                [0.09, -0.03, -0.02],
              ],
              0.5,
            );
          });
        }),
      );
      g.dye(K.green).spin(
        [
          [0.36, 3.02],
          [0.36, 3.2],
          [0.46, 3.32],
          [0.47, 3.5],
          [0.4, 3.7],
          [0.24, 3.86],
          [0.1, 3.96],
          [0.05, 4.1],
        ],
        { n: 18, ink: [1] },
      );
      g.dye(K.yellow).at(T(0, 0, 4.16), g => g.orb(0.09, { n: 10, m: 6 }));
    });
}
/** Brno: the cathedral on its hill, with two needles. */
export function petrov(g) {
  g.dye(K.cream).brick(1.7, 2.4, 1.7, 0, 1.3, 0);
  g.at(T(0, 2.5, 1.7), g =>
    g.at([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0], g =>
      g.dye(K.denim).slab(
        [
          [-0.95, 0],
          [0.95, 0],
          [0, 1.2],
        ],
        0,
        2.4,
        { top: K.cream },
      ),
    ),
  );
  window_(g, 0, 0.1, 0.0, 0.5, 0.85, K.wood);
  g.at(mul(T(0, 0.09, 1.5), UP), g => {
    g.in(K.yellow, g => g.sheet(circle(0.25, 16), -0.01));
    g.line(
      circle(0.25, 16).map(p => [...p, -0.012]),
      1,
      { close: 1 },
    );
    for (let k = 0; k < 4; k++) {
      const a = k * 45 * RAD;
      g.line(
        [
          [-0.25 * Math.cos(a), -0.25 * Math.sin(a), -0.014],
          [0.25 * Math.cos(a), 0.25 * Math.sin(a), -0.014],
        ],
        0.5,
      );
    }
  });
  for (const s of [-1, 1])
    g.at(T(s * 0.95, 0, 0), g => {
      g.dye(K.cream).brick(0.7, 0.7, 2.3);
      g.dye(K.orange).brick(0.8, 0.8, 0.1, 0, 0, 2.3);
      g.dye(K.cream).brick(0.6, 0.6, 0.5, 0, 0, 2.4);
      four(M =>
        g.at(M, g => {
          window_(g, 0, -0.35, 0.9, 0.2, 0.75);
          window_(g, 0, -0.3, 2.47, 0.2, 0.32);
        }),
      );
      g.at(T(0, 0, 2.9), g => {
        const p = round(0.7, 0.7, 0.12, 0, 0, 1);
        g.dye(K.denim).slab(p, 0, 1.75, { q: p.map(([x, y]) => [x * 0.04, y * 0.04]), ang: 30 });
        four(M =>
          g.at(mul(M, T(0, -0.3, 0.05)), g =>
            g.dye(K.denim).slab(
              [
                [-0.13, 0.1],
                [-0.13, -0.06],
                [0.13, -0.06],
                [0.13, 0.1],
              ],
              0,
              0.42,
              {
                q: [
                  [-0.01, 0.1],
                  [-0.01, 0.06],
                  [0.01, 0.06],
                  [0.01, 0.1],
                ],
              },
            ),
          ),
        );
        g.dye(K.yellow).at(T(0, 0, 1.8), g => g.orb(0.07, { n: 8, m: 5 }));
      });
    });
}
/** St. Louis: the arch by the river. */
export function gateway(g, h = 4) {
  const n = 30,
    P = range(n + 1, i => {
      const u = -1 + (2 * i) / n,
        a = 1.7;
      return [u * h * 0.5, h * (1 - (Math.cosh(a * u) - 1) / (Math.cosh(a) - 1))];
    }),
    sec = range(n + 1, i => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(n, i + 1)],
        x = b[0] - a[0],
        z = b[1] - a[1],
        l = Math.hypot(x, z),
        w = h * (0.03 + 0.055 * Math.abs(-1 + (2 * i) / n) ** 1.4),
        nx = -z / l,
        nz = x / l;
      return [
        [P[i][0] + nx * w * 0.8, 0 - w * 0.9, P[i][1] + nz * w * 0.8],
        [P[i][0] + nx * w * 0.8, w * 0.9, P[i][1] + nz * w * 0.8],
        [P[i][0] - nx * w, 0, P[i][1] - nz * w],
      ];
    });
  const c = [K.grey, K.white, 0xa9afc0];
  for (let k = 0; k < 3; k++) {
    const m = (k + 1) % 3;
    g.dye(c[k]);
    for (let i = 0; i < n; i++) g.quad(sec[i][k], sec[i][m], sec[i + 1][m], sec[i + 1][k]);
    g.line(
      sec.map(s => s[k]),
      1,
    );
  }
  for (let i = 3; i < n; i += 3) g.line([sec[i][0], sec[i][2], sec[i][1]], 0.5);
}
/** Granada: a tower of the Alhambra, for the globe. */
export function alhambra(g) {
  g.dye(K.orange).brick(2.4, 1.1, 1.3, 0, 0.1, 0);
  g.dye(K.coral).brick(1, 1, 2.5, -0.5, -0.1, 0);
  for (const [x, y, z, w, n] of [
    [0, -0.45, 1.3, 2.4, 6],
    [-0.5, -0.6, 2.5, 1, 3],
  ])
    for (let k = 0; k < n; k++)
      g.dye(z > 2 ? K.coral : K.orange).brick((w / n) * 0.55, 0.2, 0.22, x - w / 2 + ((k + 0.5) * w) / n, y + 0.1, z);
  for (const x of [-0.72, -0.28]) window_(g, x, -0.6, 1.5, 0.24, 0.5);
  window_(g, 0.6, -0.45, 0, 0.5, 0.85);
  window_(g, -0.5, -0.6, 0.2, 0.3, 0.55);
}
/** Madrid: the corner of the Metrópolis building, with its black and gold dome. */
export function metropolis(g) {
  const r = round(1.7, 1.7, 0.7, 0, 0, 5);
  g.dye(K.cream).slab(r, 0, 2, { ang: 60 });
  for (const z of [0.62, 1.3, 1.95]) g.dye(K.white).slab(round(1.84, 1.84, 0.76, 0, 0, 5), z, z + 0.09, { ang: 60 });
  four(M =>
    g.at(M, g => {
      for (const x of [-0.3, 0, 0.3]) for (const z of [0.08, 0.76, 1.42]) window_(g, x, -0.85, z, 0.17, 0.44);
    }),
  );
  g.at(T(0, 0, 2.04), g => {
    g.dye(K.cream).spin(
      [
        [0.62, 0],
        [0.62, 0.45],
      ],
      { n: 20 },
    );
    g.dye(K.dark).spin(
      [
        [0.7, 0.45],
        [0.68, 0.7],
        [0.55, 1],
        [0.3, 1.22],
        [0.16, 1.28],
      ],
      { n: 20, ink: [0] },
    );
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) / 8) * TAU;
      g.line(
        [
          [0.7, 0.46],
          [0.69, 0.7],
          [0.56, 1],
          [0.31, 1.23],
        ].map(([q, z]) => [q * 1.01 * Math.cos(a), q * 1.01 * Math.sin(a), z]),
        1,
        { c: K.yellow, w: 1.5 },
      );
    }
    g.dye(K.yellow).spin(
      [
        [0.17, 1.28],
        [0.17, 1.45],
        [0.05, 1.55],
        [0.05, 1.72],
      ],
      { n: 12 },
    );
    g.at(T(0, 0, 1.86), g => g.orb(0.15, { n: 10, m: 6 }));
  });
}
