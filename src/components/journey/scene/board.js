import { Toy, K, T, RX, RY, mm, mul, range, round, soft, hash, GONE, cog, UP } from "./toy.js";

/* The departures board of his life: five cities, and a sixth line that has not made up its mind. */
const ROWS = ["ST LOUIS", "GRANADA", "BRNO", "MUNICH", "MADRID", "????????"],
  COLS = 8,
  PX = 1.06,
  PZ = 1.36,
  CW = 0.94,
  CH = 0.58,
  TINT = [K.sky, K.orange, K.mint, K.pink, K.yellow, K.white],
  MIX = "?A?R?O?S?K?E?N";
export const LIFT = 1.9;
export function board(phone) {
  const g = new Toy(),
    W = COLS * PX + 0.9,
    H = ROWS.length * PZ + 0.8,
    z = r => LIFT + H - 0.4 - (r + 0.5) * PZ,
    x = c => (c - (COLS - 1) / 2) * PX;
  for (const s of [-1, 1]) {
    g.part();
    g.dye(K.orange).brick(0.42, 0.42, LIFT + 0.2, s * W * 0.34, 0.3, 0, 0.08);
    g.dye(K.cream).brick(1.3, 1.3, 0.2, s * W * 0.34, 0.3, 0, 0.2);
  }
  for (const [k, X] of [-3.1, -1.2, 2.6].entries()) {
    g.part(t => mul(T(X, 0.45, LIFT + H), RY((k % 2 ? -1 : 1) * t * 30)));
    cog(g, [0.75, 0.95, 0.85][k], [10, 13, 11][k], 0.3, [K.pink, K.sky, K.green][k], K.white);
  }
  // the case, row by row
  ROWS.forEach((w, r) => {
    g.part();
    const first = r === 0,
      last = r === ROWS.length - 1,
      z0 = z(r) - PZ / 2 - (last ? 0.4 : 0),
      z1 = z(r) + PZ / 2 + (first ? 0.4 : 0),
      p = [
        [-W / 2, z0, last ? 0.5 : 0],
        [W / 2, z0, last ? 0.5 : 0],
        [W / 2, z1, first ? 0.5 : 0],
        [-W / 2, z1, first ? 0.5 : 0],
      ];
    g.dye(K.dark).plate(soft(p, 0, 5), -0.45, 1.1, { ang: 60, side: K.purple });
  });
  const card = (g, s, c) =>
    g.at(UP, g => {
      const p = round(CW, CH, 0.1, 0, s * (CH / 2 + 0.012), 2);
      g.dye(c).sheet(p);
      g.line(
        p.map(v => [...v, -0.004]),
        1,
        { close: 1 },
      );
    });
  ROWS.forEach((w, r) =>
    range(COLS, c => {
      const ch = w[c] || " ",
        M = T(x(c), -0.47, z(r));
      g.part();
      g.at(M, g => {
        card(g, 1, TINT[r]);
        card(g, -1, TINT[r]);
      });
      if (r < 5) {
        if (ch === " ") return;
        g.at(mul(M, T(0, -0.012, 0)), g => {
          g.letter(ch, 0.9, 0, 1);
          g.letter(ch, 0.9, 0, -1);
        });
        if ((c * 3 + r) % 4 === 1) {
          g.part(t => {
            const u = (t + c * 0.3 + r * 1.7) % 8;
            return u < 0.24 ? mm(M, T(0, -0.03, 0), RX(180 * (u / 0.24) ** 1.6)) : GONE;
          });
          card(g, 1, TINT[r]);
        }
      } else {
        const n = 5,
          k0 = c * 3;
        for (let j = 0; j < n; j++) {
          const l = MIX[(k0 + j * 5) % MIX.length];
          g.part(t => (Math.floor(t * 5 + hash(c) * 9) % n === j ? mul(M, T(0, -0.012, 0)) : GONE));
          g.letter(l, 0.9, 0, 1);
          g.letter(l, 0.9, 0, -1);
        }
        g.part(t => {
          const u = (t * 5 + hash(c) * 9) % 1;
          return u < 0.7 ? mm(M, T(0, -0.03, 0), RX(180 * (u / 0.7))) : GONE;
        });
        card(g, 1, TINT[r]);
      }
    }),
  );
  return g.done({ yaw: phone ? 6 : 9, k: phone ? 0.62 : 0.68 });
}
