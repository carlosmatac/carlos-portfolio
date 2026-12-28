import { createStage } from "./toon.js";
import { reel, spots, FLOORS, WHEEL, MD, LIFT } from "./reel.js";
import { laptop, keys, press, LID } from "./laptop.js";
import { car, SIT } from "./car.js";
import { coach, SEATS, DRIVER } from "./coach.js";
import { desk, places, tops } from "./desk.js";
import { lions, FOUNT } from "./lions.js";
import { globe, trip, ground } from "./globe.js";
import { board } from "./board.js";
import { Crowd, dress, give, C, KID, GHOST, CASE, BAG, SUITCASE, LAPTOP, BEANIE, CAP, HOOD, PHONES } from "./people.js";
import { hand } from "./hand.js";
import { LOGOS } from "./logos.js";
import { FIRST_DAY, LAST, LEFT_HOME, POSITIONS, STEPS, TODAY, changes, hintFor, stepAt } from "../story";

/* The show itself. Every figure is a day since he left home. They live in the things of each year, and when somebody asks again they take them to pieces and build the ones before. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  soft = (x, a = 0, b = 1) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  PI = Math.PI;
const { granada: GRANADA, degrees: DEGREES, brno: BRNO, home: HOME, munich: MUNICH, madrid: MADRID } = FIRST_DAY;
const CITIES = [
    [1, "St. Louis"],
    [GRANADA, "Granada"],
    [BRNO, "Brno"],
    [HOME, "Granada"],
    [MUNICH, "Munich"],
    [MADRID, "Madrid"],
  ],
  place = d => CITIES.findLast(s => d >= s[0])[1],
  num = n => n.toLocaleString("en-US");

const THINGS = ["reel", "laptop", "car", "coach", "desk", "lions", "globe", "board"],
  [REEL, LAP, CAR, COACH, DESK, LIONS, GLOBE] = THINGS.keys(),
  NONE = -1,
  thing = i => THINGS.indexOf(STEPS[i]?.thing);
/** The camera of each step: pitch, height of the ground and distance; first on a wide screen, then on a phone. */
const CAMERAS = [
  [
    [15, -0.5, 5],
    [15, -0.46, 6.1],
  ],
  [
    [14, -0.66, 5.6],
    [13, -0.95, 7.8],
  ],
  [
    [19, -0.6, 5.4],
    [20, -0.5, 6.4],
  ],
  [
    [19, -0.6, 5.4],
    [20, -0.5, 6.4],
  ],
  [
    [19, -0.6, 5.4],
    [20, -0.5, 6.4],
  ],
  [
    [16, -0.42, 4.7],
    [17, -0.36, 6],
  ],
  [
    [17, -0.66, 5.5],
    [18, -0.56, 6.7],
  ],
  [
    [19, -0.58, 5.2],
    [19, -0.52, 6.3],
  ],
  [
    [15, -0.87, 6.4],
    [14, -0.76, 7.3],
  ],
  [
    [13, -0.84, 6.2],
    [12, -0.7, 6.7],
  ],
  [
    [8, -0.3, 1.9],
    [8, -0.32, 2],
  ],
  [
    [8, -0.3, 1.9],
    [8, -0.32, 2],
  ],
  [
    [14, -0.64, 5.3],
    [13, -0.62, 6.4],
  ],
];

/**
 * Puts the show on the page and returns what is needed to move it and to take it away.
 * `ui`: the elements of the words. `start`: the step to begin with, or null to follow the scroll.
 * `onStep` is told every new step, and `onReshape` that the screen went from tall to wide or the other way round.
 * `asleep`: it only draws when it is asked to, without its words. That is how the home page shows it before it is entered.
 * Null when the browser cannot draw it.
 * @param {Record<"root" | "track" | "visible" | "top" | "ask" | "not" | "count" | "write" | "tip", HTMLElement>} ui
 * @param {{ start?: number | null, asleep?: boolean, onStep: (step: number) => void, onReshape: (step: number) => void }} options
 */
