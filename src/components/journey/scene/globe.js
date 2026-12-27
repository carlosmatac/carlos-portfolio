import { Toy, K, T, RY, RZ, S, mm, mul, ap, RAD, range, circle, rect, soft, GONE, UP } from "./toy.js";
import { COAST } from "./coast.js";
import { gateway, alhambra, frauen, petrov, metropolis } from "./cities.js";

/* The planet, with his five cities standing on it. The road from Granada to St. Louis goes over the top, and a year of days walks on it. */
export const R = 3.5;
const TILT = 34 * RAD,
  CZ = R + 1.15;
const pt = (la, lo) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  unit = v => {
    const l = Math.hypot(...v);
    return v.map(x => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const STL = pt(38.6, -90.2),
  GRX = pt(37.2, -3.6),
  mid = unit(STL.map((v, i) => v + GRX[i])),
  along = unit(GRX.map((v, i) => v - STL[i])),
  side = cross(along, mid),
  X = [1, 0, 0],
  U = [0, -Math.sin(TILT), Math.cos(TILT)],
  Y = cross(X, U);
/** The way the Earth is held: the middle of the trip on top, America on the left. */
export const POSE = [0, 1, 2].flatMap(i => [...[0, 1, 2].map(j => X[i] * along[j] + U[i] * mid[j] + Y[i] * side[j]), 0]);
const arc = Math.acos(dot(STL, GRX));
/** A place on the trip, from Granada (0) to St. Louis (1), in the units of the object. */
export const trip = (u, h = 0) => {
  const a = (0.5 - u) * arc,
    p = [0, 1, 2].map(i => mid[i] * Math.cos(a) + along[i] * Math.sin(a)),
    q = ap(POSE, ...p);
  return [q[0] * (R + h), q[1] * (R + h), q[2] * (R + h) + CZ];
};
/** Any place on the ground. */
export const ground = (la, lo) => {
  const q = ap(POSE, ...pt(la, lo));
  return [q[0] * R, q[1] * R, q[2] * R + CZ];
};
/** Something that stands on the ground at a place, looking at the viewer. */
const stand = (la, lo, s, turn = 0) => {
  const n = ap(POSE, ...pt(la, lo)),
    e = unit(cross([0, 1, 0], n)),
    f = cross(n, e);
  return mm(
    [e[0], f[0], n[0], n[0] * R * 0.995, e[1], f[1], n[1], n[1] * R * 0.995, e[2], f[2], n[2], n[2] * R * 0.995],
    RZ(turn),
    S(s),
  );
};

export function globe() {
  const g = new Toy(),
    C = T(0, 0, CZ);
  g.part(() => mul(C, POSE));
  g.dye(K.sky, 0.5).at(S(R), g => g.orb(1, { n: 72, m: 40 }));
  g.part(() => C);
  g.dye(K.white, 0.75);
  {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = u => {
          const [x, y, z] = trip(u, 0.02);
          return [x, y, z - CZ];
        },
        w = 0.055,
        p = a((i + 0.18) / n),
        q = a((i + 0.82) / n),
        d = [0, 1, 2].map(k => q[k] - p[k]),
        s = unit(cross(d, p)),
        o = (v, k) => v.map((x, j) => x + s[j] * w * k);
      g.quad(o(p, -1), o(q, -1), o(q, 1), o(p, 1));
    }
  }
  // the cities
  for (const [f, la, lo, s, r] of [
    [gateway, 40, -101, 0.42, 0],
    [alhambra, 31, 1, 0.36, -10],
    [metropolis, 50, -1, 0.28, -6],
    [frauen, 47, 24, 0.28, -12],
    [petrov, 38, 45, 0.3, -16],
  ]) {
    g.part(() => C);
    g.at(stand(la, lo, s, r), g => f(g));
  }
  // a door in Missouri, open and with the light on
  g.part(() => C);
  g.at(stand(33, -84, 1, 4), g => {
    g.dye(K.red).plate(
      soft(
        [
          [-0.42, 0, 0],
          [0.42, 0, 0],
          [0.42, 1.24, 0.1],
          [-0.42, 1.24, 0.1],
        ],
        0.1,
        3,
      ),
      -0.06,
      0.14,
      {
        holes: [
          [
            [-0.3, 0.03],
            [0.3, 0.03],
            [0.3, 1.1],
            [-0.3, 1.1],
          ],
        ],
        hole: K.wine,
      },
    );
    g.at(mul(T(0, 0.06, 0), UP), g => g.in(0xffe28a, g => g.sheet(rect(0.6, 1.08, 0, 0.56)), 0.75));
    g.at(mm(T(-0.3, -0.05, 0), RZ(-68)), g => {
      g.dye(K.white).plate(rect(0.58, 1.06, 0.29, 0.56), -0.05, 0.06);
      g.at(mul(T(0, -0.054, 0), UP), g => {
        for (const z of [0.32, 0.8])
          g.line(
            rect(0.36, 0.34, 0.29, z).map(p => [...p, 0]),
            0.5,
            { close: 1 },
          );
        g.in(K.yellow, g => g.sheet(circle(0.035, 8, 0.5, 0.55), -0.004));
      });
    });
    g.dye(K.wood).brick(0.9, 0.4, 0.06, 0, -0.28, -0.02);
  });
  // the stand
  g.part();
  g.dye(K.wood).spin(
    [
      [1.75, 0],
      [1.75, 0.2],
      [0.9, 0.42],
      [0.32, 0.55],
      [0.22, 0.8],
    ],
    { n: 34 },
  );
  g.part(() => C);
  const r0 = R + 0.22,
    r1 = R + 0.5,
    a = range(41, i => (-190 + i * 5) * RAD);
  g.dye(K.yellow).plate(
    [
      ...a.map(v => [r1 * Math.cos(v), r1 * Math.sin(v)]),
      ...a
        .slice()
        .reverse()
        .map(v => [r0 * Math.cos(v), r0 * Math.sin(v)]),
    ],
    -0.17,
    0.34,
    { ang: 60, side: K.orange },
  );
  for (const v of [a[0], a[40]]) {
    g.dye(K.orange).at(T((R + 0.36) * Math.cos(v), 0, (R + 0.36) * Math.sin(v)), g => g.orb(0.27, { n: 16, m: 10 }));
  }
  // clouds, and the plane
  for (let k = 0; k < 4; k++) {
    const z = [-0.9, 0.5, -1.9, 1.3][k],
      q = Math.sqrt((R + 0.45) ** 2 - z * z);
    g.part(t => {
      const v = k * 1.7 + 2.2 + t * 0.09;
      return mul(C, T(q * Math.cos(v), q * Math.sin(v), z));
    });
    g.dye(K.white);
    for (const [x, y, s] of [
      [0, 0.05, 0.27],
      [-0.3, -0.03, 0.19],
      [0.3, -0.02, 0.2],
    ])
      g.at(mul(T(x, 0, y), S(1, 0.8, 0.8)), g => g.orb(s, { n: 14, m: 9 }));
  }
  g.part(t => {
    const u = (t * 0.11) % 1,
      p = trip(-0.02 + u * 1.04, 1.55 + 0.5 * Math.sin(Math.PI * u)),
      e = Math.min(1, Math.min(u, 1 - u) * 9),
      l = (0.5 - u) * arc * 57.3;
    return e < 0.02 ? GONE : mm(T(...p), RY(l), S(0.78 * e));
  }).cur.quick = 1; // it flies under the words, so it leaves at once
  g.at(RZ(0), g => {
    g.dye(K.white).at(RY(-90), g =>
      g.at(T(0, 0, -0.95), g =>
        g.spin(
          [
            [0.03, 0],
            [0.13, 0.3],
            [0.2, 0.7],
            [0.2, 1.45],
            [0.13, 1.72],
            [0.02, 1.84],
          ],
          { n: 14, ink: [], hard: -1 },
        ),
      ),
    );
    g.dye(K.red);
    for (const s of [-1, 1])
      g.slab(
        [
          [0.2, 0],
          [-0.28, 0],
          [0.26, s * 1.05],
          [0.48, s * 1.05],
        ],
        -0.05,
        0.0,
      );
    g.at(T(0, 0.025, 0), g =>
      g.at([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0], g =>
        g.slab(
          [
            [0.95, 0.1],
            [0.55, 0.1],
            [0.82, 0.56],
            [1.02, 0.56],
          ],
          0,
          0.05,
        ),
      ),
    );
    for (const s of [-1, 1])
      g.slab(
        [
          [0.95, 0],
          [0.68, 0],
          [0.9, s * 0.4],
          [1.03, s * 0.4],
        ],
        0.06,
        0.1,
      );
    for (let k = 0; k < 5; k++) g.in(K.dark, g => g.at(mul(T(-0.45 + k * 0.22, -0.2, 0.05), UP), g => g.sheet(circle(0.045, 8))));
  });
  return g.done({ yaw: 0, land: COAST });
}
