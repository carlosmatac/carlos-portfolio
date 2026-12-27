import { Toy, K, T, RX, RY, RZ, S, mm, mul, RAD, TAU, circle, rect, round, hash, UP } from "./toy.js";

/* The desk in his room in Granada, with two degrees on it: a pile of books for each one, a lamp and a clock whose hands never stop. */
export const DESK = phone => (phone ? { w: 8, d: 6.4, z: 1.15 } : { w: 14, d: 6.8, z: 1.25 });
export const PILES = phone =>
  phone
    ? [
        [-2.75, 1.55],
        [2.75, 1.55],
      ]
    : [
        [-4.9, 1.05],
        [-2.05, 1.75],
      ];
const BOOKS = [[[K.sky, K.red, K.yellow, K.green, K.purple]], [[K.pink, K.orange, K.cream, K.green]]].map(x => x[0]),
  BH = 0.44,
  C = phone => (phone ? [0, -1.05] : [1.7, -0.9]);
/** The top of each pile, and the places to study under the light. */
export const tops = phone => PILES(phone).map(([x, y], k) => [x, y, DESK(phone).z + BOOKS[k].length * BH]);
export const places = phone => {
  const [cx, cy] = C(phone),
    o = [],
    z = DESK(phone).z,
    cols = phone ? 7 : 10,
    rows = phone ? 4 : 5;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) o.push([cx + (c - (cols - 1) / 2) * 0.84, cy + 1.45 - r * 0.82, z]);
  return o;
};

