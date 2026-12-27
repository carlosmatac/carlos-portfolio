import earcut from "earcut";
import { Pen, I4, T, RX, RY, RZ, S, mm, mul, inv, ap, RAD, TAU, range, circle, rect, round, soft, inset, arch } from "./geo.js";
import { LETTERS } from "./letters.js";
export { T, RX, RY, RZ, S, mm, mul, inv, ap, RAD, TAU, I4, range, circle, rect, round, soft, inset, arch };

/* Building things in the style of the figures: chunky solids in flat colour. One unit is one figure tall, z up, front at -y. */
export const K = {
  red: 0xff4a36,
  orange: 0xff8420,
  yellow: 0xffc928,
  green: 0x16a866,
  pink: 0xff94bd,
  sky: 0x6cc4ff,
  purple: 0x9b7bff,
  cream: 0xfff1da,
  wine: 0xc3281f,
  lilac: 0xf7a8ff,
  mint: 0x8ee0b4,
  coral: 0xf2633f,
  denim: 0x5f7fae,
  brown: 0xa8613a,
  grey: 0xc9ced8,
  blue: 0x2f66ff,
  ink: 0x09080a,
  dark: 0x2b2733,
  coal: 0x46404f,
  white: 0xfdf8f0,
  wood: 0xd98a4e,
  brick: 0xd9603b,
  skin: 0xf6bb90,
};
export const ease = x => x * x * (3 - 2 * x),
  seg = (x, a, b) => ease(Math.min(1, Math.max(0, (x - a) / (b - a)))),
  GONE = S(0),
  hash = k => {
    const x = Math.sin(k * 91.7 + 3.1) * 43758.5453;
    return x - Math.floor(x);
  };
/** A drawing on the xz plane, seen from the front and extruded towards the back. */
export const UP = [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0];
/** A drawing on the yz plane (x of the drawing goes to -y, so that it is not mirrored), extruded towards +x. */
export const SIDE = [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0];

