import { Toy, K, T, RX, RY, S, mm, mul, range, circle, rect, round, soft, seg, GONE, cog, UP } from "./toy.js";

/* The letter reel: four machines, each one with a big letter made of falling flaps. A figure running inside a wheel makes them turn.
   Open, the letters go up as shop signs and there is a company behind each one, with two floors. */
export const MW = 2.62,
  MH = 3.5,
  MD = 1.7,
  FOOT = 0.34,
  WORD = "DATA";
const CW = 1.92,
  CH = 1.32,
  HINGE = MH / 2,
  OPEN = 3.42;
/** On a phone the signs get smaller as they go up, and the machines above only have to rise this much. */
export const LIFT = 2;
const BODY = [K.red, K.yellow, K.green, K.purple],
  ROOM = [
    [K.sky, 0x9ad7ff],
    [K.coral, 0xff9d86],
    [K.pink, 0xffbdd6],
    [K.mint, 0xb9efd0],
  ],
  SPIN = [
    ["D", "K", "8", "R", "S"],
    ["A", "Z", "4", "M", "H"],
    ["T", "7", "F", "Q", "E"],
    ["A", "N", "2", "G", "X"],
  ];
/** Where each machine is, in rows from the top. On a phone, two and two. */
export const spots = phone =>
  phone
    ? [
        [-MW / 2 - 0.04, 1],
        [MW / 2 + 0.04, 1],
        [-MW / 2 - 0.04, 0],
        [MW / 2 + 0.04, 0],
      ].map(([x, r]) => [x, FOOT + r * (MH + 0.06), r])
    : range(4, i => [(i - 1.5) * (MW + 0.08), FOOT, 0]);
export const FLOORS = [0.32, 1.86],
  WHEEL = { x: 7.75, z: 1.98, r: 1.62 };
/** Which letter is up and which one is falling: the reel turns a few letters and stops at its own. */
const LOOP = 7.2,
  FLIP = 0.15,
  state = (i, t) => {
    const u = (((t - i * 0.42) % LOOP) + LOOP) % LOOP,
      n = 5 + i * 0,
      k = Math.floor(u / FLIP);
    if (k >= n) return [0, 0, 1];
    return [k % 5, (k + 1) % 5, u / FLIP - k];
  };

