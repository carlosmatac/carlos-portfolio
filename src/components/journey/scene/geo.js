import earcut from "earcut";

/* Everything on screen is made of two things: strokes (what you see) and faces (what hides the strokes behind them).
   Objects are modelled with z up and their front looking at -y. */
export const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
export const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export const mul = (a, b) => {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) {
    const p = i * 4;
    for (let j = 0; j < 4; j++) r[p + j] = a[p] * b[j] + a[p + 1] * b[4 + j] + a[p + 2] * b[8 + j] + (j === 3 ? a[p + 3] : 0);
  }
  return r;
};
export const mm = (...m) => m.reduce(mul);
export const T = (x = 0, y = 0, z = 0) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
export const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
export const RX = a => {
  const c = Math.cos(a * RAD),
    s = Math.sin(a * RAD);
  return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
};
export const RY = a => {
  const c = Math.cos(a * RAD),
    s = Math.sin(a * RAD);
  return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
};
export const RZ = a => {
  const c = Math.cos(a * RAD),
    s = Math.sin(a * RAD);
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
};
export const ap = (m, x, y, z) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];
/** A drawing on the xz plane (a façade), extruded towards +y. */
export const FACADE = [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
/** A drawing on the yz plane (a section), extruded towards +x. */
export const SECTION = [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0];
export function inv(m) {
  const [a, b, c, x, d, e, f, y, g, h, i, z] = m,
    A = e * i - f * h,
    B = f * g - d * i,
    C = d * h - e * g,
    q = 1 / (a * A + b * B + c * C || 1e-9);
  const r = [
    A * q,
    (c * h - b * i) * q,
    (b * f - c * e) * q,
    0,
    B * q,
    (a * i - c * g) * q,
    (c * d - a * f) * q,
    0,
    C * q,
    (b * g - a * h) * q,
    (a * e - b * d) * q,
    0,
  ];
  r[3] = -(r[0] * x + r[1] * y + r[2] * z);
  r[7] = -(r[4] * x + r[5] * y + r[6] * z);
  r[11] = -(r[8] * x + r[9] * y + r[10] * z);
  return r;
}

export const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
export const circle = (r, n = 48, x = 0, y = 0, a = 0) =>
  range(n, i => [x + r * Math.cos(a + (i / n) * TAU), y + r * Math.sin(a + (i / n) * TAU)]);
export const rect = (w, h, x = 0, y = 0) => [
  [x - w / 2, y - h / 2],
  [x + w / 2, y - h / 2],
  [x + w / 2, y + h / 2],
  [x - w / 2, y + h / 2],
];
export const round = (w, h, r, x = 0, y = 0, n = 5) =>
  [
    [1, 1, 0],
    [-1, 1, 90],
    [-1, -1, 180],
    [1, -1, 270],
  ].flatMap(([sx, sy, a]) =>
    range(n + 1, i => {
      const t = (a + (i / n) * 90) * RAD;
      return [x + sx * (w / 2 - r) + r * Math.cos(t), y + sy * (h / 2 - r) + r * Math.sin(t)];
    }),
  );
/** Openings, standing on y = 0. */
export const arch = (w, h, x = 0, y = 0, n = 14) => [
  [x - w / 2, y],
  [x + w / 2, y],
  ...range(n + 1, i => {
    const t = (i / n) * Math.PI;
    return [x + (w / 2) * Math.cos(t), y + h - w / 2 + (w / 2) * Math.sin(t)];
  }),
];
export const gothic = (w, h, x = 0, y = 0, n = 7) => {
  const s = y + h - w * 0.92,
    R = w * 1.05,
    c = R - w / 2,
    top = Math.acos(c / R);
  return [
    [x - w / 2, y],
    [x + w / 2, y],
    ...range(n + 1, i => {
      const t = (i / n) * top;
      return [x - c + R * Math.cos(t), s + R * Math.sin(t)];
    }),
    ...range(n, i => {
      const t = (1 - (i + 1) / n) * top;
      return [x + c - R * Math.cos(t), s + R * Math.sin(t)];
    }),
  ];
};
const area = p => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x, y] = p[i],
      [u, v] = p[(i + 1) % p.length];
    a += x * v - u * y;
  }
  return a / 2;
};
const ccw = p => (area(p) < 0 ? p.slice().reverse() : p);
/** Rounds the corners of a polygon. */
export function soft(p, r, n = 4) {
  const o = [];
  p = ccw(p);
  for (let i = 0; i < p.length; i++) {
    const a = p[(i + p.length - 1) % p.length],
      b = p[i],
      c = p[(i + 1) % p.length],
      u = [a[0] - b[0], a[1] - b[1]],
      v = [c[0] - b[0], c[1] - b[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v),
      k = Math.min(b[2] ?? r, lu * 0.48, lv * 0.48);
    if (!k) {
      o.push([b[0], b[1]]);
      continue;
    }
    const P = [b[0] + (u[0] / lu) * k, b[1] + (u[1] / lu) * k],
      Q = [b[0] + (v[0] / lv) * k, b[1] + (v[1] / lv) * k];
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      o.push([
        (1 - t) ** 2 * P[0] + 2 * t * (1 - t) * b[0] + t * t * Q[0],
        (1 - t) ** 2 * P[1] + 2 * t * (1 - t) * b[1] + t * t * Q[1],
      ]);
    }
  }
  return o;
}
/** The same outline, d further in. */
export const inset = (p, d) => {
  p = ccw(p);
  return p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length],
      c = p[(i + 1) % p.length],
      n = (u, v) => {
        const x = v[1] - u[1],
          y = u[0] - v[0],
          l = Math.hypot(x, y) || 1;
        return [-x / l, -y / l];
      },
      m = n(a, b),
      q = n(b, c),
      k = Math.max(0.35, 1 + m[0] * q[0] + m[1] * q[1]);
    return [b[0] + ((m[0] + q[0]) / k) * d, b[1] + ((m[1] + q[1]) / k) * d];
  });
};
/** A gear outline. nt teeth, r0 root and r1 tip. */
export const gear = (nt, r0, r1) =>
  range(nt).flatMap(i =>
    [
      [-0.5, r0],
      [-0.3, r0],
      [-0.14, r1],
      [0.14, r1],
      [0.3, r0],
    ].map(([f, r]) => {
      const a = ((i + f) / nt) * TAU;
      return [r * Math.cos(a), r * Math.sin(a)];
    }),
  );