export class Toy extends Pen {
  constructor() {
    super();
    this.col = K.cream;
    this.al = 1;
    this.inkc = K.ink;
    this.thick = 1;
  }
  part(move) {
    const p = { v: [], l: [], r: [], move, s: [], tri: [], ink: [] };
    this.parts.push(p);
    this.cur = p;
    return this;
  }
  /** Colour of the faces from here on. c: a number of K. a: 1 painted, .75 with its own light, below .4 see-through. */
  dye(c, a = 1) {
    this.col = c;
    this.al = a;
    return this;
  }
  in(c, f, a = 1) {
    const k = [this.col, this.al];
    this.dye(c, a);
    f(this);
    [this.col, this.al] = k;
    return this;
  }
  tri(a, b, c, na, nb, nc, round = 0) {
    const M = this.M,
      P = [a, b, c].map(p => ap(M, ...p));
    let N;
    if (na) {
      const Q = inv(M);
      N = [na, nb, nc].map(n => {
        const v = [
            Q[0] * n[0] + Q[4] * n[1] + Q[8] * n[2],
            Q[1] * n[0] + Q[5] * n[1] + Q[9] * n[2],
            Q[2] * n[0] + Q[6] * n[1] + Q[10] * n[2],
          ],
          l = Math.hypot(...v) || 1;
        return v.map(x => x / l);
      });
    } else {
      const u = P[1].map((v, i) => v - P[0][i]),
        w = P[2].map((v, i) => v - P[0][i]),
        n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
        l = Math.hypot(...n);
      if (l < 1e-9) return;
      const m = n.map(x => x / l);
      N = [m, m, m];
    }
    const v = this.cur.v;
    for (let i = 0; i < 3; i++) v.push(...P[i], ...N[i], this.col, this.al);
    this.cur.r.push(round);
  }
  quad(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  line(pts, i = 1, o = {}) {
    if (i < 0.3) return this;
    if (o.close) pts = [...pts, pts[0]];
    const M = this.M,
      l = this.cur.l,
      w = (o.w || 1) * (i >= 0.75 ? 1 : 0.68) * this.thick;
    let a = ap(M, pts[0][0], pts[0][1], pts[0][2] || 0);
    for (let j = 1; j < pts.length; j++) {
      const b = ap(M, pts[j][0], pts[j][1], pts[j][2] || 0);
      l.push(...a, ...b, o.c ?? this.inkc, w, 0);
      a = b;
    }
    return this;
  }
  /** A solid with straight walls and an ink rim. top, side: their colours. */
  slab(p, z0, z1, o = {}) {
    const c = this.col,
      H = o.holes || [],
      q = o.q || p,
      wall = (a, b) => {
        const n = a.length;
        for (let j = 0; j < n; j++) {
          const h = (j + 1) % n,
            e = a[(j + n - 1) % n];
          this.quad([...a[j], z0], [...a[h], z0], [...b[h], z1], [...b[j], z1]);
          let t = Math.atan2(a[h][1] - a[j][1], a[h][0] - a[j][0]) - Math.atan2(a[j][1] - e[1], a[j][0] - e[0]);
          t = Math.abs(((((t + Math.PI) % TAU) + TAU) % TAU) - Math.PI) / RAD;
          if (t > (o.ang ?? 34) && o.edge !== 0)
            this.line(
              [
                [...a[j], z0],
                [...b[j], z1],
              ],
              1,
            );
        }
      };
    if (o.side) this.col = o.side;
    wall(p, q);
    this.col = o.hole ?? this.col;
    H.forEach(h => wall([...h].reverse(), [...h].reverse()));
    this.col = o.top ?? c;
    this.sheet(q, z1, H);
    this.col = o.under ?? o.side ?? c;
    if (o.cap0 !== 0) this.sheet(p, z0, H, 1);
    this.col = c;
    if (o.ink !== 0) {
      this.line(
        p.map(v => [...v, z0]),
        1,
        { close: 1 },
      );
      this.line(
        q.map(v => [...v, z1]),
        1,
        { close: 1 },
      );
      for (const h of H)
        for (const z of [z0, z1])
          this.line(
            h.map(v => [...v, z]),
            1,
            { close: 1 },
          );
    }
    return this;
  }
  /** The same with its top edge cut at an angle: it catches the light, as in a toy. */
  chunk(p, z0, z1, b, o = {}) {
    const q = inset(p, b),
      c = this.col;
    if (o.side) this.col = o.side;
    this.slab(p, z0, z1 - b, { ...o, cap1: 0, top: c });
    this.col = c;
    for (let j = 0; j < p.length; j++) {
      const h = (j + 1) % p.length;
      this.quad([...p[j], z1 - b], [...p[h], z1 - b], [...q[h], z1], [...q[j], z1]);
    }
    this.col = o.top ?? c;
    this.sheet(q, z1);
    this.col = c;
    this.line(
      q.map(v => [...v, z1]),
      0.5,
      { close: 1 },
    );
    return this;
  }
  sheet(p, z = 0, holes = [], flip = 0) {
    const f = p.flat(),
      h = [];
    for (const q of holes) {
      h.push(f.length / 2);
      f.push(...q.flat());
    }
    const k = earcut(f, h, 2);
    for (let i = 0; i < k.length; i += 3) {
      const t = [0, 1, 2].map(j => [f[k[i + j] * 2], f[k[i + j] * 2 + 1], z]),
        s = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
      if (s > 0 !== !!flip) this.tri(...t);
      else this.tri(t[0], t[2], t[1]);
    }
    return this;
  }
  /** A round solid: profile [radius, height, colour of the band that starts here] from the bottom up. ink: which rings get a line. */
  spin(prof, o = {}) {
    const n = o.n || 28,
      m = prof.length,
      c = this.col,
      a0 = o.a0 || 0,
      a1 = o.a1 ?? TAU,
      nor = (k, s) => {
        const A = prof[s < 0 ? k - 1 : k],
          B = prof[s < 0 ? k : k + 1];
        if (!A || !B) return null;
        const x = B[1] - A[1],
          y = A[0] - B[0],
          l = Math.hypot(x, y) || 1;
        return [x / l, y / l];
      };
    for (let k = 0; k < m - 1; k++) {
      const [r, z, cc] = prof[k],
        [R, Z] = prof[k + 1];
      if (cc != null) this.col = cc;
      if (Math.hypot(R - r, Z - z) < 1e-6) continue;
      const f = nor(k, 1),
        pr = nor(k, -1),
        nx = nor(k + 1, 1),
        join = (u, v) => {
          if (!v || u[0] * v[0] + u[1] * v[1] < (o.hard ?? 0.8)) return u;
          const s = [u[0] + v[0], u[1] + v[1]],
            l = Math.hypot(...s) || 1;
          return [s[0] / l, s[1] / l];
        },
        A = join(f, pr),
        B = join(f, nx);
      for (let j = 0; j < n; j++) {
        const a = a0 + ((a1 - a0) * j) / n,
          b = a0 + ((a1 - a0) * (j + 1)) / n,
          ca = Math.cos(a),
          sa = Math.sin(a),
          cb = Math.cos(b),
          sb = Math.sin(b),
          P = [
            [r * ca, r * sa, z],
            [r * cb, r * sb, z],
            [R * cb, R * sb, Z],
            [R * ca, R * sa, Z],
          ],
          N = [
            [A[0] * ca, A[0] * sa, A[1]],
            [A[0] * cb, A[0] * sb, A[1]],
            [B[0] * cb, B[0] * sb, B[1]],
            [B[0] * ca, B[0] * sa, B[1]],
          ];
        if (r > 1e-6) this.tri(P[0], P[1], P[2], N[0], N[1], N[2], 1);
        if (R > 1e-6) this.tri(P[0], P[2], P[3], N[0], N[2], N[3], 1);
      }
      const g = nor(k, -1),
        sharp = !g || g[0] * f[0] + g[1] * f[1] < 0.8;
      if (r > 1e-3 && (o.ink ? o.ink.includes(k) : sharp) && a1 - a0 > 6.2)
        this.line(
          circle(r, n).map(p => [...p, z]),
          o.i ?? 1,
          { close: 1 },
        );
    }
    if (prof[m - 1][0] > 1e-3 && a1 - a0 > 6.2) {
      this.sheet(circle(prof[m - 1][0], n), prof[m - 1][1]);
      this.line(
        circle(prof[m - 1][0], n).map(p => [...p, prof[m - 1][1]]),
        o.i ?? 1,
        { close: 1 },
      );
    }
    if (prof[0][0] > 1e-3 && a1 - a0 > 6.2 && o.cap0 !== 0) this.sheet(circle(prof[0][0], n), prof[0][1], [], 1);
    this.col = c;
    return this;
  }
  /** A ball, or the part of it between two heights (-1 to 1). */
  orb(r, o = {}) {
    const m = o.m || 14,
      lo = Math.asin(o.lo ?? -1),
      hi = Math.asin(o.hi ?? 1);
    return this.spin(
      range(m + 1, i => {
        const a = lo + ((hi - lo) * i) / m;
        return [Math.max(0, r * Math.cos(a)), r * Math.sin(a)];
      }),
      { hard: -1, ink: [], ...o },
    );
  }
  /** A bar of radius r between two points, with round ends if o.ball. */
  rod(a, b, r, o = {}) {
    const d = b.map((v, i) => v - a[i]),
      l = Math.hypot(...d),
      w = d.map(v => v / l),
      u0 = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [u0[1] * w[2] - u0[2] * w[1], u0[2] * w[0] - u0[0] * w[2], u0[0] * w[1] - u0[1] * w[0]];
    const m = Math.hypot(...u);
    u = u.map(v => v / m);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    return this.at([u[0], v[0], w[0], a[0], u[1], v[1], w[1], a[1], u[2], v[2], w[2], a[2]], g =>
      g.spin(
        [
          [r, 0],
          [o.r1 ?? r, l],
        ],
        { n: o.n || 12, ink: o.ink },
      ),
    );
  }
  /** w along x, d along y, h along z, standing at z, with its middle at x, y. r: how round its corners are. */
  brick(w, d, h, x = 0, y = 0, z = 0, r = 0, o = {}) {
    const p = r ? round(w, d, r, x, y, 3) : rect(w, d, x, y);
    return o.b ? this.chunk(p, z, z + h, o.b, o) : this.slab(p, z, z + h, o);
  }
  /** A plate seen from the front: drawing in xz, from y = y0 to the back. */
  plate(p, y0, d, o) {
    return this.at(mul(T(0, y0 + d, 0), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), g => g.slab(p, 0, d, o));
  }
  /** A letter on the xz plane, its middle at the origin. side: 1 the half above the hinge, -1 the one below, 0 both. */
  letter(ch, size, y, side = 0, c = K.ink) {
    for (const s of side ? [side] : [1, -1])
      for (const piece of LETTERS[ch]?.[s > 0 ? 1 : 2] || []) {
        const [out, ...holes] = piece.map(r =>
          r.map(([u, v]) => [u * size, (side ? v : v - Math.sign(v) * (Math.abs(v) < 0.021 ? 0.0201 : 0)) * size]),
        );
        this.at(mul(T(0, y, 0), UP), g => g.in(c, g => g.sheet(out, 0, holes), 0.75));
      }
    return this;
  }
  text(s, size, y, c) {
    const w = [...s].map(ch => (ch === " " ? 0.4 : (LETTERS[ch]?.[0] || 0.6) * 0.98)),
      all = w.reduce((a, b) => a + b, 0);
    let x = (-all / 2) * size;
    [...s].forEach((ch, i) => {
      this.at(T(x + (w[i] * size) / 2, 0, 0), g => g.letter(ch, size, y, 0, c));
      x += w[i] * size;
    });
    return this;
  }
  done(o) {
    return { parts: this.parts, ...o };
  }
}
/** A wheel around the y axis, facing -y. */
export const wheel = (g, r, w, hub = K.cream, tyre = K.dark) =>
  g.at(RX(90), g => {
    g.at(T(0, 0, -w / 2), g => {
      g.dye(tyre).spin(
        [
          [r * 0.72, 0],
          [r * 0.93, 0],
          [r, w * 0.16],
          [r, w * 0.84],
          [r * 0.93, w],
          [r * 0.62, w, hub],
          [r * 0.62, w * 0.86],
          [r * 0.2, w * 0.86, K.yellow],
          [r * 0.2, w],
        ],
        { n: 26 },
      );
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        g.in(K.coal, g => g.sheet(circle(r * 0.1, 9, r * 0.41 * Math.cos(a), r * 0.41 * Math.sin(a)), w * 0.862), 0.75);
      }
    });
  });
/** A gear around the y axis. */
export const cog = (g, r, n, d, c, hub = K.cream) =>
  g.at(RX(90), g => {
    const p = range(n).flatMap(i =>
      [
        [-0.27, 0.82],
        [-0.17, 1],
        [0.17, 1],
        [0.27, 0.82],
      ].map(([f, k]) => {
        const a = ((i + f) / n) * TAU;
        return [r * k * Math.cos(a), r * k * Math.sin(a)];
      }),
    );
    g.dye(c).slab(p, 0, d, { ang: 200 });
    g.dye(hub).spin(
      [
        [r * 0.5, d],
        [r * 0.5, d + 0.04],
      ],
      { n: 20 },
    );
    g.dye(K.dark).spin(
      [
        [r * 0.16, d + 0.04],
        [r * 0.16, d + 0.1],
      ],
      { n: 12 },
    );
  });