export function reel(phone) {
  const g = new Toy(),
    at = spots(phone),
    rise = (i, q) => at[i][2] * LIFT * seg(q, 0, 0.6),
    up = (i, q) => OPEN * seg(q, 0.05 + (phone ? 0 : i * 0.09), 0.62 + (phone ? 0 : i * 0.09));
  const wide = phone ? 2 * MW + 0.7 : 4 * MW + 1;
  g.part();
  g.dye(K.cream).chunk(round(wide, MD + 0.7, 0.3, 0, 0, 4), 0, FOOT - 0.04, 0.08, { side: K.orange });
  if (phone) g.part((t, q) => T(0, 0, rise(0, q)));
  else g.part();
  const top = phone ? 2 * MH + 0.06 + FOOT : MH + FOOT;
  // gears that look out from behind
  for (const [k, x] of (phone ? [-1.5, 0.1, 1.62] : [-4.2, -2.62, -0.2, 1.42, 4.05]).entries()) {
    const r = [0.62, 0.84, 0.7, 0.8, 0.62][k],
      n = [9, 12, 10, 12, 9][k];
    g.part((t, q) => mul(T(x, MD / 2 - 0.25, top - 0.02 + rise(0, q)), RY(((k % 2 ? -1 : 1) * t * 38 * 10) / n + k * 11)));
    cog(g, r, n, 0.3, [K.orange, K.sky, K.pink, K.cream, K.mint][k], K.white);
  }
  at.forEach(([x, z], i) => {
    const here =
      (dz = 0, dy = 0) =>
      (t, q) =>
        T(x, dy, z + rise(i, q) + dz);
    // the case, with its floors
    g.part(here());
    g.dye(BODY[i]);
    const out = soft(
        rect(MW, MH, 0, MH / 2).map(p => [...p, 0.5]),
        0.5,
        5,
      ),
      hole = soft(
        rect(MW - 0.44, MH - 0.5, 0, MH / 2).map(p => [...p, 0.16]),
        0.16,
        3,
      );
    g.plate(out, -MD / 2, MD, { holes: [hole], hole: ROOM[i][0], ang: 60 });
    g.at(mul(T(0, MD / 2 - 0.06, 0), UP), g => g.in(ROOM[i][1], g => g.sheet(hole)));
    g.part(here());
    g.dye(K.cream).brick(MW - 0.44, MD - 0.1, 0.12, 0, 0.02, FLOORS[1] - 0.12);
    g.part(here());
    g.dye(K.cream).brick(MW - 0.44, MD - 0.1, 0.07, 0, 0.02, FLOORS[0] - 0.07);
    rooms[i](g, here, i);
    // the sign: a plate with two cards, and one more that falls
    const S_ = (t, q) => {
      if (!phone) return T(x, -MD / 2 - 0.03, z + up(i, q));
      const u = seg(q, 0.05, 0.62);
      return mm(T(x, -MD / 2 - 0.03 + 0.5 * u, z + rise(i, q) + HINGE + (HINGE + 0.93) * u), S(1 - 0.42 * u), T(0, 0, -HINGE));
    };
    g.part(S_);
    g.dye(K.dark).plate(round(MW - 0.36, MH - 0.42, 0.2, 0, HINGE, 4), -0.06, 0.1, { ang: 60 });
    for (const k of [0, 1, 2])
      g.in(k % 2 ? K.grey : K.cream, g =>
        g.at(mul(T(0, -0.066 - (2 - k) * 0.004, 0), UP), g => {
          const p = rect(CW - 0.1 - 0.06 * k, 0.06, 0, HINGE - CH - 0.06 - k * 0.055);
          g.sheet(p);
          g.line(
            p.map(v => [...v, -0.002]),
            0.5,
            { close: 1 },
          );
        }),
      );
    const card = (s, y, back) => {
        const p = round(CW, CH, 0.14, 0, s * (CH / 2 + 0.015), 3);
        g.at(mul(T(0, y, 0), UP), g => {
          g.dye(K.white).sheet(p, 0);
          g.line(
            p.map(v => [...v, back ? 0.006 : -0.006]),
            1,
            { close: 1 },
          );
        });
      },
      M = (t, q) => mul(S_(t, q), T(0, 0, HINGE));
    for (const s of [1, -1]) {
      g.part(M);
      card(s, -0.085);
      for (let j = 0; j < 5; j++) {
        g.part((t, q) => (state(i, t)[s > 0 ? 1 : 0] === j ? M(t, q) : GONE));
        g.letter(SPIN[i][j], 1.92, -0.094, s, K.ink);
      }
    }
    const fall = f => RX(180 * (f * f * 0.7 + f * 0.3));
    g.part((t, q) => {
      const f = state(i, t)[2];
      return f >= 1 ? GONE : mul(M(t, q), mul(T(0, -0.105, 0), fall(f)));
    });
    card(1, 0);
    card(1, 0.004, 1);
    for (let j = 0; j < 5; j++) {
      g.part((t, q) => {
        const [a, , f] = state(i, t);
        return f < 1 && a === j ? mul(M(t, q), mul(T(0, -0.105, 0), fall(f))) : GONE;
      });
      g.letter(SPIN[i][j], 1.92, -0.008, 1);
      g.part((t, q) => {
        const [, b, f] = state(i, t);
        return f < 1 && b === j ? mul(M(t, q), mm(T(0, -0.105, 0), fall(f), RX(180))) : GONE;
      });
      g.letter(SPIN[i][j], 1.92, -0.012, -1);
    }
    g.part(M);
    for (const s of [-1, 1])
      g.at(T(s * (CW / 2 + 0.07), -0.1, 0), g => g.dye(K.orange).brick(0.13, 0.12, 0.3, 0, 0, -0.15, 0.04));
  });
  if (!phone) wheel(g);
  return g.done({ yaw: phone ? 9 : 10, x: phone ? 0 : 1.5 });
}