export const noise = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* Letters drawn with a single stroke, for signs. One unit tall. */
const o = [
  [0.15, 0],
  [0.45, 0],
  [0.6, 0.15],
  [0.6, 0.85],
  [0.45, 1],
  [0.15, 1],
  [0, 0.85],
  [0, 0.15],
  [0.15, 0],
];
const GLYPH = {
  0: [o],
  1: [
    [
      [0.12, 0.82],
      [0.32, 1],
      [0.32, 0],
    ],
  ],
  2: [
    [
      [0, 0.84],
      [0.15, 1],
      [0.45, 1],
      [0.6, 0.85],
      [0.6, 0.62],
      [0, 0],
      [0.6, 0],
    ],
  ],
  3: [
    [
      [0, 1],
      [0.6, 1],
      [0.28, 0.6],
      [0.45, 0.6],
      [0.6, 0.45],
      [0.6, 0.15],
      [0.45, 0],
      [0.15, 0],
      [0, 0.15],
    ],
  ],
  4: [
    [
      [0.45, 0],
      [0.45, 1],
      [0, 0.3],
      [0.6, 0.3],
    ],
  ],
  5: [
    [
      [0.55, 1],
      [0.05, 1],
      [0, 0.55],
      [0.4, 0.6],
      [0.6, 0.45],
      [0.6, 0.15],
      [0.45, 0],
      [0.15, 0],
      [0, 0.12],
    ],
  ],
  6: [
    [
      [0.5, 1],
      [0.1, 0.55],
      [0, 0.3],
      [0.12, 0.04],
      [0.3, 0],
      [0.48, 0.04],
      [0.6, 0.28],
      [0.48, 0.52],
      [0.3, 0.56],
      [0.06, 0.44],
    ],
  ],
  7: [
    [
      [0, 1],
      [0.6, 1],
      [0.2, 0],
    ],
  ],
  8: [
    [
      [0.3, 0.54],
      [0.08, 0.68],
      [0.1, 0.92],
      [0.3, 1],
      [0.5, 0.92],
      [0.52, 0.68],
      [0.3, 0.54],
      [0.02, 0.36],
      [0.05, 0.1],
      [0.3, 0],
      [0.55, 0.1],
      [0.58, 0.36],
      [0.3, 0.54],
    ],
  ],
  9: [
    [
      [0.1, 0],
      [0.5, 0.45],
      [0.6, 0.7],
      [0.48, 0.96],
      [0.3, 1],
      [0.12, 0.96],
      [0, 0.72],
      [0.12, 0.48],
      [0.3, 0.44],
      [0.54, 0.56],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.3, 1],
      [0.6, 0],
    ],
    [
      [0.1, 0.34],
      [0.5, 0.34],
    ],
  ],
  B: [
    [
      [0, 0],
      [0, 1],
      [0.42, 1],
      [0.55, 0.88],
      [0.55, 0.64],
      [0.42, 0.52],
      [0, 0.52],
    ],
    [
      [0.42, 0.52],
      [0.6, 0.38],
      [0.6, 0.14],
      [0.45, 0],
      [0, 0],
    ],
  ],
  C: [
    [
      [0.6, 0.82],
      [0.45, 1],
      [0.15, 1],
      [0, 0.85],
      [0, 0.15],
      [0.15, 0],
      [0.45, 0],
      [0.6, 0.18],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.4, 1],
      [0.6, 0.8],
      [0.6, 0.2],
      [0.4, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [0.55, 1],
      [0, 1],
      [0, 0],
      [0.55, 0],
    ],
    [
      [0, 0.52],
      [0.45, 0.52],
    ],
  ],
  G: [
    [
      [0.6, 0.82],
      [0.45, 1],
      [0.15, 1],
      [0, 0.85],
      [0, 0.15],
      [0.15, 0],
      [0.45, 0],
      [0.6, 0.15],
      [0.6, 0.48],
      [0.34, 0.48],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0.6, 0],
      [0.6, 1],
    ],
    [
      [0, 0.52],
      [0.6, 0.52],
    ],
  ],
  I: [
    [
      [0.1, 0],
      [0.1, 1],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.55, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.35, 0.4],
      [0.7, 1],
      [0.7, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.6, 0],
      [0.6, 1],
    ],
  ],
  O: [o],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.45, 1],
      [0.6, 0.86],
      [0.6, 0.6],
      [0.45, 0.46],
      [0, 0.46],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.45, 1],
      [0.6, 0.86],
      [0.6, 0.62],
      [0.45, 0.48],
      [0, 0.48],
    ],
    [
      [0.3, 0.48],
      [0.6, 0],
    ],
  ],
  S: [
    [
      [0.6, 0.85],
      [0.45, 1],
      [0.15, 1],
      [0, 0.85],
      [0, 0.66],
      [0.15, 0.52],
      [0.45, 0.52],
      [0.6, 0.38],
      [0.6, 0.15],
      [0.45, 0],
      [0.15, 0],
      [0, 0.15],
    ],
  ],
  T: [
    [
      [0, 1],
      [0.6, 1],
    ],
    [
      [0.3, 1],
      [0.3, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.15],
      [0.15, 0],
      [0.45, 0],
      [0.6, 0.15],
      [0.6, 1],
    ],
  ],
  V: [
    [
      [0, 1],
      [0.3, 0],
      [0.6, 1],
    ],
  ],
  X: [
    [
      [0, 0],
      [0.6, 1],
    ],
    [
      [0, 1],
      [0.6, 0],
    ],
  ],
  Ü: [
    [
      [0, 0.86],
      [0, 0.15],
      [0.15, 0],
      [0.45, 0],
      [0.6, 0.15],
      [0.6, 0.86],
    ],
    [
      [0.14, 1.02],
      [0.2, 1.02],
    ],
    [
      [0.4, 1.02],
      [0.46, 1.02],
    ],
  ],
};
const adv = c => (c === " " ? 0.5 : c === "I" ? 0.42 : c === "M" ? 0.94 : 0.84);
/** Strokes for a word, centred on x, sitting on y. */
export function word(text, h, x = 0, y = 0) {
  const w = [...text].reduce((a, c) => a + adv(c), 0) - 0.24;
  let u = -w / 2;
  const r = [];
  for (const c of text) {
    for (const s of GLYPH[c] || []) r.push(s.map(p => [x + (u + p[0]) * h, y + p[1] * h]));
    u += adv(c);
  }
  return r;
}