export function mount(ui, { start = null, asleep = false, onStep, onReshape }) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    gone = new AbortController(),
    timers = new Set();
  const listen = (type, f, passive) => addEventListener(type, f, { signal: gone.signal, passive }),
    later = (f, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        f();
      }, ms);
      timers.add(id);
    };
  const canvas = document.createElement("canvas");
  canvas.className = "jr-canvas";
  ui.root.prepend(canvas);
  // the screen as it is with the bars of a mobile browser hidden, and how much of it can be seen when they show: everything has to fit there
  const whole = () => canvas.getBoundingClientRect(),
    tall = () => {
      const r = whole();
      return r.width / r.height < 0.8;
    },
    fit = clamp(ui.visible.offsetHeight / whole().height, 0.7, 1);
  let screenful = innerHeight;
  const measure = () => {
    screenful = ui.track.offsetHeight / (POSITIONS[LAST] + 1);
  };
  measure();
  const N = STEPS.length,
    other = changes,
    toP = y => stepAt(y / screenful),
    toY = i => POSITIONS[i] * screenful;

  const phone = tall(),
    PER = phone ? 3 : 1,
    DAYS = Math.ceil(TODAY / PER),
    KIDI = DAYS,
    GHOSTI = DAYS + 1,
    CASES = 40,
    CARRY = DAYS + 2 + CASES,
    RING = phone ? { rx: 0.74, rz: 0.84, n: 24 } : { rx: 1.66, rz: 0.98, n: 40 },
    HOSTS = CARRY + RING.n,
    ALL = HOSTS + 4,
    H = phone ? 0.17 : 0.19;
  const stage = createStage(
    canvas,
    [reel, laptop, car, coach, desk, lions, globe, board].map(f => () => f(phone)),
    { people: ALL, unit: H, ring: RING },
  );
  if (!stage) {
    gone.abort();
    canvas.remove();
    return null;
  }
  let dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => {
    const r = canvas.getBoundingClientRect();
    stage.resize(r.width, r.height, dpr);
  };
  size();
  listen("resize", () => {
    measure();
    size();
    if (tall() !== phone) onReshape(scene);
  });

  // ---------- who they are
  const c = new Crowd(ALL, H),
    day = i => Math.min(TODAY, i * PER + 1),
    rnd = (i, k = 0) => {
      const x = Math.sin(i * 12.9898 + k * 78.233 + 4.1) * 43758.5453;
      return x - Math.floor(x);
    };
  /** What he wore that day. The season and the city decide the clothes, and chance the colours, so that no two neighbours match. */
  const TOPS = [
      C.red,
      C.yellow,
      C.green,
      C.pink,
      C.sky,
      C.cream,
      C.red,
      C.yellow,
      C.sky,
      C.green,
      C.purple,
      C.orange,
      C.mint,
      C.cream,
      C.pink,
      C.red,
    ],
    LEGS = [C.denim, C.denim, C.cream, C.grey, C.brown, C.wine, C.purple, C.green, C.denim, C.yellow],
    HATS = [C.red, C.yellow, C.sky, C.cream, C.green, C.pink, C.red, C.yellow, C.purple, C.orange],
    any = (l, i, k) => l[Math.floor(rnd(i, k) * l.length)];
  const outfit = i => {
    const d = day(i),
      w = place(d),
      m = new Date(LEFT_HOME + (d - 1) * 864e5).getUTCMonth(),
      south = w === "Granada" || w === "Madrid",
      warm = [0, 0, 0.1, 0.3, 0.6, 0.95, 1, 1, 0.8, 0.35, 0.05, 0][m] * (south ? 1 : 0.8),
      cold = [1, 1, 0.6, 0.25, 0, 0, 0, 0, 0.05, 0.3, 0.7, 1][m] * (south ? 0.7 : 1),
      r = k => rnd(i, k);
    const top = any(TOPS, i, 21),
      pick = (l, k) => {
        for (let j = 0; j < 6; j++) {
          const x = any(l, i, k + j * 0.37);
          if (x !== top) return x;
        }
        return C.cream;
      },
      tee = r(22) < warm ? 1 : 0,
      h = r(23),
      work = w === "Munich" || w === "Madrid",
      e = r(4);
    return dress({
      top,
      legs: pick(LEGS, 24),
      tee,
      shorts: tee && r(25) < 0.62 ? 1 : 0,
      stripes: r(26) < 0.2 ? 1 : 0,
      bag: pick(HATS, 27),
      cap: pick(HATS, 28),
      hat:
        h < cold * 0.66
          ? BEANIE
          : h < cold * 0.66 + (1 - warm) * 0.13
            ? HOOD
            : h < cold * 0.66 + (1 - warm) * 0.13 + 0.3 + warm * 0.26
              ? CAP
              : h > (work ? 0.84 : 0.93)
                ? PHONES
                : 0,
      carry: work ? (e < 0.3 ? LAPTOP : e < 0.5 ? BAG : 0) : e < 0.42 ? BAG : 0,
    });
  };
  const HIM = carry => dress({ top: C.blue, legs: C.cream, bag: carry === SUITCASE ? C.yellow : C.red, carry }),
    BIG = 1.22;
  for (let i = 0; i < DAYS; i++) {
    c.size[i] = mix(0.9, 1, clamp(day(i) / 1500)) * (0.97 + 0.06 * rnd(i, 3));
    c.look[i] = outfit(i);
  }
  const LOOK = c.look.slice();
  c.kind[KIDI] = KID;
  c.look[KIDI] = HIM(BAG);
  c.size[KIDI] = BIG;
  c.kind[GHOSTI] = GHOST;
  for (let i = DAYS + 2; i < CARRY; i++) c.kind[i] = CASE;
  for (let j = 0; j < RING.n; j++) {
    const i = CARRY + j;
    c.look[i] = give(outfit(Math.floor(rnd(j, 31) * DAYS)), 0);
    c.up[i] = c.tup[i] = 2;
  }
  // the family in St. Louis: two taller ones and two children
  [
    [C.green, C.brown, 1.16],
    [C.coral, C.denim, 1.1],
    [C.yellow, C.purple, 0.8],
    [C.pink, C.cream, 0.72],
  ].forEach(([top, legs, s], j) => {
    c.look[HOSTS + j] = dress({ top, legs, cap: C.wine, hat: j === 0 ? CAP : 0, stripes: j === 2 ? 1 : 0 });
    c.size[HOSTS + j] = s;
  });

  // ---------- where they stand: around the place where things happen, the oldest days nearest, like the rings of a tree
  const DIST = (phone ? 6.3 : 5.2) / fit,
    reach = (z, d = DIST) => ((d - z) * 0.268 * whole().width) / whole().height,
    KX = phone ? 0 : -0.66,
    KZ = phone ? 1.95 : 1.38,
    GAPX = phone ? 0 : 0.06,
    GAPW = phone ? 0.44 : 0.98,
    norm = (x, z) => Math.hypot(x / (RING.rx + 0.2), z / (RING.rz + 0.16));
  const SLOTS = (() => {
    let gap = H * 0.56,
      out = [];
    for (let tries = 0; tries < 60; tries++) {
      out = [];
      for (let z = -4.6, r = 0; z <= (phone ? 2.55 : 1.86); z += gap * 0.9, r++) {
        const w = reach(z) * (z > 0 ? 1.12 : 1.16),
          m = Math.max(2, Math.floor((2 * w) / gap));
        for (let j = 0; j < m; j++) {
          const x = -w + ((j + 0.5 + (r % 2 ? 0.25 : -0.25)) * 2 * w) / m + (rnd(r * 131 + j, 5) - 0.5) * gap * 0.5,
            q = z + (rnd(r * 131 + j, 6) - 0.5) * gap * 0.5;
          if (norm(x, q) < 1 || (q > 0 && Math.abs(x - GAPX) < GAPW + (rnd(r, 12) - 0.5) * 0.06 + (q - 1.4) * 0.12)) continue;
          out.push([x, q, norm(x, q) + rnd(r * 77 + j, 7) * 0.12]);
        }
      }
      if (out.length < DAYS) gap *= 0.98;
      else if (out.length > DAYS * 1.05) gap *= 1.015;
      else break;
    }
    out.sort((a, b) => a[2] - b[2]);
    while (out.length < DAYS) out.push(out[out.length - 7]);
    return out;
  })();
  const face = (x, z, X, Z) => Math.atan2(X - x, Z - z),
    every = f => {
      for (let i = 0; i < DAYS; i++) f(i, day(i));
    };
  const gazes = Float32Array.from({ length: DAYS }, (_, i) => {
    const [x, z] = SLOTS[i];
    return rnd(i, 7) < (z > 0.6 ? 0.42 : 0.8)
      ? face(x, z, 0, -0.1) + (rnd(i, 8) - 0.5) * 0.7
      : (rnd(i, 8) - 0.5) * (z > 0.6 ? 2 : 4);
  });

  let scene = -1,
    clock = 0,
    since = 0,
    shown = TODAY,
    crew = new Map(),
    crewOf = -1,
    out = false,
    first = true;
  const leave = new Float32Array(DAYS).fill(1e9),
    kid = { x: KX, z: KZ };
  const hide = i => {
      c.tal[i] = 0;
    },
    reset = i => {
      c.hop[i] = c.tup[i] = c.pose[i] = 0;
      c.look[i] = LOOK[i];
      leave[i] = 1e9;
    };
  /** All the days up to one of them around the stage. The rest go. */
  function around(L, slow = 0) {
    every((i, d) => {
      if (crew.has(i)) return;
      const [x, z] = SLOTS[i];
      if (d > L) {
        if (c.tal[i] === 0 || leave[i] < 1e8) return;
        reset(i);
        const k = 1.35 + rnd(i, 3) * 0.3;
        c.send(i, x * k, 0, z > 0.4 ? z + 0.5 : z * k, 0, rnd(i, 9) * 0.7, 1.6);
        leave[i] = clock + 0.5 + rnd(i, 9) * 1.1;
        return;
      }
      if (c.tal[i] === 1 && leave[i] > 1e8 && Math.hypot(c.tx[i] - x, c.tz[i] - z) < 0.01 && !c.pose[i]) {
        c.rh[i] = gazes[i];
        return;
      }
      reset(i);
      const w = slow ? 0.2 + slow * (i / DAYS) ** 0.8 + rnd(i, 9) * 0.3 : rnd(i, 9) * 0.7;
      if (c.al[i] < 0.05) {
        c.jump(i, first ? x : x * 1.12 + (rnd(i, 4) - 0.5) * 0.2, 0, first ? z : z > 0.4 ? z + 0.25 : z * 1.12 - 0.1);
        if (first) c.rh[i] = c.th[i] = gazes[i];
      }
      c.send(i, x, 0, z, gazes[i], first ? 0 : w, 1.7);
      c.tal[i] = slow ? 0 : 1;
      if (slow) c.wait[i] = w;
      if (first) c.al[i] = 1;
      late[i] = slow ? 1 : 0;
    });
  }
  const late = new Uint8Array(DAYS);

  // ---------- what they do in each place
  const pick = (n, a, b, k = 1) => {
    const lo = Math.ceil((a - 1) / PER),
      hi = Math.min(DAYS - 1, Math.floor((b - 1) / PER)),
      l = Array.from({ length: Math.max(0, hi - lo + 1) }, (_, j) => lo + j);
    return l.sort((x, y) => rnd(x, 40 + k) - rnd(y, 40 + k)).slice(0, n);
  };
  /** Sends one of the crew to a place of the object. o: heading, pose, hands up, wait; sit: it is there from the start. */
  const put = (i, p, o = {}) => {
    const y = p[1] - (o.pose === 1 && o.edge ? H * 0.23 : 0);
    reset(i);
    c.tdim[i] = 1;
    c.pose[i] = o.pose || 0;
    c.tup[i] = o.up || 0;
    if (o.look != null) c.look[i] = o.look;
    crew.set(i, { ...o, p });
    if (o.sit || first) {
      c.jump(i, p[0], y, p[2]);
      c.rh[i] = c.th[i] = o.way || 0;
      if (first) c.al[i] = 1;
    } else {
      if (c.al[i] < 0.05) {
        const a = rnd(i, 13) * PI * 2;
        c.jump(i, Math.sin(a) * RING.rx, 0, Math.cos(a) * RING.rz);
      }
      c.send(i, p[0], y, p[2], o.way || 0, o.wait ?? rnd(i, 9) * 0.6, o.s || 1.6);
    }
    c.tal[i] = 1;
  };
  const L = k => stage.local(k);
  const rooms = () => {
    const l = L(REEL),
      o = [];
    spots(phone).forEach(([x, z, r], m) => {
      const up = phone && r ? LIFT : 0;
      FLOORS.forEach((f, q) =>
        [
          [-0.78, -0.2],
          [-0.2, -0.42],
          [0.42, -0.3],
          [0.82, 0.1],
          [0.1, 0.12],
        ]
          .slice(0, phone ? 4 : 5)
          .forEach(([a, b], j) => o.push([l.at(x + a, b, z + up + f), (rnd(m * 9 + q * 5 + j, 2) - 0.5) * 1.8, m])),
      );
    });
    return o;
  };
  let beat = 0,
    told = 0,
    visit = [],
    work = [],
    drops = [],
    hops = [],
    pushers = [],
    stop = -1;
  const keyAt = () => {
    const l = L(LAP),
      s = keys(phone).map(([x, y, z], j) => ({ p: l.at(x, y, z + 0.2), j })),
      [w, d] = LID(phone),
      o = [];
    for (let k = 0, n = phone ? 5 : 9; k < n; k++)
      o.push({ p: l.at(-w / 2 + ((k + 0.7) * w) / (n + 0.4), -d / 2 - 0.05, 0.45), edge: 1 });
    return [...s, ...o];
  };
  const atWork = (wait = 0) => {
    const l = L(LAP),
      at = keyAt(),
      f = l.way(0, 1);
    work.forEach((i, j) => {
      const q = at[j];
      if (!q) return;
      put(
        i,
        q.p,
        q.edge
          ? {
              pose: 1,
              edge: 1,
              way: l.way(0, -1) + (rnd(i, 6) - 0.5) * 0.5,
              look: give(LOOK[i], j % 2 ? LAPTOP : 0),
              wait: wait + rnd(i, 9) * 0.5,
            }
          : {
              key: q.j,
              way: (rnd(i, 7) < 0.5 ? f : l.way(0, -1)) + (rnd(i, 6) - 0.5) * 0.8,
              look: give(LOOK[i], 0),
              wait: wait + rnd(i, 9) * 0.5,
            },
      );
    });
  };
  const munich = () => {
    if (!work.length) work = pick(keyAt().length, MUNICH, MADRID - 1, 3);
  };
  /** A queue with suitcases, in front of the laptop. */
  const queue = () => {
    const w = phone ? 0.62 : 1.3,
      rowsN = phone ? 2 : 2,
      per = Math.ceil(work.length / rowsN);
    work.forEach((i, j) => {
      const r = Math.floor(j / per),
        q = j % per,
        x = mix(-w, w, (r ? per - 1 - q : q) / (per - 1)) * (phone ? 0.95 : 1),
        z = (phone ? 0.78 : 0.95) - r * (phone ? 0.13 : 0.14);
      put(i, [x, 0, z], { way: r ? -PI / 2 : PI / 2, look: give(LOOK[i], SUITCASE), wait: rnd(i, 9) * 0.6, s: 1.3 });
    });
  };
  const back = () => {
    let k = DAYS + 2;
    const at = keyAt(),
      l = L(LAP);
    work.forEach((i, j) => {
      const w = 0.35 + (j ? 0.45 + rnd(i, 9) * 0.9 : 0),
        s = k++;
      if (s < CARRY) {
        c.jump(s, c.x[i] + H * 0.16, 0, c.z[i] + 0.01);
        c.look[s] = c.look[i];
        c.th[s] = c.rh[s] = rnd(i, 5) * 3;
        c.al[s] = -w * 4;
        c.tal[s] = 1;
      }
      drops.push([clock + w, i, at[j], l]);
    });
  };
  const CREW = {
    // the reel turns because somebody runs in the wheel
    0: () => {
      if (phone) return;
      const l = L(REEL),
        [i] = pick(1, MADRID, TODAY, 1);
      put(i, l.at(WHEEL.x, 0, WHEEL.z - WHEEL.r + 0.12), { run: 1, way: l.way(1, 0), look: give(LOOK[i], 0) });
    },
    // four companies with people at work, and some who go from one to the next
    1: () => {
      CREW[0]();
      const rs = rooms(),
        all = pick(rs.length + (phone ? 7 : 12), MADRID, TODAY - 5, 2).filter(i => !crew.has(i));
      rs.forEach(
        ([p, way], j) =>
          all[j] != null &&
          put(all[j], p, {
            way,
            sit: 1,
            look: j % 3 ? give(LOOK[all[j]], 0) : give(LOOK[all[j]], LAPTOP),
            hop: rnd(j, 3) < 0.16 ? 0.5 : 0,
          }),
      );
      visit = all.slice(rs.length);
      stop = -1;
    },
    2: () => {
      munich();
      beat = open[LAP] > 0.6 ? 2 : 0;
      told = clock;
      if (beat) {
        atWork();
        return;
      }
      const l = L(LAP),
        [w, d] = LID(phone),
        n = phone ? 8 : 12;
      pushers = work.slice(0, n);
      pushers.forEach((i, j) =>
        put(i, l.at(-w / 2 + ((j + 0.5) * w) / n, -d / 2 - 0.3, 0), {
          way: l.way(0, 1),
          look: give(LOOK[i], 0),
          up: 2,
          s: 1.1,
          wait: rnd(i, 9) * 0.3,
        }),
      );
    },
    3: () => {
      munich();
      atWork();
      beat = 0;
      told = clock;
    },
    4: from => {
      munich();
      if (from !== 3) {
        atWork();
        beat = 9;
        return;
      }
      if (beat === 0) {
        queue();
        told = clock;
      }
      beat = 2;
    },
    5: () => {
      const l = L(CAR),
        [a, b] = pick(2, HOME, MUNICH - 1, 5);
      [a, b].forEach((i, j) =>
        put(i, l.at(...SIT[j]), {
          pose: 1,
          sit: 1,
          way: l.way(1, 0),
          look: dress({ top: j ? C.red : C.green, legs: C.denim, hat: j ? CAP : 0, cap: C.cream }),
        }),
      );
      every(i => {
        if (c.tal[i] && !crew.has(i) && rnd(i, 14) < 0.12) {
          c.tup[i] = 1;
          c.rh[i] = face(c.x[i], c.z[i], 0, 0);
        }
      });
    },
    6: () => {
      const l = L(COACH),
        w = l.way(-1, 0),
        who = pick(SEATS.length + 1, BRNO, HOME - 1, 6);
      SEATS.forEach((p, j) =>
        put(who[j], l.at(...p), { pose: j === (phone ? 2 : 4) ? 1 : 2, sit: 1, way: w, look: give(LOOK[who[j]], 0) }),
      );
      put(who[SEATS.length], l.at(...DRIVER), {
        pose: 1,
        sit: 1,
        way: w,
        look: dress({ top: C.cream, legs: C.denim, hat: CAP, cap: C.green }),
      });
    },
    7: () => {
      const l = L(DESK),
        all = places(phone),
        who = pick(all.length + 2, GRANADA, BRNO - 1, 7),
        f = l.way(0, -1);
      all.forEach((p, j) =>
        put(who[j], l.at(...p), {
          pose: 3,
          way: f + (rnd(j, 5) - 0.5) * 1.5,
          look: give(LOOK[who[j]], rnd(j, 6) < 0.5 ? LAPTOP : 0),
        }),
      );
      tops(phone).forEach((p, j) =>
        put(who[all.length + j], l.at(p[0], p[1] - 0.95, p[2]), {
          pose: 1,
          edge: 1,
          way: f,
          look: give(LOOK[who[all.length + j]], LAPTOP),
        }),
      );
    },
    8: () => {
      const l = L(LIONS),
        [, fy, z] = FOUNT(phone),
        o = [];
      for (let k = 0; k < 15; k++) {
        const a = (k / 15) * PI * 2,
          r = 2.35;
        if (Math.abs(r * Math.sin(a)) < 3.3) o.push([[r * Math.sin(a), fy + r * Math.cos(a) * 0.82, z], 0]);
      }
      for (const [x, y] of [
        [-2.2, 1.8],
        [-0.9, 2],
        [1, 1.9],
        [2.1, 1.3],
        [-1.9, -0.4],
        [1.8, -0.7],
        [-0.9, -1.4],
        [1, -1.7],
        [0.2, 1.5],
        [-2.2, 0.7],
        [2, 0.4],
        [-1.4, 0.9],
      ])
        o.push([[x, y, z], 1]);
      const edge = -(phone ? 4.1 : 4.6) - 1.86;
      for (let k = 0; k < 8; k++) if (k !== 3 && k !== 4) o.push([[-2.9 + k * 0.83, edge, z], 2]);
      pick(o.length, GRANADA, DEGREES, 8).forEach((i, j) => {
        const [p, q] = o[j];
        put(
          i,
          l.at(...p),
          q === 2 ? { pose: 1, edge: 1, way: l.way(0, -1) } : { way: l.way(-p[0], fy - p[1]) + (q ? rnd(j, 4) * 5 : 0) },
        );
      });
    },
    // a year of days, one behind the other, from Granada to the door of a family
    9: () => {
      const n = phone ? 9 : 13;
      pick(n, 1, GRANADA - 1, 9).forEach((i, j) =>
        put(i, L(GLOBE).at(...trip(j / n)), { sit: 1, trip: j / n, look: give(LOOK[i], SUITCASE) }),
      );
      const l = L(GLOBE);
      [
        [30, -76.5],
        [31.5, -71.5],
        [27, -79],
        [26.5, -73.5],
      ].forEach(([la, lo], j) => {
        const i = HOSTS + j;
        c.jump(i, ...l.at(...ground(la, lo)));
        c.th[i] = c.rh[i] = l.way(1, -0.7);
        c.tup[i] = j < 2 ? 1 : 2;
        c.hop[i] = j > 1 ? 0.8 : 0;
        c.tal[i] = 1;
      });
    },
  };
  /** The object is about to be taken to pieces: those who are on it go down and run to take one. */
  function off(T) {
    let j = 0;
    for (const [i] of crew) {
      const [x, z] = stage.run(j++ % RING.n, T);
      reset(i);
      c.send(i, x, 0, z, 0, 0, 0.7);
      leave[i] = clock + 0.3 + rnd(i, 3) * 0.25;
    }
    crew.clear();
    crewOf = -1;
    for (let i = DAYS + 2; i < CARRY; i++) hide(i);
    for (let j = 0; j < 4; j++) hide(HOSTS + j);
    drops = [];
    hops = [];
    visit = [];
  }

  const open = new Float32Array(8),
    target = k => (k === LAP && scene === 2 && beat < 1 ? 0 : thing(scene) === k ? +!!STEPS[scene].open : open[k]);
  let cheer = 0,
    came = -1;
  function enter(s) {
    came = scene;
    scene = s;
    since = clock;
    hot = -1;
    const S = STEPS[s];
    cheer = 0;
    if ((s === 10 && came === 11) || (s === 11 && came === 10)) return;
    if (thing(s) === NONE) {
      if (crew.size) off(0.5);
      for (let j = 0; j < 4; j++) hide(HOSTS + j);
      alone();
      return;
    }
    around(S.day, s === N - 1 && came >= 0 ? 3.1 : 0);
    if (s < N - 1) {
      kid.x = KX;
      kid.z = KZ;
    } else {
      kid.x = phone ? -0.24 : -0.3;
      kid.z = KZ;
      c.jump(GHOSTI, phone ? -0.04 : 0.1, 0, KZ);
      c.rh[GHOSTI] = c.th[GHOSTI] = 0;
      c.al[GHOSTI] = 0;
    }
    hide(GHOSTI);
    // he walks in, unless he has just fallen here from the home page
    if (first) c.jump(KIDI, asleep ? kid.x : phone ? 0.3 : 1.3, 0, asleep ? kid.z : KZ + 0.1);
    c.send(KIDI, kid.x, 0, kid.z, 0.1, first ? 0.4 : 0.15, first ? 1.8 : 1.5);
    c.look[KIDI] = HIM(BAG);
    c.tal[KIDI] = 1;
  }
  function alone() {
    every(i => {
      if (crew.has(i)) return;
      if (!c.tal[i]) return;
      reset(i);
      const l = 1.5 * (1 - i / DAYS),
        [x, z] = SLOTS[i];
      c.send(i, x * 1.3, 0, z > 0.4 ? z + 0.7 : z - 1.4, PI, l * 0.8, 1.8);
      leave[i] = clock + 0.3 + l;
    });
    kid.x = 0;
    kid.z = 0;
    c.send(KIDI, 0, 0, 0, 0.18, 0.3, 2.2);
    c.look[KIDI] = HIM(SUITCASE);
    c.tal[KIDI] = 1;
    hide(GHOSTI);
  }

  /** T: how far the change is (0 when there is none). */
  function live(dt, T, speed, t) {
    clock += dt;
    const s = clock - since,
      k = thing(scene),
      set = T < 0.012 || T > 0.988;
    if (!set && !out) {
      out = true;
      off(T);
    }
    if (set) out = false;
    if (set && crewOf !== scene && k !== NONE) {
      const from = crewOf,
        old = [...crew.keys()];
      crewOf = scene;
      crew = new Map();
      if (scene !== 9) for (let j = 0; j < 4; j++) hide(HOSTS + j);
      if (scene !== 4) for (let i = DAYS + 2; i < CARRY; i++) hide(i);
      if (scene !== 2) work = scene === 3 || scene === 4 ? work : [];
      CREW[scene]?.(from);
      for (const i of old) if (!crew.has(i)) c.tal[i] = 1;
      around(STEPS[scene].day, scene === N - 1 && s < 3.4 ? 3.1 : 0);
    }
    if (set) for (let j = 0; j < 8; j++) if (j === k) open[j] += clamp(target(j) - open[j], -dt / 1.1, dt / 1.5);
    if (scene === 2 && crewOf === 2) {
      if (beat === 0 && clock > told + 1.15) beat = 1;
      if (beat === 1 && open[LAP] > 0.62) {
        beat = 2;
        atWork();
      }
    }
    if (scene === 3 && crewOf === 3 && beat === 0 && clock > told + 2.6) {
      beat = 1;
      told = clock;
      queue();
    }
    if (scene === 4 && crewOf === 4 && beat === 2 && clock > told + 1.8) {
      beat = 3;
      back();
    }
    drops = drops.filter(([at, i, q, l]) => {
      if (clock < at) return true;
      put(
        i,
        q.p,
        q.edge
          ? { pose: 1, edge: 1, way: l.way(0, -1), wait: 0, look: give(LOOK[i], 0) }
          : { key: q.j, way: l.way(0, 1) + (rnd(i, 6) - 0.5) * 2.4, wait: 0, look: give(LOOK[i], 0) },
      );
      c.tup[i] = rnd(i, 4) < 0.4 ? 2 : 0;
      hops.push([clock + 1.5 + rnd(i, 2), i]);
      return false;
    });
    hops = hops.filter(([at, i]) => {
      if (clock < at) return true;
      c.tup[i] = 0;
      return false;
    });
    // the group that visits one company after another
    if (scene === 1 && crewOf === 1 && open[REEL] > 0.7) {
      const m = Math.floor(clock / 2.7) % (phone ? 2 : 4);
      if (m !== stop) {
        stop = m;
        const l = L(REEL),
          x = spots(phone)[phone ? 2 + m : m][0];
        visit.forEach((i, j) =>
          put(i, l.at(x - 0.75 + (j % 4) * 0.5 + rnd(i, 2) * 0.15, -MD / 2 - 0.75 - Math.floor(j / 4) * 0.36, 0), {
            way: l.way(0, 1) + (rnd(i, 5) - 0.5) * 0.9,
            look: give(LOOK[i], j % 2 ? LAPTOP : BAG),
            wait: rnd(i, 9) * 0.5,
            s: 1.1,
            up: j === 0 ? 1 : 0,
          }),
        );
      }
    }
    every(i => {
      if (clock > leave[i]) {
        c.tal[i] = 0;
      }
      if (late[i] && c.wait[i] <= 0.02) {
        late[i] = 0;
        c.tal[i] = 1;
      }
    });
    if (scene === N - 1 && s > 3.6) {
      c.tal[GHOSTI] = 1;
      if (!cheer) {
        cheer = 1;
        every(i => {
          if (rnd(i, 6) < 0.16) {
            c.hop[i] = 0.8;
            c.tup[i] = 2;
          }
        });
      }
    }
    const deep = set ? 1 : 0.42;
    every(i => {
      if (!crew.has(i)) c.tdim[i] = scene > 9 && scene < 12 ? 1 : (c.z[i] > 0.7 ? 1 : 0.66) * deep;
    });
    c.step(dt);
    c.aside(c.x[KIDI], c.z[KIDI], H * 0.75, KIDI, 0.25);
    for (const [i, o] of crew) {
      if (o.trip != null) {
        const u = (o.trip + t * 0.028) % 1,
          p = L(GLOBE).at(...trip(u));
        c.x[i] = c.tx[i] = p[0];
        c.y[i] = c.ty[i] = p[1];
        c.z[i] = c.tz[i] = p[2];
        c.th[i] = c.rh[i] = L(GLOBE).way(-1, 0.1);
        c.amp[i] = 0.85;
        c.run[i] = 0;
        c.ph[i] = u * 34;
        c.al[i] = Math.min(c.al[i], soft(Math.min(u, 1 - u), 0, 0.05));
        continue;
      }
      const near = Math.hypot(c.tx[i] - c.x[i], c.tz[i] - c.z[i]) < H * 0.3;
      if (!near) continue;
      if (o.run) {
        c.amp[i] = 1;
        c.run[i] = 0.8;
        c.ph[i] = t * 13;
        c.th[i] = o.way;
      }
      if (o.key != null) c.y[i] = c.ty[i] + press(o.key, t) * H * 0.6;
      if (o.hop) c.hop[i] = o.hop;
    }
    // those who carry the pieces
    const A = trans.a >= 0 ? soft(T, 0.015, 0.08) : soft(T, 0.42, 0.47),
      B = trans.b >= 0 ? 1 - soft(T, 0.93, 0.985) : 1 - soft(T, 0.56, 0.64),
      al = set ? 0 : Math.min(A, B),
      way = speed < 0 ? -1 : 1,
      v = Math.abs(speed) * 3.3;
    for (let j = 0; j < RING.n; j++) {
      const i = CARRY + j;
      c.tal[i] = c.al[i] = al;
      if (al <= 0) continue;
      const [x, z, a] = stage.run(j, T);
      c.x[i] = c.tx[i] = x;
      c.z[i] = c.tz[i] = z;
      c.y[i] = c.ty[i] = 0;
      const h = Math.atan2(Math.cos(a) * RING.rx * way, -Math.sin(a) * RING.rz * way);
      if (v > 0.02) c.th[i] = c.rh[i] = h;
      c.amp[i] += (clamp(v * 4) - c.amp[i]) * Math.min(1, dt * 10);
      c.run[i] += (clamp(v * 1.4 - 0.15) - c.run[i]) * Math.min(1, dt * 8);
      c.ph[i] = ((way * a * (RING.rx + RING.rz)) / 2 / H / 1.12) * PI + j;
      c.wait[i] = 0;
    }
    // the count follows those who are there
    let n = 1;
    if (scene === N - 1) n = Math.max(1, Math.round(TODAY * clamp((s - 0.25) / 3.4) ** 1.25));
    else if (scene > 9) n = Math.max(1, Math.round(mix(Math.min(shown, GRANADA), 1, clamp((s - 0.2) / 1.8))));
    else n = mix(shown, STEPS[scene].day, 1 - Math.exp(-dt * 2.6));
    if (scene < 10 && Math.abs(n - STEPS[scene].day) < 3) n = STEPS[scene].day;
    if (first) n = TODAY;
    shown = n;
    asked = Math.hypot(c.x[KIDI] - kid.x, c.z[KIDI] - kid.z) < H * 0.7 && (set || Math.abs(T - 0.5) > 0.36);
    first = false;
  }
  let asked = false,
    trans = { a: 0, b: 0 };

  // ---------- words
  const { top, ask, not, count, write, tip } = ui;
  not.innerHTML = hand(STEPS.find(s => s.answer).answer);
  ask.classList.toggle("side", !phone);
  /** How to go on: next to the question of the step, or next to him where there is none. */
  const hint = s => {
    const words = hintFor(s, matchMedia("(pointer: coarse)").matches);
    return `<span class="jr-hint">${hand(phone && !s ? words.replace("|", " ") : words)}${hand("↓")}</span>`;
  };
  let asks = -1;
  let words = -1;
  const say = s => {
    if (s === words) return;
    words = s;
    onStep(s);
    top.classList.remove("on");
    later(() => {
      top.innerHTML =
        STEPS[s].text &&
        `<p>${STEPS[s].text
          .replace("~", phone ? "* *" : " ")
          .replace(
            /\{(\w+)\}(,?)/,
            (_, name, comma) => `<span class="jr-name"><span class="jr-logo ${name}">${LOGOS[name]}</span>${comma}</span>`,
          )
          .replace(
            /\*([^*]+)\*/g,
            (_, w) =>
              `<span class="jr-under">${w}<svg viewBox="0 0 200 16" preserveAspectRatio="none"><path d="M4 9c60-6 130 6 192-3"/></svg></span>`,
          )}</p>`;
      void top.offsetWidth;
      top.classList.add("on");
    }, 170);
  };
  const go = i => {
    rest = 1e15;
    glide = { a: scrollY, b: toY(i), t: performance.now(), d: other(i - 1) ? 2900 : 1100 };
    if (calm) {
      scrollTo(0, toY(i));
      glide = null;
    }
  };
  ask.addEventListener("click", () => go(Math.min(LAST, scene + 1)), { signal: gone.signal });
  const stick = (el, x, y, z, dx = 0, half = 0) => {
    const p = stage.screen(x, y, z);
    if (p) {
      let X = p[0] + dx * p[2];
      if (half) X = clamp(X, half + 14, innerWidth - half - 14);
      el.style.transform = `translate(${X.toFixed(1)}px,${p[1].toFixed(1)}px)`;
    }
    return p;
  };

  const mouse = [0, 0],
    aim = [0, 0];
  let at_ = null,
    moved = 0;
  listen("pointermove", e => {
    if (e.pointerType === "mouse") {
      aim[0] = (e.clientX / innerWidth) * 2 - 1;
      aim[1] = (e.clientY / innerHeight) * 2 - 1;
      at_ = [e.clientX, e.clientY];
      moved = performance.now();
    }
  });
  listen("pointerdown", e => {
    if (e.pointerType !== "mouse") at_ = e.target.closest("button,a") ? null : [e.clientX, e.clientY];
    moved = performance.now();
  });
  listen(
    "scroll",
    () => {
      if (matchMedia("(pointer: coarse)").matches) at_ = null;
    },
    true,
  );
  let hot = -1,
    turnTo = 0;
  /** The nearest figure under the pointer raises a hand and says which day it is. */
  const hover = () => {
    let best = -1,
      near = 1e9;
    if (at_ && performance.now() - moved < 3200)
      for (let i = 0; i < DAYS; i++) {
        if (c.al[i] < 0.9) continue;
        const p = stage.screen(c.x[i], c.y[i] + H * 0.55, c.z[i]);
        if (!p) break;
        const h = H * p[2],
          dx = (p[0] - at_[0]) / (h * 0.24),
          dy = (p[1] - at_[1]) / (h * 0.58);
        if (dx * dx + dy * dy < 1 && p[3] < near) {
          near = p[3];
          best = i;
        }
      }
    if (hot >= 0 && hot !== best && c.tup[hot] === 1) {
      c.tup[hot] = 0;
      c.rh[hot] = turnTo;
    }
    if (best >= 0 && best !== hot) {
      turnTo = c.rh[best];
      if (!c.tup[best] && !crew.has(best)) {
        c.tup[best] = 1;
        c.rh[best] = 0;
      }
    }
    hot = best;
    tip.classList.toggle("on", hot >= 0);
    if (hot >= 0) {
      tip.innerHTML = `<span>Day ${num(day(hot))}, ${place(day(hot))}</span>`;
      stick(tip, c.x[hot], c.y[hot] + H * 1.45, c.z[hot]);
    }
  };

  const travel = p => {
    const i = Math.min(N - 2, Math.floor(p)),
      r = other(i) ? 0.1 : 0.22,
      f = clamp((p - i - r) / (1 - 2 * r));
    return i + (other(i) ? f : soft(f));
  };
  let lastT = 0;
  function at(p, dt, t) {
    const s = clamp(Math.round(p), 0, N - 1),
      v = travel(p),
      i = Math.min(N - 2, Math.floor(v)),
      f = v - i,
      a = thing(i),
      b = thing(i + 1),
      T = a === b ? 0 : f;
    if (s !== scene) enter(s);
    trans = { a, b };
    const speed = dt ? (T - lastT) / dt : 0;
    lastT = T;
    live(dt, T, Math.abs(speed) > 9 ? 0 : speed, t);
    const A = CAMERAS[i][phone ? 1 : 0],
      B = CAMERAS[i + 1][phone ? 1 : 0],
      e = soft(f),
      [pitch, g, dist] = A.map((v, k) => mix(v, B[k], e));
    stage.draw(
      { a, b: a === b ? NONE : b, T, open: open[a] || 0, openB: open[b] || 0, eye: { pitch, g, dist: dist / fit, up: 1 - fit } },
      t,
      mouse,
      c,
    );
    if (asleep) return;
    say(s);
    count.textContent = `Day ${num(Math.round(shown))}`;
    const S = STEPS[s],
      question = S.ask ?? "",
      on = s < N - 1 && asked && (s !== 4 || (beat > 2 && clock > told + 3));
    if (s < N - 1 && s !== asks) {
      asks = s;
      ask.innerHTML = (question && hand(phone ? question : question.replace("|", " "))) + hint(s);
      ask.setAttribute("aria-label", question.replace("|", " ") || "Go on");
      ask.style.setProperty("--u", question.length < 9 ? 1.3 : 1);
      ask.classList.toggle("first", !s);
      void ask.offsetWidth;
    }
    if (!on && document.activeElement === ask) ask.blur();
    ask.classList.toggle("on", on);
    ask.tabIndex = on ? 0 : -1;
    if (phone) {
      const over = H * BIG * 1.1,
        p = stick(ask, c.x[KIDI], over, c.z[KIDI], 0, question ? ask.firstElementChild.clientWidth / 2 : 0);
      if (p) ask.style.setProperty("--feet", `${(over * p[2]).toFixed(1)}px`);
    } else stick(ask, c.x[KIDI], H * BIG * 0.6, c.z[KIDI], H * 0.42);
    not.classList.toggle("on", !!S.answer);
    const wr = s === N - 1 && c.al[GHOSTI] > 0.5;
    write.classList.toggle("on", wr);
    write.tabIndex = wr ? 0 : -1;
    stick(write, c.x[GHOSTI], H * 0.5, c.z[GHOSTI], H * 0.42);
    hover();
  }
  let glide = null,
    rest = 0,
    held = false,
    way = 1;
  if (start !== null) scrollTo(0, toY(start));
  let p = toP(scrollY),
    seen = scrollY,
    last = performance.now(),
    t = 0,
    frame = 0;
  rest = last;

  const free = () => {
    glide = null;
    rest = performance.now();
  };
  listen("wheel", free, true);
  listen("keydown", e => {
    if (!["Enter", " "].includes(e.key) || e.target === document.body) free();
  });
  listen("pointerdown", e => {
    if (!e.target.closest("button,a")) free();
  });
  listen(
    "touchstart",
    () => {
      held = true;
      free();
    },
    true,
  );
  for (const k of ["touchend", "touchcancel"])
    listen(
      k,
      e => {
        held = e.touches.length > 0;
        rest = performance.now();
      },
      true,
    );
  /** When the hand stops between two steps, the page goes on to the next one by itself. */
  const settle = now => {
    if (glide) {
      const f = clamp((now - glide.t) / glide.d),
        e = f * f * (3 - 2 * f);
      scrollTo(0, glide.a + (glide.b - glide.a) * e);
      seen = scrollY;
      if (f === 1) {
        glide = null;
        rest = now;
      }
      return;
    }
    if (Math.abs(scrollY - seen) > 0.5) {
      way = Math.sign(scrollY - seen);
      seen = scrollY;
      rest = now;
      return;
    }
    if (held || now - rest < 170) return;
    const q = toP(scrollY),
      i = Math.floor(q),
      f = q - i;
    if (f < 0.03 || f > 0.97 || i > N - 2) return;
    const to = way > 0 ? (f > 0.1 ? i + 1 : i) : f < 0.9 ? i : i + 1;
    glide = { a: scrollY, b: toY(to), t: now, d: 350 + (other(i) ? 2700 : 900) * Math.abs(to - q) };
  };

  // a slow computer gets fewer pixels, not fewer frames
  const born = last;
  let frames = 0,
    mark = last,
    slow = 0;
  const watch = now => {
    frames++;
    if (now - mark < 1000) return;
    const fps = (frames * 1000) / (now - mark);
    frames = 0;
    mark = now;
    if (!document.hasFocus() || now - born < 2500) return;
    slow = fps < 48 ? slow + 1 : 0;
    if (slow > 1 && dpr > 1) {
      dpr = Math.max(1, dpr * 0.8);
      slow = 0;
      size();
    }
  };
  let built = 1;
  const next = () => {
    if (built < THINGS.length) {
      stage.build(built++);
      later(next, 120);
    }
  };
  const loop = now => {
    frame = requestAnimationFrame(loop);
    settle(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    const goal = toP(scrollY),
      e = 1 - Math.exp(-dt * (calm ? 60 : 8));
    p += (goal - p) * e;
    if (Math.abs(goal - p) < 1e-4) p = goal;
    for (const k of [0, 1]) mouse[k] += (aim[k] - mouse[k]) * (1 - Math.exp(-dt * 5));
    at(p, dt, t);
    watch(now);
  };
  const wake = () => {
    asleep = false;
    delete ui.root.dataset.asleep;
    last = rest = performance.now();
    seen = scrollY;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
    // the rest of the things are built while the first one is being looked at
    later(next, 900);
  };
  const sleep = () => {
    asleep = true;
    ui.root.dataset.asleep = "";
    cancelAnimationFrame(frame);
    words = -1;
    for (const el of [top, ask, not, write, tip]) el.classList.remove("on");
  };
  if (asleep) sleep();
  else wake();

  return {
    wake,
    sleep,
    /** While it is asleep: draws the next picture and tells where he stands in it and how tall he is, in pixels of the page. */
    paint(dt) {
      t += dt;
      at((p = 0), dt, t);
      const [x, y, unit] = stage.screen(c.x[KIDI], c.y[KIDI], c.z[KIDI]),
        { width, height } = whole();
      return { canvas, width, height, x, y, tall: H * BIG * unit };
    },
    /** Straight to a step, in the dark: the things in between are not shown. */
    jump(i) {
      ui.root.dataset.cut = "";
      later(() => {
        glide = null;
        scrollTo(0, toY(i));
        p = i;
        seen = scrollY;
        later(() => {
          delete ui.root.dataset.cut;
        }, 120);
      }, 260);
    },
    dispose() {
      gone.abort();
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      stage.gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      delete ui.root.dataset.cut;
      for (const el of [top, ask, not, write, tip]) el.classList.remove("on");
    },
  };
}