/** The wheel where he runs. */
function wheel(g) {
  const { x, z, r } = WHEEL,
    D = 0.9;
  g.part();
  g.dye(K.cream).chunk(round(3.1, 1.9, 0.3, x, 0, 4), 0, 0.16, 0.06, { side: K.orange });
  for (const y of [-0.62, 0.62])
    for (const s of [-1, 1]) {
      g.dye(K.orange);
      g.rod([x + s * 1.2, y, 0.14], [x, y, z], 0.08);
    }
  g.dye(K.dark).rod([x, -0.72, z], [x, 0.72, z], 0.11);
  // the belt that goes to the machines
  g.part();
  g.dye(K.dark).rod([x, 0.52, z + 0.3], [5.45, 0.52, 2.9], 0.045);
  g.rod([x, 0.52, z - 0.3], [5.45, 0.52, 2.3], 0.045);
  g.part(t => mul(T(5.5, 0.66, 2.6), RY(t * 150)));
  cog(g, 0.42, 8, 0.24, K.pink);
  const turn = t => mul(T(x, 0, z), RY(t * 118));
  g.part(turn);
  g.dye(K.sky);
  const o = circle(r + 0.1, 44),
    i = circle(r - 0.04, 44);
  g.at(RX(90), g => g.slab(o, D / 2 - 0.12, D / 2, { holes: [i], hole: K.white, ang: 200 }));
  g.part(turn);
  g.dye(K.sky).at(RX(90), g => g.slab(o, -D / 2, -D / 2 + 0.12, { holes: [i], hole: K.white, ang: 200 }));
  g.part(turn);
  for (let k = 0; k < 18; k++) g.at(RY(k * 20), g => g.dye(k % 2 ? K.yellow : K.cream).brick(0.3, D - 0.2, 0.08, 0, 0, r - 0.02));
  for (let k = 0; k < 3; k++) g.at(RY(k * 60), g => g.dye(K.sky).brick(2 * r, 0.07, 0.13, 0, D / 2 - 0.06, -0.065));
}

const screen = (g, x, y, z, w, h, c, f) =>
  g.at(T(x, y, z), g => {
    g.dye(K.dark).plate(round(w, h, 0.07, 0, h / 2, 3), -0.04, 0.08, { ang: 60 });
    g.at(mul(T(0, -0.045, 0), UP), g => {
      g.in(c, g => g.sheet(round(w - 0.12, h - 0.12, 0.04, 0, h / 2, 2)), 0.75);
      f?.(g);
    });
  });