export function desk(phone) {
  const g = new Toy(),
    { w, d, z } = DESK(phone),
    [cx, cy] = C(phone);
  g.part();
  g.dye(K.wood).chunk(round(w, d, 0.35, 0, 0, 4), z - 0.34, z, 0.09, { side: 0xb86f3a });
  g.in(0xf0ad6a, g => g.at(mul(T(cx, cy, 0), S(1.6, 1, 1)), g => g.sheet(circle(phone ? 2.1 : 2.45, 48), z + 0.004)), 0.75);
  for (const s of [-1, 1]) {
    g.part();
    g.dye(0xb86f3a).brick(s < 0 ? 0.5 : 2.6, d - 0.8, z - 0.34, s * (w / 2 - (s < 0 ? 0.6 : 1.6)), 0, 0, 0.06);
    if (s > 0)
      for (const k of [0, 1]) {
        g.dye(K.wood).plate(round(2.2, 0.36, 0.06, w / 2 - 1.6, 0.24 + k * 0.42, 2), -d / 2 + 0.34, 0.08, { ang: 60 });
        g.dye(K.yellow).at(T(w / 2 - 1.6, -d / 2 + 0.3, 0.24 + k * 0.42), g => g.orb(0.06, { n: 8, m: 5 }));
      }
  }
  // two piles of books
  PILES(phone).forEach(([x, y], k) =>
    BOOKS[k].forEach((c, j) => {
      g.part();
      g.at(mm(T(x, y, z + j * BH), RZ((hash(j * 5 + k * 3) - 0.5) * 26 + (k ? -6 : 6))), g => {
        const W = 2.2 - 0.1 * (j % 2),
          D = 1.6;
        g.dye(K.white).brick(W - 0.14, D - 0.14, BH - 0.16, 0.04, 0, 0.08);
        g.dye(c);
        for (const h of [0, BH - 0.08]) g.slab(round(W, D, 0.06, 0, 0, 2), h, h + 0.08, { ang: 60 });
        g.brick(0.1, D, BH, -W / 2 + 0.03, 0, 0);
        g.plate(rect(W - 0.1, 0.001, 0, 0.2), -D / 2 + 0.05, 0.001);
        for (const q of [0.16, 0.22, 0.28])
          g.line(
            [
              [-W / 2 + 0.2, -D / 2 + 0.068, q],
              [W / 2 - 0.1, -D / 2 + 0.068, q],
            ],
            0.5,
            { c: 0xb9ad9c },
          );
        g.line(
          [
            [W / 2 - 0.025, -D / 2 + 0.1, 0.22],
            [W / 2 - 0.025, D / 2 - 0.1, 0.22],
          ],
          0.5,
          { c: 0xb9ad9c },
        );
      });
    }),
  );
  // the lamp
  const B = phone ? [2.9, -0.9, z] : [5.4, 0.9, z],
    J = phone ? [3.35, 0.3, z + 2.9] : [6.1, 1.3, z + 2.9],
    H = [cx + 0.3, cy + 0.5, z + (phone ? 4.6 : 4.5)];
  g.part();
  g.at(T(...B), g =>
    g.dye(K.red).spin(
      [
        [0.8, 0],
        [0.8, 0.16],
        [0.3, 0.34],
        [0.16, 0.5],
      ],
      { n: 26 },
    ),
  );
  g.dye(K.cream).rod([B[0], B[1], z + 0.4], J, 0.1);
  g.part();
  g.dye(K.cream).rod(J, [H[0], H[1], H[2] + 0.72], 0.1);
  g.dye(K.yellow).at(T(...J), g =>
    g.at(RX(90), g =>
      g.at(T(0, 0, -0.17), g =>
        g.spin(
          [
            [0.24, 0],
            [0.24, 0.34],
          ],
          { n: 16 },
        ),
      ),
    ),
  );
  g.part();
  g.at(T(...H), g => {
    g.dye(K.red).spin(
      [
        [1.05, -0.1],
        [0.95, 0.08],
        [0.55, 0.62],
        [0.3, 0.8],
        [0.22, 1.02],
      ],
      { n: 30, ink: [0], cap0: 0 },
    );
    g.dye(K.white, 0.75).sheet(circle(0.98, 30), -0.09, [], 1);
    g.dye(0xffe28a, 0.75).at(T(0, 0, -0.12), g => g.orb(0.34, { n: 16, m: 8 }));
  });
  g.part();
  g.dye(0xffc05a, 0.07);
  {
    const n = 40,
      rr = phone ? 2.1 : 2.45,
      a = i => (i / n) * TAU;
    for (let i = 0; i < n; i++)
      g.quad(
        [H[0] + 0.95 * Math.cos(a(i)), H[1] + 0.95 * Math.sin(a(i)), H[2] - 0.1],
        [H[0] + 0.95 * Math.cos(a(i + 1)), H[1] + 0.95 * Math.sin(a(i + 1)), H[2] - 0.1],
        [cx + rr * 1.6 * Math.cos(a(i + 1)), cy + rr * Math.sin(a(i + 1)), z + 0.02],
        [cx + rr * 1.6 * Math.cos(a(i)), cy + rr * Math.sin(a(i)), z + 0.02],
      );
  }
  // the clock
  const Q = phone ? [-2.95, -0.85] : [-5.6, -1.75];
  g.part();
  g.at(mm(T(Q[0], Q[1], z), RZ(phone ? 14 : 16)), g => {
    for (const s of [-1, 1]) {
      g.dye(K.dark).rod([s * 0.4, 0, 0], [s * 0.28, 0, 0.35], 0.07);
      g.dye(K.yellow).at(mm(T(s * 0.5, 0, 1.52), RY(s * 34)), g => g.orb(0.3, { lo: 0, n: 16, m: 6, ink: [0] }));
    }
    g.dye(K.dark).rod([-0.16, 0, 1.6], [0.16, 0, 1.6], 0.06);
    g.dye(K.green);
    g.at(mul(T(0, 0.22, 0.84), RX(90)), g =>
      g.spin(
        [
          [0.74, 0],
          [0.74, 0.44],
          [0.64, 0.5],
          [0.6, 0.46, K.white],
        ],
        { n: 30 },
      ),
    );
    g.at(mul(T(0, -0.243, 0.84), UP), g => {
      for (let k = 0; k < 12; k++) {
        const a = k * 30 * RAD;
        g.line(
          [
            [0.5 * Math.cos(a), 0.5 * Math.sin(a), -0.004],
            [0.42 * Math.cos(a), 0.42 * Math.sin(a), -0.004],
          ],
          1,
          { w: 1.4 },
        );
      }
    });
  });
  for (const [v, l, c, k] of [
    [420, 0.4, K.ink, 0],
    [35, 0.27, K.red, 1],
  ]) {
    g.part(t => mm(T(Q[0], Q[1], z), RZ(phone ? 14 : 16), T(0, -0.26 - k * 0.01, 0.84), RY(t * v)));
    g.dye(c, 0.75).at(UP, g => g.sheet(round(0.06, l + 0.08, 0.03, 0, l / 2, 2)));
  }
  // a mug with steam, and pencils
  const U = phone ? [-0.2, 2.3] : [2.3, 2.3];
  g.part();
  g.at(T(U[0], U[1], z), g => {
    g.dye(K.yellow).spin(
      [
        [0.42, 0],
        [0.46, 0.1],
        [0.46, 0.95],
        [0.4, 0.95, K.white],
        [0.4, 0.82],
        [0.0, 0.82, K.brown],
      ],
      { n: 24 },
    );
    const M = mul(T(0.5, 0, 0.5), RX(90));
    g.dye(K.yellow).at(M, g => g.slab(circle(0.27, 16), -0.07, 0.07, { holes: [circle(0.15, 12)], ang: 200 }));
  });
  for (let k = 0; k < 2; k++) {
    g.part(t => {
      const u = (t * 0.3 + k * 0.5) % 1;
      return mm(
        T(U[0] + (k - 0.5) * 0.3 + 0.08 * Math.sin(u * 7 + k), U[1], z + 1.1 + u * 0.8),
        S(Math.sin(Math.PI * u) + 0.001),
      );
    });
    g.dye(K.white).orb(0.14, { n: 12, m: 8 });
  }
  const V = phone ? [1.05, 2.4] : [3.9, 2.4];
  g.part();
  g.at(T(V[0], V[1], z), g => {
    g.dye(K.sky).spin(
      [
        [0.4, 0],
        [0.44, 0.9],
        [0.36, 0.9, K.dark],
        [0.36, 0.75],
      ],
      { n: 20 },
    );
    [
      [-0.12, 0.05, K.red, -9],
      [0.14, 0, K.yellow, 8],
      [0, -0.14, K.green, -2],
    ].forEach(([x, y, c, a]) =>
      g.at(mm(T(x, y, 0.5), RY(a)), g => {
        g.dye(c).spin(
          [
            [0.085, 0],
            [0.085, 1.02],
            [0.03, 1.22, K.skin],
            [0.005, 1.27, K.ink],
          ],
          { n: 8 },
        );
      }),
    );
  });
  return g.done({ yaw: phone ? 12 : 12, x: 0, y: 0 });
}