export class Pen {
  constructor() {
    this.parts = [];
    this.flows = [];
    this.lamps = [];
    this.M = I4;
    this.color = null;
    this.face = null;
    this.env = false;
    this.part();
  }
  /** A group with its own movement: move(t, q) gives its matrix. */
  part(move) {
    const p = { s: [], tri: [], ink: [], move };
    this.parts.push(p);
    this.cur = p;
    return this;
  }
  at(M, f) {
    const k = this.M;
    this.M = mul(k, M);
    f(this);
    this.M = k;
    return this;
  }
  line(pts, i = 1, o = {}) {
    if (o.close) pts = [...pts, pts[0]];
    const n = pts.length,
      P = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) P.set(ap(this.M, pts[j][0], pts[j][1], pts[j][2] || 0), j * 3);
    const s = { P, n, i, c: this.color, env: this.env, ...o };
    this.cur.s.push(s);
    return s;
  }
  /** Strokes in a colour. */
  ink(c, f) {
    const k = this.color;
    this.color = c;
    f(this);
    this.color = k;
    return this;
  }
  /** Faces with their own light: colour, strength (0 to 1) and whether it goes on and off. fall: [from, height, what is left at the top], for light that comes from below. */
  paint(c, e, f, blink = 0, fall) {
    const k = this.face;
    this.face = [
      (Math.round(c[0] * 255) * 256 + Math.round(c[1] * 255)) * 256 + Math.round(c[2] * 255),
      Math.min(0.499, e / 2),
      blink,
      fall,
    ];
    f(this);
    this.face = k;
    return this;
  }
  /** The same light for everything drawn from here on. */
  skin(c, e, fall) {
    this.paint(
      c,
      e,
      g => {
        this.kept = g.face;
      },
      0,
      fall,
    );
    this.face = this.kept;
    return this;
  }
  /** What is around: it does not count for the size and it grows from the ground when the object arrives. */
  scenery(f) {
    const k = this.env;
    this.env = true;
    f(this);
    this.env = k;
    return this;
  }
  /** Streaks that run along a path. n: how many, v: speed, len: length, c and c2: head and tail. */
  flow(p, o) {
    this.flows.push({
      p: p.map(q => ap(this.M, q[0], q[1], q[2] || 0)),
      n: 4,
      v: 1,
      len: 1,
      part: this.parts.indexOf(this.cur),
      ...o,
    });
    return this;
  }
  /** A small light. r: radius, b: 0 steady, above 1 it goes on and off, below 0 it blinks. */
  lamp(x, y, z, o) {
    this.lamps.push({ p: ap(this.M, x, y, z), part: this.parts.indexOf(this.cur), env: this.env, ...o });
    return this;
  }
  done(o) {
    return { parts: this.parts, flows: this.flows, lamps: this.lamps, ...o };
  }
  lines(list, i = 1, z = 0, o) {
    for (const l of list)
      this.line(
        l.map(p => [p[0], p[1], p[2] ?? z]),
        i,
        o,
      );
    return this;
  }
  tri(...v) {
    const f = this.face,
      k = [];
    for (const p of v) {
      const q = ap(this.M, ...p);
      this.cur.tri.push(...q);
      if (f) {
        const l = f[3],
          u = l ? Math.min(1, Math.max(0, (q[2] - l[0]) / l[1])) : 0;
        k.push(f[2] + f[1] * (l ? 1 + (l[2] - 1) * u : 1));
      }
    }
    this.cur.ink.push([f ? f[0] : 0, this.env, k]);
  }
  quad(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  /** A flat sheet, with holes. */
  sheet(p, z = 0, holes = []) {
    const f = p.flat(),
      h = [];
    for (const q of holes) {
      h.push(f.length / 2);
      f.push(...q.flat());
    }
    const k = earcut(f, h);
    for (let i = 0; i < k.length; i += 3) this.tri(...[0, 1, 2].map(j => [f[k[i + j] * 2], f[k[i + j] * 2 + 1], z]));
    return this;
  }
  /** An outline with height. o: q (outline at the top), holes, i, i0, i1, ie (brightness of base, top and edges), cap0, cap1 */
  prism(p, z0, z1, o = {}) {
    const i = o.i ?? 1,
      i0 = i * (o.i0 ?? 1),
      i1 = i * (o.i1 ?? 1),
      ie = i * (o.ie ?? 1),
      q = o.q || p,
      H = o.holes || [];
    for (const [a, b, inner] of [[p, q], ...H.map(h => [h, h, 1])]) {
      const n = a.length;
      for (let j = 0; j < n; j++) {
        const e = a[(j + n - 1) % n],
          f = a[j],
          g = a[(j + 1) % n],
          h = (j + 1) % n;
        let t = Math.atan2(g[1] - f[1], g[0] - f[0]) - Math.atan2(f[1] - e[1], f[0] - e[0]);
        t = Math.abs(((((t + Math.PI) % TAU) + TAU) % TAU) - Math.PI) / RAD;
        if (ie && t > (o.ang ?? 34))
          this.line(
            [
              [...f, z0],
              [...b[j], z1],
            ],
            inner ? ie * (o.ih ?? 0.7) : ie,
          );
        if (!o.open) this.quad([...a[j], z0], [...a[h], z0], [...b[h], z1], [...b[j], z1]);
      }
      if (i0)
        this.line(
          a.map(v => [...v, z0]),
          i0,
          { close: 1 },
        );
      if (i1)
        this.line(
          b.map(v => [...v, z1]),
          inner ? i1 * (o.ih ?? 1) : i1,
          { close: 1 },
        );
    }
    if (o.cap0 !== 0) this.sheet(p, z0, H);
    if (o.cap1 !== 0) this.sheet(q, z1, H);
    return this;
  }
  /** A machined block: every edge is broken by a small bevel b, so each one is drawn as two lines, a strong one and a faint one. */
  bev(p, z0, z1, b, o = {}) {
    const i = o.i ?? 1,
      q = inset(p, b),
      H = o.holes || [],
      h2 = H.map(h => inset(h, -b)),
      f = o.f ?? 0.4,
      ie = (o.ie ?? 1) * i,
      n = p.length;
    p = ccw(p);
    const wall = (A, za, B, zb) => {
        for (let j = 0; j < A.length; j++) {
          const k = (j + 1) % A.length;
          this.quad([...A[j], za], [...A[k], za], [...B[k], zb], [...B[j], zb]);
        }
      },
      loop = (a, z, v) =>
        v &&
        this.line(
          a.map(v => [...v, z]),
          v,
          { close: 1 },
        );
    wall(q, z0, p, z0 + b);
    wall(p, z0 + b, p, z1 - b);
    wall(p, z1 - b, q, z1);
    loop(q, z0, i * (o.i0 ?? 1));
    loop(p, z0 + b, i * f);
    loop(p, z1 - b, i * f);
    loop(q, z1, i * (o.i1 ?? 1));
    for (let j = 0; j < n && ie; j++) {
      const e = p[(j + n - 1) % n],
        g = p[j],
        h = p[(j + 1) % n];
      let t = Math.atan2(h[1] - g[1], h[0] - g[0]) - Math.atan2(g[1] - e[1], g[0] - e[0]);
      t = Math.abs(((((t + Math.PI) % TAU) + TAU) % TAU) - Math.PI) / RAD;
      if (t > (o.ang ?? 24))
        this.line(
          [
            [...q[j], z0],
            [...g, z0 + b],
            [...g, z1 - b],
            [...q[j], z1],
          ],
          ie,
        );
    }
    H.forEach((h, k) => {
      wall(h, z0 + b, h, z1 - b);
      wall(h2[k], z0, h, z0 + b);
      wall(h, z1 - b, h2[k], z1);
      loop(h2[k], z0, i * 0.7);
      loop(h2[k], z1, i);
      loop(h, z1 - b, i * f);
    });
    if (o.cap0 !== 0) this.sheet(q, z0, h2);
    if (o.cap1 !== 0) this.sheet(q, z1, h2);
    return this;
  }
  /** A cap screw with its hexagon, head up. */
  bolt(x, y, z, r, i = 1) {
    return this.at(T(x, y, z), g => {
      g.lathe(
        [
          [r, 0],
          [r, r * 0.9],
          [r * 0.86, r * 1.1],
        ],
        { n: 18, i, rings: [0, 1, 2], ir: 0.8, sil: 0 },
      );
      g.sheet(circle(r * 0.86, 18), r * 1.1);
      g.line(
        circle(r * 0.5, 6).map(p => [...p, r * 1.11]),
        i,
        { close: 1 },
      );
    });
  }
  /** w along x, d along y, h along z; x, y are the centre and z the base. */
  box(w, d, h, x = 0, y = 0, z = 0, i = 1, o = {}) {
    return this.prism(rect(w, d, x, y), z, z + h, { i, ...o });
  }
  /** A solid of revolution around z. Its outline depends on where you look from, so two strokes follow the eye. */
  lathe(prof, o = {}) {
    const n = o.n || 40,
      i = o.i ?? 1,
      m = prof.length,
      ring = o.rings ?? prof.map((_, k) => k),
      M = this.M,
      back = inv(M);
    for (let k = 0; k < m - 1; k++) {
      const [r, z] = prof[k],
        [R, Z] = prof[k + 1];
      for (let j = 0; j < n; j++) {
        const a = (j / n) * TAU,
          b = ((j + 1) / n) * TAU,
          c = Math.cos(a),
          s = Math.sin(a),
          C = Math.cos(b),
          D = Math.sin(b);
        this.quad([r * c, r * s, z], [r * C, r * D, z], [R * C, R * D, Z], [R * c, R * s, Z]);
      }
    }
    if (o.cap !== 0) for (const [r, z] of [prof[0], prof[m - 1]]) if (r > 1e-3) this.sheet(circle(r, n), z);
    for (const k of ring)
      if (prof[k][0] > 1e-3)
        this.line(
          circle(prof[k][0], n).map(p => [...p, prof[k][1]]),
          i * (o.ir ?? 1),
          { close: 1 },
        );
    for (let k = 0; k < (o.ribs || 0); k++) {
      const a = ((k + (o.a ?? 0)) / o.ribs) * TAU;
      this.line(
        prof.map(([r, z]) => [r * Math.cos(a), r * Math.sin(a), z]),
        i * (o.irib ?? 0.5),
      );
    }
    if (o.sil !== 0)
      for (const side of [-1, 1]) {
        const s = this.line(
          prof.map(([r, z]) => [side * r, 0, z]),
          i,
        );
        s.dyn = (P, I, c) => {
          const [ex, ey, ez] = ap(back, ...c.eye),
            d = Math.hypot(ex, ey) || 1e-6,
            f = Math.atan2(ey, ex);
          for (let k = 0; k < m; k++) {
            const [r, z] = prof[k],
              a = prof[Math.max(0, k - 1)],
              b = prof[Math.min(m - 1, k + 1)],
              sl = (a[0] - b[0]) / (b[1] - a[1] || 1e-6),
              g = f + side * Math.acos(Math.max(-1, Math.min(1, (r - sl * (ez - z)) / d))),
              x = r * Math.cos(g),
              y = r * Math.sin(g);
            P[k * 3] = M[0] * x + M[1] * y + M[2] * z + M[3];
            P[k * 3 + 1] = M[4] * x + M[5] * y + M[6] * z + M[7];
            P[k * 3 + 2] = M[8] * x + M[9] * y + M[10] * z + M[11];
          }
        };
      }
    return this;
  }
  cyl(r, z0, z1, o) {
    return this.lathe(
      [
        [r, z0],
        [r, z1],
      ],
      o,
    );
  }
  /** A ball: its outline is always a full circle. */
  ball(r, i = 1, n = 40) {
    const M = this.M,
      back = inv(M),
      k = 96;
    for (let a = 0; a < n / 2; a++)
      for (let b = 0; b < n; b++) {
        const f = (u, v) => {
          const la = (u / (n / 2) - 0.5) * Math.PI,
            lo = (v / n) * TAU;
          return [r * Math.cos(la) * Math.cos(lo), r * Math.cos(la) * Math.sin(lo), r * Math.sin(la)];
        };
        this.quad(f(a, b), f(a, b + 1), f(a + 1, b + 1), f(a + 1, b));
      }
    const s = this.line(
      range(k, j => [r * Math.cos((j / (k - 1)) * TAU), 0, r * Math.sin((j / (k - 1)) * TAU)]),
      i,
    );
    s.dyn = (P, I, c) => {
      const e = ap(back, ...c.eye),
        d = Math.hypot(...e),
        w = e.map(v => v / d),
        h = (r * r) / d,
        R = r * Math.sqrt(1 - (r * r) / d / d) * 1.002;
      let u = [w[1], -w[0], 0];
      const l = Math.hypot(...u) || 1;
      u = u.map(v => v / l);
      const v = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      for (let j = 0; j < k; j++) {
        const a = (j / (k - 1)) * TAU,
          C = R * Math.cos(a),
          D = R * Math.sin(a);
        P.set(ap(M, w[0] * h + u[0] * C + v[0] * D, w[1] * h + u[1] * C + v[1] * D, w[2] * h + u[2] * C + v[2] * D), j * 3);
      }
    };
    return this;
  }
  /** Seats an outline on a façade: M maps the drawing. */
  window(p, i = 0.7) {
    return this.line(p, i, { close: 1 });
  }
  /** The same, with light inside. */
  glass(p, i, c, e, blink) {
    this.paint(
      c,
      e,
      g =>
        g.sheet(
          p.map(q => [q[0], q[1]]),
          p[0][2] ?? -0.004,
        ),
      blink,
    );
    return this.line(p, i, { close: 1 });
  }
}