const table = (g, x, y, z, w, d, h, c) => {
  g.dye(c).brick(w, d, 0.08, x, y, z + h - 0.08);
  for (const s of [-1, 1]) g.brick(0.08, d * 0.8, h - 0.08, x + s * (w / 2 - 0.1), y, z);
};
const rooms = [
  // a warehouse, and its office
  (g, here) => {
    const [a, b] = FLOORS;
    g.part(here());
    g.dye(K.wood);
    for (const h of [0.5, 0.98]) g.brick(1.0, 0.42, 0.06, -0.5, 0.5, a + h);
    for (const x of [-0.98, -0.02]) g.brick(0.06, 0.42, 1.25, x, 0.5, a);
    for (const [x, h, w, k, c] of [
      [-0.78, 0.56, 0.34, 0.3, K.yellow],
      [-0.32, 0.56, 0.4, 0.24, K.red],
      [-0.7, 1.04, 0.4, 0.2, K.cream],
      [-0.25, 1.04, 0.26, 0.27, K.green],
      [-0.74, 0, 0.42, 0.36, K.purple],
      [-0.26, 0, 0.36, 0.28, K.orange],
    ]) {
      g.part(here());
      g.dye(c).brick(w, 0.34, k, x, 0.46, a + h);
      g.in(K.cream, g => g.at(mul(T(x, 0.285, a + h + k / 2), UP), g => g.sheet(rect(0.07, k))));
    }
    g.part(here());
    table(g, 0.5, 0.42, b, 1, 0.5, 0.48, K.wood);
    screen(g, 0.5, 0.5, b + 0.48, 0.7, 0.5, K.dark, g => {
      for (let k = 0; k < 4; k++)
        g.in(
          [K.red, K.yellow, K.green, K.pink][k],
          g =>
            g.sheet(
              rect(0.09, 0.08 + 0.07 * ((k * 3 + 1) % 5), -0.2 + k * 0.135, 0.09 + (0.08 + 0.07 * ((k * 3 + 1) % 5)) / 2),
              -0.004,
            ),
          0.75,
        );
    });
  },
  // a factory: gears above, a belt with boxes below
  (g, here) => {
    const [a, b] = FLOORS;
    for (const [x, z, r, n, c, d] of [
      [-0.45, 0.78, 0.5, 10, K.yellow, 1],
      [0.38, 0.52, 0.38, 8, K.sky, -1.25],
      [0.62, 1.1, 0.26, 6, K.green, 1.7],
    ]) {
      g.part((t, q) => mm(here(b + z, 0.62)(t, q), T(x, 0, 0), RY(d * t * 60 + 8)));
      cog(g, r, n, 0.2, c);
    }
    g.part(here());
    g.dye(K.dark).brick(1.9, 0.5, 0.16, 0, 0.42, a + 0.3, 0.07);
    for (const x of [-0.75, 0, 0.75]) g.dye(K.coal).brick(0.1, 0.36, 0.3, x, 0.42, a);
    for (let k = 0; k < 3; k++) {
      g.part((t, q) => {
        const u = (t * 0.16 + k / 3) % 1,
          e = Math.min(1, Math.min(u, 1 - u) * 12);
        return mul(here(a + 0.46, 0.42)(t, q), mul(T(-0.82 + u * 1.64, 0, 0), S(e)));
      });
      g.dye([K.red, K.cream, K.green][k]).brick(0.32, 0.32, 0.3);
      g.in(K.yellow, g => g.at(mul(T(0, -0.165, 0.15), UP), g => g.sheet(rect(0.06, 0.3))));
    }
  },
  // a shop, and the numbers of the shop
  (g, here) => {
    const [a, b] = FLOORS;
    g.part(here());
    g.dye(K.cream).brick(1.1, 0.4, 0.46, 0.42, 0.3, a, 0.06, { side: K.red });
    g.dye(K.yellow).brick(0.34, 0.28, 0.22, 0.6, 0.3, a + 0.46, 0.04);
    g.in(K.dark, g => g.at(mul(T(0.6, 0.155, a + 0.6), UP), g => g.sheet(rect(0.2, 0.08))));
    g.part(here());
    for (let k = 0; k < 4; k++)
      g.dye([K.red, K.cream, K.red, K.cream][k]).at(T(-0.75 + k * 0.5, 0.5, a + 1.02), g =>
        g.at(RX(24), g => g.brick(0.5, 0.5, 0.06)),
      );
    g.part(here());
    g.dye(K.cream).plate(round(1.7, 1.05, 0.08, 0, b + 0.82, 3), 0.66, 0.05, { ang: 60 });
    for (let k = 0; k < 5; k++) {
      const h = [0.26, 0.4, 0.34, 0.58, 0.76][k];
      g.dye([K.sky, K.green, K.orange, K.purple, K.red][k]).brick(0.2, 0.06, h, -0.6 + k * 0.3, 0.62, b + 0.4);
    }
  },
  // machines that keep data, and a meeting
  (g, here) => {
    const [a, b] = FLOORS;
    for (const [x, c] of [
      [-0.68, K.dark],
      [-0.12, K.coal],
    ]) {
      g.part(here());
      g.dye(c).brick(0.5, 0.5, 1.22, x, 0.45, a, 0.05);
      g.at(mul(T(x, 0.19, a), UP), g => {
        for (let k = 0; k < 5; k++) {
          g.in(K.denim, g => g.sheet(rect(0.38, 0.13, 0, 0.18 + k * 0.215)));
          for (let j = 0; j < 3; j++)
            g.in(
              [K.green, K.yellow, K.red][(k + j) % 3],
              g => g.sheet(circle(0.026, 7, -0.12 + j * 0.085, 0.18 + k * 0.215), -0.004),
              0.75,
            );
        }
      });
    }
    g.part(here());
    table(g, 0, 0.35, b, 1.1, 0.5, 0.46, K.orange);
    screen(g, 0, 0.7, b + 0.6, 1.1, 0.62, K.cream, g => {
      g.in(K.red, g =>
        g.line(
          [
            [-0.4, 0.14, -0.006],
            [-0.18, 0.3, -0.006],
            [0.05, 0.22, -0.006],
            [0.38, 0.5, -0.006],
          ],
          1,
          { c: K.red, w: 2 },
        ),
      );
    });
  },
];
