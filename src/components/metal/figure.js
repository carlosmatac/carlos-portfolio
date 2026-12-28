/* The joints of the little figure. The same proportions as the ones of the Journey: big head, wide jumper, short legs. */
const mix = (a, b, k) => a + (b - a) * k;

/**
 * Where every joint is, one of height 1 standing on 0,0.
 * yaw: where he looks (0 at you, + to the right). walk: how much he is walking, phase: which step.
 * push, sit, air, wave: how much of each pose. Joints: hip, knee, foot and toe twice; shoulder, elbow and hand twice; neck and head.
 */
export function joints({ yaw, look = yaw, phase, walk, push, sit, air, time, nod = 0, wave = 0 }) {
  const J = new Float32Array(48), c = Math.cos(yaw), s = Math.sin(yaw);
  const stand = Math.max(0, 1 - sit - air), lean = push * 0.13 + walk * 0.02 - air * 0.03, breath = Math.sin(time * 1.9) * 0.004;
  const bob = -walk * 0.012 * Math.cos(2 * phase) - sit * 0.215 + breath;
  // side, up and forward, to the page
  const put = (i, x, y, z) => { J[i * 3] = x * c + z * s; J[i * 3 + 1] = y; J[i * 3 + 2] = -x * s + z * c; };
  for (let i = 0; i < 2; i++) {
    const g = i ? -1 : 1, f = phase + i * Math.PI, sf = Math.sin(f), up = Math.max(0, Math.cos(f)), swing = Math.sin(time * 2.1 + i * 1.7) * 0.03;
    const hip = [0.295 + bob, 0];
    const foot = [
      stand * (0.046 + walk * up * 0.07) + sit * -0.115 + air * (0.10 + 0.05 * i),
      stand * (0.15 * walk * sf - push * 0.10) + sit * (0.17 + swing) + air * (-0.07 + 0.13 * i),
    ];
    let dy = hip[0] - foot[0], dz = hip[1] - foot[1], l = Math.hypot(dy, dz) || 1e-4;
    const L = 0.136, h = Math.sqrt(Math.max(1e-4, L * L - Math.min(l * l * 0.25, L * L)));
    dy /= l; dz /= l;
    const side = g * mix(0.06, 0.068, sit), knee = [(hip[0] + foot[0]) / 2 - dz * h * 1, (hip[1] + foot[1]) / 2 + dy * h];
    put(i * 4, g * 0.056, hip[0], hip[1]);
    put(i * 4 + 1, side, mix(knee[0], 0.10, sit), mix(knee[1], 0.17, sit));
    put(i * 4 + 2, side, foot[0], foot[1]);
    put(i * 4 + 3, side * 1.15, foot[0] - 0.004, foot[1] + 0.062);
    const a = -0.62 * walk * sf, sh = [0.535 + bob, lean * 0.8];
    const free = Math.max(0, 1 - push - sit - air);
    const el = [
      free * (sh[0] - 0.108 * Math.cos(a)) + push * (sh[0] - 0.045) + sit * (sh[0] - 0.10) + air * (sh[0] + 0.05),
      free * (sh[1] + 0.108 * Math.sin(a)) + push * (sh[1] + 0.105) + sit * (sh[1] - 0.03) + air * sh[1],
    ];
    const ha = [
      free * (el[0] - 0.1 * Math.cos(a + 0.35)) + push * (sh[0] - 0.02) + sit * (sh[0] - 0.185) + air * (sh[0] + 0.145),
      free * (sh[1] + 0.108 * Math.sin(a) + 0.1 * Math.sin(a + 0.35)) + push * (sh[1] + 0.215) + sit * (sh[1] + 0.045) + air * (sh[1] + 0.02),
    ];
    // one hand says hello
    const w = i ? 0 : wave, swing_ = Math.sin(time * 9.5);
    put(8 + i * 3, g * 0.104, sh[0], sh[1]);
    put(9 + i * 3, g * mix(0.104 + 0.03 + sit * 0.02 + air * 0.05, 0.222, w), mix(el[0], sh[0] + 0.012, w), mix(el[1], sh[1] + 0.03, w));
    put(10 + i * 3, g * mix(0.104 + 0.035 * (1 - push) - push * 0.02 + air * 0.09, 0.256 + 0.042 * swing_, w), mix(ha[0], sh[0] + 0.128 - 0.012 * swing_ * swing_, w), mix(ha[1], sh[1] + 0.055, w));
  }
  put(14, 0, 0.6 + bob, lean);
  put(15, 0, 0.752 + bob, lean + 0.012 + push * 0.02);
  const ls = Math.sin(look), lc = Math.cos(look), t = nod + push * 0.12, ct = Math.cos(t), st = Math.sin(t);
  return { J, hf: [ls * ct, -st, lc * ct], hu: [ls * st, ct, lc * st] };
}
