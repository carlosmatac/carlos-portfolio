/*
 * The home page: one drop that does everything.
 * It falls in, says hi and throws a few little balls that wander about. The dot of the i is a little figure that pushes the apps by,
 * and past them the drop opens as his profile around the words about him. At the end he jumps into his own head: there he
 * becomes a drawing, the colour gets loose and what is inside is the Journey.
 *
 * Space: the screen is 2 units high, 0,0 in the middle. The row has six places: 0 is the hello, 1 to 5 the apps, and 6 is place 0
 * again, now with the ring. `pos` is the place in the middle of the screen.
 *
 * A project that is open can be scrolled down: `inside.deep` is the part in the middle. The screen stays, what is on it changes (reel.js) and
 * with it its shape. The page (MetalProject.tsx) has the words and leaves empty places, `.mt-ball`, where the balls are drawn.
 *
 * What it is made of can change (matter.js): `worn` is the material of now and `was` the one it is taking over, while the wave goes by.
 * It is born of soft plastic, with the covers in their colours. In metal everything is cold silver and the colour only comes out where it is touched.
 */
import { APP, APP_VERT, BOX, BOY, GRAIN, HEAT, LIGHT, METAL, PAGE, SHADE, WINDOW, WORD, WORD_VERT } from "./shaders";
import { joints } from "./figure";
import { toolbox } from "./gl";
import { DYES, lightOf, MATTERS, matterOf } from "./matter";
import { outline } from "./outline";
import { reel, warm } from "./reel";
import { ears } from "./voice";
import { ORB } from "./orb";
import { inflate } from "./word";

const SLOTS = 6, ABOUT = 6;
/** What the wheel has to turn at the ring to go on to the Journey: one notch of a mouse is 100. */
const NOTCH = 90;
/** How far the words of a part move while the next one comes. metal.css does the same with the ones of the page. */
const LIFT = 0.44;
/** The fall into the Journey, in seconds: he lands inside his own head, the colour gets loose, we step back to see it all and go in after him. */
const JUMP = 0.08, LAND = 0.76, BACK = 1.02, ENTER = 1.66, END = 2.8;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const near = (now, to, speed, dt) => to + (now - to) * Math.exp(-speed * dt);
const wrap = (v, n) => ((v % n) + n) % n;
/** The balls that wander about: their size, how near they are (the row pulls the near ones more) and where they are if they were already here. */
const BALLS = [[0.056, 0.5, -0.62, 0.62], [0.034, 0.3, 0.55, 0.66], [0.045, 0.42, 0.84, -0.56], [0.025, 0.22, -0.28, 0.72], [0.031, 0.34, -0.88, -0.62]];
/** Of plastic, the balls that are not chosen are pale. */
const QUIET = DYES.of("#d3d8e2");
/** Out of a jump with a little spring. */
const spring = k => 1 - Math.exp(-6 * k) * Math.cos(9 * k);

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ apps: { id: string, word: string[], dyes: [string, string], loop: string, film?: string, parts: { title: string[], show: import("@/content/apps").Show[] }[] }[], family: string, intro: boolean, start: number, still: boolean, climb: boolean, matter: string | null,
 *   story: () => { paint: (seconds: number) => { canvas: HTMLCanvasElement, width: number, height: number, x: number, y: number, tall: number } } | null,
 *   onPlace: (place: number) => void, onOpen: (app: number | null) => void, onPart: (part: number) => void,
 *   onFilm: (state: "silent" | "playing" | "paused" | "failed") => void, onTouch: () => void, onReady: () => void, onFall: () => void, onMatter: (matter: { id: string }) => void,
 *   onFrame: (frame: { place: number, pos: number, open: number, falling: number, about: number, dark: number, hello: number, ready: number, words: number, ring: number, deep: number }) => void }} options
 */
export function mount(canvas, options) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const { apps, still } = options, kit = toolbox(gl), { bind } = kit;
  const float = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const P = {
    heat: kit.program(HEAT), shade: kit.program(SHADE), page: kit.program(PAGE), light: kit.program(LIGHT), grain: kit.program(GRAIN), box: kit.program(BOX), orb: kit.program(ORB),
  };
  const heatOf = () => (float ? kit.surface(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT) : kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE));
  let heat = heatOf(), heatNext = heatOf();
  const row = kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), light = kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
  light.fit(32, 18);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // ---- what everything is made of
  const made = MATTERS.map(() => null), grain = kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
  const lost = new Set(), after = i => { do i = (i + 1) % MATTERS.length; while (lost.has(i)); return i; };
  const PIECES = { app: [APP, APP_VERT], metal: [METAL], word: [WORD, WORD_VERT], boy: [BOY], window: [WINDOW] };
  const make = (i, name) => ((made[i] ||= {})[name] ||= kit.later(PIECES[name][0](MATTERS[i].glsl ? MATTERS[i] : null), PIECES[name][1]));
  /** Only a drop of a material, for the corner and its box. Says if it can be used. */
  const taste = i => {
    if (lost.has(i) || !make(i, "metal").ready()) return false;
    try { made[i].metal.finish(); } catch (error) { console.warn(MATTERS[i].id, error); lost.add(i); }
    return !lost.has(i);
  };
  /**
   * The pieces in one material. The computer takes a moment to get them ready, so they are asked for before they are needed and,
   * if there is no hurry, one after another: all together they would slow down what is on the screen. Says if they can be used.
   */
  const pour = (i, hurry) => {
    const pieces = (made[i] ||= {});
    let ready = !lost.has(i);
    for (const name in PIECES) {
      if (!ready && !hurry) return false;
      ready = make(i, name).ready() && ready;
    }
    if (!ready || pieces.tried) return ready;
    pieces.tried = true;
    try { for (const name in PIECES) pieces[name].finish(); } catch (error) { console.warn(MATTERS[i].id, error); lost.add(i); }
    return !lost.has(i);
  };
  const first = matterOf(options.matter);
  /** It is changing while `gone` goes from 0 to 1. from: where the wave leaves from; drop: the one in the corner, on its spring; tasted: how many can be shown. */
  const stuff = { worn: first, was: first, gone: 1, wave: 0, asked: -1, from: { x: 0, y: 0 }, drop: 0, v: 0, near: false, tasted: 0, floor: [...MATTERS[first].floor], air: 0 };
  /** What has to be drawn: everything once or, while it changes, what leaves on one side of the wave and what comes in on the other. */
  const layers = () => (stuff.gone < 1 ? [[stuff.was, -1], [stuff.worn, 1]] : [[stuff.worn, 0]]);
  let side = 0;
  /** The drop in the corner is made of one of the others, each time a different one. */
  const tease = { now: after(first), was: after(first), k: 1, wait: 0 };
  /** The box that it opens, with a ball of each: `hover` is the one under the hand; s, v: each ball on its spring and h if it is the one under the hand. */
  const box = { open: false, k: 0, v: 0, hover: -1, balls: MATTERS.map(() => ({ s: 0, v: 0, h: 0 })) };
  const dyes = apps.map(app => app.dyes.map(DYES.of));
  pour(first, true);
  for (const name in PIECES) made[first][name].finish();

  // The words lie on top of the canvas, so the page itself is what listens: the wheel and the finger work over them too.
  const page = canvas.parentElement;
  gl.bindTexture(gl.TEXTURE_2D, grain.map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  let over = false, raf = 0, W = 0, H = 0, U = 1, asp = 1, scale = 1, S = 0.46, D = 1.12, middle = 0.05;
  let time = 0, last = 0, pos = options.start, aim = options.start, vel = 0, drift = 0, rest = 0, age = options.intro ? 0 : 99;
  let open = 0, opened = -1, showing = -1, play = 0, pull = 0, place = -1;
  // the fall: how far (0 to 1), which way, how much faster it is asked to go and if it has been told
  let falling = options.climb ? 1 : 0, way = options.climb ? -1 : 1, hurry = 0, fell = false, soon = false, waited = 0, calm = 0;
  // how long he has been at the ring, and if the hand that brought him there has stopped
  let here = 0, quiet = false, wheeled = 0;
  let slow = 0, frames = 0, tries = 2;
  const pointer = { x: 0, y: 0, px: 0, py: 0, on: false, bare: true, down: null, fresh: false, seen: 0 };
  const strokes = new Float32Array(16), brushes = new Float32Array(8);

  // ---- what closes around the words about him: his profile
  const outlineMap = kit.texture(), profile = outline();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, profile.n, profile.n, 0, gl.RED, gl.FLOAT, profile.data);
  /** Where the figure sits on it, from its middle and in its own size: the forehead. */
  const SEAT = { x: 0.80, y: 0.58 };

  // ---- how a piece shakes, if what it is made of is not hard: to the side (x) and up (y), with their speeds
  const loose = () => ({ x: 0, y: 0, vx: 0, vy: 0, met: false });
  /** shove: how much its place has just changed of speed; the hand also moves it, and so does the wave that turns it into something else. */
  const shake = (it, x, y, r, shove, dt) => {
    const { loose: k } = MATTERS[stuff.worn], hand = pointer.fresh && Math.hypot(pointer.x - x, pointer.y - y) < r;
    if (k && !still) {
      it.vx -= shove * 1.5 * k;
      if (hand) { it.vx += (pointer.x - pointer.px) * 7 * k; it.vy += (pointer.y - pointer.py) * 5 * k; }
      const met = stuff.gone < 1 && stuff.wave > Math.hypot(x - stuff.from.x, y - stuff.from.y);
      if (met && !it.met) { it.vy -= 2.2 * k; it.vx -= 1.2 * k; }
      it.met = met;
    }
    it.vx += (-it.x * 210 - it.vx * 6.5) * dt; it.vy += (-it.y * 260 - it.vy * 7.5) * dt;
    it.x = clamp(it.x + it.vx * dt, -0.3, 0.3); it.y = clamp(it.y + it.vy * dt, -0.25, 0.25);
    if (Math.abs(it.x) + Math.abs(it.y) + Math.abs(it.vx) + Math.abs(it.vy) < 1e-4) it.x = it.y = it.vx = it.vy = 0;
  };
  /** Where the drop of the corner hangs. metal.css has its button in the same place. */
  const knob = () => { const u = 2 / canvas.clientHeight, small = asp < 0.8; return { x: asp - (small ? 42 : 58) * u, y: -1 + (small ? 46 : 58) * u, r: (small ? 19 : 24) * u }; };

  /** The box over it, three in a row, and where the ball number `i` goes. metal.css has its buttons in the same places. */
  const shelf = i => {
    const u = 2 / canvas.clientHeight, small = asp < 0.8, w = 84 * u, h = 94 * u, rows = Math.ceil(MATTERS.length / 3), a = (3 * w) / 2 + 10 * u, b = (rows * h) / 2 + 10 * u;
    const x = asp - (small ? 12 : 22) * u - a, y = -1 + (small ? 84 : 102) * u + b;
    return i == null ? { x, y, a, b } : { x: x + ((i % 3) - 1) * w, y: y + b - 10 * u - 38 * u - Math.floor(i / 3) * h, r: 24 * u };
  };

  // ---- the apps
  /** Handing over a picture takes its time: one in each frame, so that nothing on the way stops. */
  let turn = Promise.resolve();
  const inTurn = () => (turn = turn.then(() => new Promise(done => requestAnimationFrame(done))));
  const picture = (src, premultiply) => {
    const map = kit.texture(gl.LINEAR_MIPMAP_LINEAR), image = new Image();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    image.src = src;
    return image.decode().then(inTurn).then(() => {
      if (over) return map;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      return map;
    });
  };
  /** A picture of a few colours, for when there is nothing to see. */
  const flat = (...colours) => {
    const map = kit.texture(gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, colours.length, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(colours.flatMap(it => [...it, 255])));
    return map;
  };
  // what the balls that wander about let through: the page would be too white to see them
  const shade_ = flat([164, 180, 212]), whole = flat([0, 0, 0], [0, 0, 255]);
  const icons = apps.map(() => ({ maps: null, parts: whole, show: 0, warm: 0, tilt: [0, 0], sway: loose() }));
  /** What is what in each cover. Neither the plastic nor the metal need it, so for them it comes later. */
  let parts = null;
  const part = () => (parts ||= { here: false, all: Promise.all(apps.map((app, i) => picture(`/images/apps/${app.id}-parts.webp`, false).then(map => { icons[i].parts = map; }).catch(() => {}))).then(() => { parts.here = true; }) });
  if (first > 1) part();
  Promise.all(apps.map((app, i) => Promise.all([...["color", "silver", "normal"].map(part => picture(`/images/apps/${app.id}-${part}.${part === "normal" ? "jpg" : "webp"}`, part !== "normal")), parts?.all])
    .then(maps => { icons[i].maps = maps; }).catch(() => {})));

  // ---- the film of the app that is open, first a silent piece of it and, if asked, all of it with its sound
  const film = document.createElement("video"), filmMap = kit.texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 5, 7, 255]));
  Object.assign(film, { playsInline: true, preload: "none", crossOrigin: "anonymous" });
  let filmAt = -1, seen = false, loud = false;
  const sound = ears(), orb = { hue: lightOf(first, dyes[0][1]), flow: 0 };
  sound.voice.hue = orb.hue;
  const put = (src, aloud) => {
    loud = aloud;
    if (film.dataset.of !== src) { film.dataset.of = src; film.src = src; }
    Object.assign(film, { muted: !aloud, loop: !aloud, currentTime: 0 });
    filmAt = -1;
    options.onFilm(aloud ? "playing" : "silent");
    film.play().catch(() => { if (loud && film.paused) options.onFilm("paused"); });
  };
  film.addEventListener("ended", () => { if (opened >= 0 && loud) put(apps[opened].loop, false); });
  film.addEventListener("error", () => { if (loud && opened >= 0) { put(apps[opened].loop, false); options.onFilm("failed"); } });
  /**
   * What goes on in the project that is open. deep: how far it has been scrolled, in parts, and `aim` how far it has to be; part: the one in the
   * middle; picks: which of the things to choose from is on in each part; reel: what is on the screen; asked: for how long the next one has been
   * asked for; title: the part whose name is blown up; face: the shape of the screen, on its spring; hop: the project to open once this one is closed.
   */
  const inside = { deep: 0, aim: 0, part: 0, picks: [], reel: null, asked: 0, title: 0, face: Math.log(16 / 9), v: 0, hop: -1, rest: 0 };
  /** Everything that each project has to show, part by part. The first one is always the film. */
  const shows = apps.map(app => [[{ clip: app.loop }], ...app.parts.map(it => it.show)]);
  const chosen = part => shows[opened][part][inside.picks[part] || 0];
  /** Where the hand is on the screen, from -1 to 1. dx: how far it has moved since the last frame; hit: if it has just pressed. */
  const hand = { x: 0, y: 0, dx: 0, on: false, hit: false };
  /** Something else on the screen, once it is closed. */
  const swap = show => {
    const from = inside.reel;
    from?.stop();
    inside.reel = reel(show, { still, family: options.family, from, ears: sound });
    seen = false; play = 0; inside.asked = 0;
    if (inside.reel.film) put(inside.reel.film, false);
    else { film.pause(); film.muted = true; if (loud) { loud = false; options.onFilm("silent"); } }
    if (from) win.v -= still ? 0 : 1.5;
  };
  /** The screen itself: a liquid spring between the app (0) and its final size (1), the opening and how much metal covers the app. */
  const win = { s: 0, v: 0, hole: 0, cover: 0, x: 0, y: 0 };

  // ---- its name, blown up
  const wordMap = kit.texture(float ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR), word = { w: 1, h: 1, pad: 0, size: 1, air: 0, age: 0, ready: false };
  /** Slow enough to be noticed (some 50 ms), so it is done while nothing moves, before anyone opens the app. */
  const letters = (i, part = 0) => {
    if (part) return inflate(apps[i].parts[part - 1].title, options.family, asp < 0.8 ? 640 : 860);
    const lines = asp < 0.8 ? apps[i].word : [apps[i].word.join(" ")], many = lines.join(" ").length > 12 && asp >= 0.8 ? apps[i].word : lines;
    return inflate(many, options.family, asp < 0.8 ? 760 : 1100);
  };
  const blow = (i, part = 0) => {
    const it = letters(i, part);
    inside.title = part;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, wordMap);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, it.w, it.h, 0, gl.RGBA, gl.FLOAT, it.data);
    if (float) gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    Object.assign(word, it, { air: 0, age: 0, ready: true });
  };

  // ---- what says hello at the first place: the word, blown up, with the figure as the dot of its i
  const hiMap = kit.texture(float ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR), hi = { air: options.intro ? 0 : 1, v: 0, w: 1, h: 1, pad: 0, size: 1, stem: 0, top: 0, sway: loose() };
  {
    const it = inflate(["h\u0131"], options.family, 900, 420, 0.035), ink = (x, y) => it.data[(y * it.w + x) * 4 + 3] > 0.5;
    const column = x => { for (let y = 0; y < it.h; y++) if (ink(x, y)) return y; return -1; };
    let right = it.w - 1;
    while (right > 0 && column(right) < 0) right--;
    let left = right;
    while (left > 0 && column(left) >= 0) left--;
    Object.assign(hi, { w: it.w, h: it.h, pad: it.pad, size: it.size, stem: (left + right) / 2, top: column(Math.round((left + right) / 2)) });
    gl.bindTexture(gl.TEXTURE_2D, hiMap);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, it.w, it.h, 0, gl.RGBA, gl.FLOAT, it.data);
    if (float) gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }
  /** The arrow that goes back to the row, blown up too the first time that it is needed. */
  let arrow = null;
  const pointBack = () => {
    if (arrow) return arrow;
    const it = inflate(["\u2190"], options.family, 400, 230, 0.05), map = kit.texture(float ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, it.w, it.h, 0, gl.RGBA, gl.FLOAT, it.data);
    if (float) gl.generateMipmap(gl.TEXTURE_2D);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    return (arrow = { map, w: it.w, h: it.h, pad: it.pad, size: it.size, sway: loose() });
  };
  /** Where the word is, how big a dot of its picture is and where the stem of the i ends. */
  const hiBox = () => {
    const unit = Math.min(1.06, asp * 1.5) / hi.size, w = hi.w * unit, h = hi.h * unit, x = slotX(0) - (asp < 0.8 ? 0.02 : 0.03), base = middle - (asp < 0.8 ? 0.12 : 0.31);
    // the baseline is at .76 of the letter, from the edge of the picture
    const y = base + (hi.pad + hi.size * 0.76) * unit - h / 2;
    return { x, y, w, h, foot: base, stem: x - w / 2 + hi.stem * unit, top: y + h / 2 - hi.top * unit };
  };
  const HOME = { kind: "hi", k: 0, dir: 1 };

  // ---- the little figure
  const boy = { spot: options.start ? { kind: "ground", k: 0, dir: 1 } : HOME, from: null, hop: 1, high: 0.3, x: 0, y: 0, yaw: 0, look: 0, phase: 0, walk: 0, push: 0, sit: 0, air: 0, size: 0, melt: 1, blink: 1, gone: 0, wave: 0, home: 0, sway: loose() };
  const slotX = k => {
    // The nearest of the endless copies of a place. Place 0 only takes room while the hello or the ring are in it.
    const round = SLOTS - ease(0.15, 1, pos) * (1 - ease(5, 5.85, pos));
    return (wrap(k - pos - drift + round / 2, round) - round / 2) * D;
  };
  const ringAt = () => ({ x: 0, y: middle - 0.02, r: Math.min(0.74, (1 - 176 / canvas.clientHeight - middle - lineOf()) / 1.05, asp * 0.87) });
  /** Half the thickness of that line. */
  const lineOf = () => (asp < 0.8 ? 0.6 : 1) * 0.031;
  const where = spot => {
    const floor = middle - S, big = S * 0.8;
    if (spot.kind === "app") {
      if (showing !== spot.k - 1 || !win.s) return { x: slotX(spot.k) + S * 0.30, y: middle + S, yaw: -0.15 };
      const b = windowBox();
      return { x: b.x + mix(S * 0.30, b.A * 0.52, clamp(win.s)), y: b.y + b.B, yaw: -0.15 };
    }
    if (spot.kind === "hi") { const b = hiBox(); return { x: b.stem, y: b.top - 0.012, yaw: -0.12 }; }
    if (spot.kind === "ring") { const r = ringAt(); return { x: r.x + SEAT.x * r.r, y: r.y + SEAT.y * r.r + lineOf(), yaw: -0.5 }; }
    return { x: slotX(spot.k) + spot.dir * (S + big * 0.24), y: floor + 0.004, yaw: -spot.dir * 1.25 };
  };
  /** Where the screen of an app ends up: to the right of its words or, on a phone, above them. `wide` is half its width when it shows a film. */
  const screenAt = () => {
    const tall = asp < 0.8, rim = tall ? 0.044 : 0.074, chin = rim * 1.5, film_ = 16 / 9, shape = Math.exp(inside.face);
    const short = tall ? ease(0.48, 0.60, asp) : 0; // a phone with little height keeps some of it for the words
    const low = tall ? ((asp - 0.07 - rim) / film_) * (1 - 0.2 * short) : Math.min(0.62, (asp * 0.6 - rim) / film_), wide = low * film_;
    // what is not as wide as a film can be a little taller
    const b = Math.min(wide / shape, mix(low, Math.max(low, tall ? 0.29 - 0.06 * short : 0.58), ease(film_, 1, shape))), a = b * shape, A = a + rim, B = b + (rim + chin) / 2;
    return { a, b, A, B, rim, wide, lift: (chin - rim) / 2, curve: Math.min(tall ? 0.09 : 0.15, a * 0.45), x: tall ? 0 : asp * 0.94 - wide - rim * 1.6, y: tall ? 0.63 - 0.06 * ease(0.48, 0.56, asp) + 0.09 * ease(0.6, 0.68, asp) - B : -0.03, groove: B - chin * 0.3, long: a * (0.36 + 0.10 * ease(film_, 1, shape)) };
  };
  /** The same, right now. */
  const windowBox = () => {
    const to = screenAt(), k = win.s, f = clamp(k);
    return { ...to, x: mix(slotX(showing + 1), to.x, k), y: mix(middle, to.y, k), A: mix(S, to.A, k), B: mix(S, to.B, k), lift: to.lift * f, curve: mix(S * 0.36, to.curve, f), groove: to.groove + mix(S, to.B, k) - to.B };
  };
  /** Its name stands on the words, left of the screen or under it. The baseline is where the words begin. */
  const wordBox = () => {
    const tall = asp < 0.8, to = screenAt(), left = tall ? -asp + 0.05 : -asp * 0.92, room = tall ? asp * 2 - 0.1 : to.x - to.wide - to.rim - 0.19 - left, low = canvas.clientHeight < 480 && !tall, big = inside.title ? (tall ? 0.17 - 0.03 * ease(0.48, 0.60, asp) : low ? 0.2 : 0.27) : tall ? 0.24 : 0.36;
    const unit = Math.min(room / (word.w - word.pad * 2), big / word.size), w = word.w * unit, h = word.h * unit, base = tall ? to.y - to.B - 0.10 - word.size * unit * (0.72 + 0.9 * ((word.lines || 1) - 1)) : (inside.title ? 0.17 : 0.06) + (low ? 0.22 : 0);
    return { x: left + w / 2 - word.pad * unit, y: base + h / 2 - (word.pad + word.size * 0.36) * unit - (inside.title - inside.deep) * LIFT, w, h, base };
  };
  const inWindow = (x, y) => { const b = screenAt(); return Math.abs(x - b.x) < b.a && Math.abs(y - b.y - b.lift) < b.b; };
  /** Only a film can be moved forward and back with the line under it. */
  const onGroove = (x, y) => { if (!inside.reel?.film || inside.reel.pair) return false; const b = screenAt(); return Math.abs(x - b.x) < b.long + 0.05 && Math.abs(y - b.y + b.groove) < 0.055; };
  const seek = x => { const b = screenAt(); if (film.duration) film.currentTime = clamp((x - b.x) / (2 * b.long) + 0.5, 0, 0.995) * film.duration; };
  const same = (a, b) => a.kind === b.kind && a.k === b.k && a.dir === b.dir;
  const send = (spot, high = 0.34) => {
    if (same(boy.spot, spot)) return;
    boy.from = { x: boy.x, y: boy.y, pos: pos + drift };
    boy.spot = spot;
    boy.hop = still ? 1 : 0;
    // Never so high that he leaves the screen.
    boy.high = clamp(0.6 - Math.max(boy.y, where(spot).y), 0.07, high);
  };

  // ---- moving
  const go = (to, soft) => {
    if (falling) return;
    aim = clamp(to, 0, ABOUT);
    if (!soft) soon = false;
    if (age < 3) age = Math.max(age, 2.2);
    pull = 0;
  };
  const show = i => {
    if (opened === i || falling) return;
    frames = -40;
    inside.hop = -1;
    if (i == null) {
      opened = -1;
      film.muted = true;
      options.onOpen(null);
      return;
    }
    if (Math.abs(pos - (i + 1)) > 0.02) go(i + 1);
    pos0 = i + 1;
    if (showing !== i) Object.assign(win, { s: 0, v: 0, hole: 0, cover: 0 });
    opened = showing = i;
    const dx = pointer.x - slotX(i + 1), dy = pointer.y - middle, near_ = pointer.on && Math.abs(dx) < S && Math.abs(dy) < S;
    win.x = near_ ? dx : 0; win.y = near_ ? dy : 0;
    Object.assign(inside, { deep: 0, aim: 0, part: 0, picks: [], face: Math.log(16 / 9), v: 0, rest: 0 });
    inside.reel?.stop();
    inside.reel = null;
    blow(i);
    pointBack();
    swap(shows[i][0][0]);
    options.onOpen(i);
    options.onPart(0);
  };
  /** Another project, without going back to the row in between: this one closes, the row moves and the other one opens. */
  const hop = i => { show(null); inside.hop = (i + apps.length) % apps.length; };
  /** What is asked for with the balls of a part. */
  const choose = (part, i) => {
    if (opened < 0) return;
    const now = inside.reel?.show, next = shows[opened][part][i];
    inside.picks[part] = i;
    if (part === inside.part && next.live && next.live === now?.live) inside.reel.pick(next);
  };
  /** One frame of what goes on in the project that is open. */
  const goDeep = dt => {
    if (inside.hop >= 0 && opened < 0 && win.s < 0.14 && !falling) {
      const i = inside.hop;
      if (Math.abs(aim - (i + 1)) > 0.01) { go(i + 1); pos0 = i + 1; }
      if (Math.abs(pos - (i + 1)) < 0.1) show(i);
    }
    if (opened < 0) return;
    inside.deep = still ? inside.aim : near(inside.deep, inside.aim, 13, dt);
    inside.rest = Math.abs(inside.aim - inside.deep) < 0.01 ? inside.rest + dt : 0;
    if (Math.abs(inside.deep - inside.part) > 0.54) { inside.part = clamp(Math.round(inside.deep), 0, apps[opened].parts.length); options.onPart(inside.part); }
    const want = chosen(inside.part), it = inside.reel;
    if (it.show !== want) { inside.asked += dt; if (win.hole < 0.05 || still) swap(want); }
    else if (!seen) inside.asked += dt;
    if (inside.title !== inside.part && (word.air < 0.05 || still)) blow(opened, inside.part);
    // what comes next is asked for while this one is read: first its pictures, then its name
    if (open > 0.99 && inside.rest > 0.4 && inside.rest - dt <= 0.4) [...shows[opened][inside.part], ...(shows[opened][inside.part + 1] || [])].forEach(warm);
    const ahead = Math.floor((inside.rest - 1) / 0.3) + 1;
    if (inside.rest > 1 && ahead <= apps[opened].parts.length && Math.floor((inside.rest - dt - 1) / 0.3) + 1 !== ahead) { letters(opened, ahead); frames = -20; }

    const b = screenAt(), shape = Math.log(inside.reel.shape);
    if (still) inside.face = shape;
    else for (let i = 0, n = Math.ceil(dt * 120); i < n; i++) { inside.v += ((shape - inside.face) * 120 - inside.v * 13) * (dt / n); inside.face += inside.v * (dt / n); }
    const x = (pointer.x - b.x) / b.a, y = (pointer.y - b.y - b.lift) / b.b, on = pointer.on && pointer.bare && win.s > 0.9 && Math.abs(x) < 1 && Math.abs(y) < 1;
    Object.assign(hand, { dx: on && hand.on ? x - hand.x : 0, x, y, on });
    inside.reel.think?.(dt, hand);
  };
  const fall = () => {
    if (falling) return;
    if (still) { if (!fell) { fell = true; options.onFall(); } return; }
    if (Math.abs(pos - ABOUT) > 0.05) { go(ABOUT); pos0 = ABOUT; soon = true; return; }
    aim = ABOUT;
    soon = false;
    falling = 0.0001; way = 1; hurry = waited = 0;
    borrow(0.016);
  };

  // ---- the Journey, borrowed
  const storyMap = kit.texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  let lent = null;
  const borrow = dt => {
    const scene = options.story();
    if (!scene) return false;
    lent = scene.paint(dt);
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, storyMap);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lent.canvas);
    return true;
  };
  /** Everything about the fall at this moment, so that it can also be played backwards. */
  const dive = () => {
    const T = falling * END, ring = ringAt(), tall = asp < 0.8, w = canvas.clientWidth, h = canvas.clientHeight;
    // where the Journey has him standing, in the units of the page
    const him = lent ? { x: ((lent.x / w) * 2 - 1) * asp, y: 1 - (lent.y / h) * 2, tall: (lent.tall / h) * 2 } : { x: 0, y: -0.8, tall: 0.2 };
    // Three ways of seeing its picture: close to him when he lands, as tall as he was; small enough for its first scene to fit in the head; and as it is.
    const near_ = (S * 0.8 * 0.94) / him.tall, small = ring.r * (tall ? 1.2 : 0.68);
    const land = { x: ring.x - 0.06 * ring.r, y: ring.y - 0.46 * ring.r };
    const close = { x: land.x - him.x * near_, y: land.y - him.y * near_, size: near_ };
    const far = { x: ring.x - (tall ? 0.07 : -0.25) * ring.r, y: ring.y + (tall ? 0.34 : 0.25) * ring.r, size: small };
    const between = (a, b, k) => { const size = a.size * (b.size / a.size) ** k, f = (size - a.size) / (b.size - a.size); return { x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), size }; };
    const k = ease(ENTER, END, T), lens = k > 0 ? between(far, { x: 0, y: 0, size: 1 }, k) : between(close, far, ease(BACK, ENTER, T));
    // the head grows around the same point as what is in it, but it is nearer, so it goes by much sooner
    const g = 14 ** k, eye = { x: far.x / (1 - small), y: far.y / (1 - small) }, f = clamp((T - LAND) / 0.7);
    return {
      T, k, lens, land, boy: { x: lens.x + him.x * lens.size, y: lens.y + him.y * lens.size, tall: him.tall * lens.size }, seen: lent ? h / lent.height : 1,
      wave: 2.9 * f * (0.35 + 0.65 * f), hole: { x: eye.x + (ring.x - eye.x) * g, y: eye.y + (ring.y - eye.y) * g, r: ring.r * g, g },
      jump: clamp((T - JUMP) / (LAND - JUMP)), gone: 1.12 * ease(LAND + 0.08, LAND + 0.5, T),
    };
  };
  /** Is there something to press here? */
  const handy = (x, y) => (falling ? false : opened >= 0 ? (inWindow(x, y) && (!inside.part || !inside.reel.film || inside.reel.pair)) || onGroove(x, y) : place < ABOUT && (hit(x, y) >= 0 || (place === 0 && Math.hypot(x, y - middle) < S)));
  const hit = (x, y) => {
    for (let i = 0; i < apps.length; i++) if (Math.abs(x - slotX(i + 1)) < S && Math.abs(y - middle) < S) return i;
    return -1;
  };
  const toUnits = e => { const b = canvas.getBoundingClientRect(); return [((e.clientX - b.left) / b.width * 2 - 1) * asp, 1 - ((e.clientY - b.top) / b.height) * 2]; };

  /** Where something that has been pushed from `from` to `now` stops: on the next one, even if the push was a short one. */
  const stopAt = (now, from) => (Math.abs(now - from) < 0.1 ? Math.round(from) : now > from ? Math.ceil(now - 0.1) : Math.floor(now + 0.1));
  const settle = () => { pos0 = aim = clamp(stopAt(aim, pos0), 0, ABOUT); };
  let pos0 = pos, wheelTimer = 0;
  /** Inside a project one push is one part, however long it is. Fingers move the page by themselves (metal.css). */
  const push = { from: 0, since: 0 };
  const leaf = (d, now, pause) => {
    const roll = page.querySelector(".mt-roll"), last = apps[opened].parts.length, long = roll?.querySelector(".mt-stop").offsetHeight;
    if (!roll) return;
    const to = at => { inside.aim = clamp(at, 0, last); roll.scrollTop = inside.aim * long; };
    if (pause || (now - push.since > 700 && Math.abs(d) > 40)) Object.assign(push, { from: Math.round(inside.aim), since: now });
    roll.style.scrollSnapType = "none";
    to(clamp(inside.aim + clamp(d, -260, 260) / 520, push.from - 1, push.from + 1));
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { if (opened >= 0) to(stopAt(inside.aim, push.from)); }, 130);
  };
  /** The page itself, or the part of a project where there is nothing to press. */
  const bare = e => e.target === canvas || "bare" in e.target.dataset;
  const onWheel = e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
    const now = performance.now(), pause = now - wheeled > 160;
    wheeled = now;
    if (falling) { if (way > 0) hurry = Math.min(1, hurry + Math.abs(d) / 500); return; }
    if (opened >= 0) return leaf(d, now, pause);
    inside.hop = -1;
    if (age < 2.2) age = 2.2;
    // At the ring one more notch goes on to the Journey, but not with what is left of the push that brought him here.
    if (aim >= ABOUT && d > 0) {
      if (pause) quiet = true;
      if (quiet && here > 0.4) { pull += d / NOTCH; if (pull >= 1) fall(); }
      return;
    }
    quiet = false;
    pull = 0;
    aim = clamp(aim + clamp(d, -260, 260) / 520, 0, ABOUT);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(settle, 130);
  };
  const onDown = e => {
    if (e.button) return;
    const [x, y] = toUnits(e);
    pointer.down = { x, y, aim: pos, axis: 0, t: performance.now(), id: e.pointerId, bare: bare(e), seek: opened >= 0 && bare(e) && onGroove(x, y) };
    if (pointer.down.seek) seek(x);
    if (opened < 0) inside.hop = -1;
    Object.assign(pointer, { x, y, px: x, py: y, on: true, bare: bare(e) });
    if (age < 2.2) age = 2.2;
  };
  const onMove = e => {
    const [x, y] = toUnits(e), d = pointer.down;
    pointer.x = x; pointer.y = y; pointer.on = true; pointer.fresh = true; pointer.seen = time; pointer.bare = bare(e);
    if (d?.seek) return seek(x);
    if (!d) page.style.cursor = pointer.bare && handy(x, y) ? (opened < 0 || !inside.part || onGroove(x, y) ? "pointer" : inside.reel.pair ? "ew-resize" : inside.reel.show.turn ? "grab" : "default") : "";
    if (!d || falling || opened >= 0) return;
    const dx = x - d.x, dy = y - d.y;
    if (!d.axis && Math.hypot(dx, dy) > 0.03) { d.axis = Math.abs(dx) >= Math.abs(dy) ? 1 : 2; page.setPointerCapture?.(d.id); }
    if (!d.axis) return;
    const far = d.axis === 1 ? -dx / D : dy / (D * 0.9);
    d.far = far;
    if (d.aim + far > ABOUT && here > 0.2) pull = clamp((d.aim + far - ABOUT) * 1.7);
    aim = clamp(d.aim + far, -0.15, ABOUT + 0.06);
  };
  const onUp = e => {
    const d = pointer.down;
    pointer.down = null;
    if (e.pointerType !== "mouse") pointer.on = false;
    if (!d || falling) return;
    if (d.axis) {
      const quick = performance.now() - d.t < 320 && Math.abs(d.far) > 0.06, base = Math.round(d.aim);
      if (pull > 0.34 || (pull > 0 && quick)) return fall();
      pull = 0;
      aim = clamp(quick ? base + Math.sign(d.far) : Math.round(d.aim + d.far + Math.sign(d.far) * 0.22), 0, ABOUT);
      pos0 = aim;
      return;
    }
    if (e.type === "pointercancel" || !d.bare || d.seek) return;
    const [x, y] = toUnits(e);
    if (Math.abs(x - boy.x) < boy.size * 0.2 && y > boy.y - 0.03 && y < boy.y + boy.size && boy.size > 0.1 && boy.hop >= 1) { boy.from = { x: boy.x, y: boy.y, pos: pos + drift }; boy.hop = 0; boy.high = 0.3; return; }
    if (opened >= 0) { if (Math.hypot(x - d.x, y - d.y) < 0.08 && inWindow(x, y)) { if (inside.part) hand.hit = true; else options.onTouch(); } return; }
    const i = hit(x, y);
    if (i >= 0 && place < ABOUT) { if (Math.round(aim) === i + 1 && Math.abs(pos - aim) < 0.3) show(i); else { go(i + 1); pos0 = i + 1; } }
    else if (place === 0 && Math.hypot(x, y - middle) < S) { go(1); pos0 = 1; }
  };
  const onLeave = () => { pointer.on = false; };
  /** A finger that starts on a link must be able to pull the page along instead of the link. */
  const onDrag = e => e.preventDefault();
  const heard = { wheel: onWheel, pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onLeave, dragstart: onDrag };
  for (const [name, act] of Object.entries(heard)) page.addEventListener(name, act, { passive: false });

  // ---- one frame
  const measure = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), box = canvas.getBoundingClientRect(), k = Math.min(dpr, 2200 / Math.max(box.width, 1)) * scale;
    W = Math.max(2, Math.round(box.width * k)); H = Math.max(2, Math.round(box.height * k));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    U = H / 2; asp = W / H;
    S = Math.min(0.44, asp * 0.6);
    D = asp < 0.8 ? S * 2.18 : Math.max(S * 2.5, (asp + S * 1.3) / 2.5);
    middle = asp < 0.8 ? 0.08 : 0.03;
    row.fit(W, H);
    const hh = 150, hw = Math.max(40, Math.round(hh * asp));
    heat.fit(hw, hh); heatNext.fit(hw, hh);
  };
  const base = at => {
    gl.uniform2f(at.res, W, H); gl.uniform1f(at.U, U);
    if (at.t) gl.uniform1f(at.t, time);
    if (at.heat) bind(7, heat.map, at.heat);
    if (at.grain) bind(8, grain.map, at.grain);
    if (at.floor_) gl.uniform4fv(at.floor_, stuff.floor);
    if (at.swap) gl.uniform4f(at.swap, stuff.from.x, stuff.from.y, stuff.wave, side);
  };
  /** Only what is around a point gets painted. */
  const only = (x, y, a, b, draw) => {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(W / 2 + (x - a) * U), Math.floor(H / 2 + (y - b) * U), Math.ceil(2 * a * U) + 1, Math.ceil(2 * b * U) + 1);
    draw();
    gl.disable(gl.SCISSOR_TEST);
  };
  /** One ball. wob: how much it shakes, besides what is its own; behind: what is seen through it; swap: if it is changing by itself, from where, how far and on which side. */
  const ball = (matter, x, y, r, { wob = 0, dye = DYES.balls[3], shade = 1.3, behind = row.map, swap } = {}) => {
    if (r < 0.002 || !taste(matter)) return;
    const at = made[matter].metal.use();
    base(at);
    bind(0, behind, at.row); bind(5, outlineMap, at.outline);
    gl.uniform1i(at.his, 0); gl.uniform3f(at.wave, 0, 0, 0); gl.uniform4fv(at.floor_, MATTERS[matter].floor); gl.uniform3fv(at.dye, dye);
    if (swap) gl.uniform4fv(at.swap, swap);
    gl.uniform2f(at.at, x, y); gl.uniform1f(at.R, r); gl.uniform1f(at.wob, still ? 0 : MATTERS[matter].runny + wob * (0.3 + MATTERS[matter].runny * 14));
    gl.uniform1f(at.ra, 0); gl.uniform1f(at.rb, 0); gl.uniform1f(at.shape, 0);
    gl.uniform1f(at.mirror, 0.2); gl.uniform1f(at.shade, shade); gl.uniform1f(at.grainy, 2.4);
    only(x, y - r * 0.8, r * 2.6, r * 3.2, screenful);
  };
  /** The light that stands for a sound (orb.js). seen: how much of it is there; over: 1 on the white page and 0 on a dark screen. */
  const glow = (x, y, r, seen, over) => {
    if (r < 0.002 || seen < 0.01) return;
    const at = P.orb.use(), { bands, loud } = sound.voice, much = still ? 0.4 : 1;
    base(at);
    gl.uniform3fv(at.hue, orb.hue.flat()); gl.uniform2f(at.at, x, y); gl.uniform1f(at.R, r); gl.uniform1f(at.flow, orb.flow);
    gl.uniform1f(at.loud, loud * much); gl.uniform1f(at.over, over); gl.uniform1f(at.seen, seen);
    gl.uniform4fv(at.low, bands.subarray(0, 4).map(v => v * much)); gl.uniform4fv(at.high, bands.subarray(4).map(v => v * much));
    only(x, y, r * 2.6, r * 2.6, screenful);
  };
  /** Its colours go after the material and the project, and its gradient runs with what is heard. */
  const listenTo = dt => {
    const { loud, bands } = sound.listen(dt), to = lightOf(stuff.worn, dyes[Math.max(0, showing)][1]);
    orb.hue = still ? to : orb.hue.map((c, i) => c.map((v, j) => near(v, to[i][j], 4, dt)));
    orb.flow += dt * (still ? 0.1 : 0.35 + 2.4 * loud + 1.2 * bands[0]);
    sound.voice.hue = orb.hue;
  };
  /** The grain is painted the first time that something needs it. */
  const paintGrain = () => {
    if (grain.w) return;
    grain.fit(512, 512);
    const at = P.grain.use();
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, 512, 512);
    gl.uniform1f(at.side, 512);
    screenful();
    gl.enable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, grain.map);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const screenful = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const poolUnder = (at, x, y, w, h, dark) => { gl.uniform4f(at.pool, x, y, w, h); gl.uniform1f(at.dark, dark); screenful(); };

  /** From one material to another. All of them are tasted beforehand, while nobody is doing anything; the rest of each one, when the box is open. */
  const turnInto = dt => {
    const idle = !falling && age > 3.6 && rest > 0.5, many = MATTERS.length;
    if (idle && stuff.gone === 1 && stuff.tasted < many) {
      paintGrain();
      part();
      if (taste(stuff.tasted) || lost.has(stuff.tasted)) stuff.tasted++;
      frames = -60; // this is no moment to measure how fast the computer is
    }
    if (lost.has(stuff.asked)) stuff.asked = -1;
    if (stuff.asked >= 0 && stuff.gone === 1) {
      paintGrain();
      frames = -60;
      if (pour(stuff.asked, true) && (stuff.asked < 2 || part().here)) {
        const { x, y } = box.k > 0.3 ? shelf(stuff.asked) : knob();
        Object.assign(stuff, { was: stuff.worn, worn: stuff.asked, asked: -1, gone: still ? 1 : 0, from: { x, y } });
      }
    } else if (box.open && box.balls[0].s > 0.97 && stuff.gone === 1) { // once the box has finished opening
      const missing = i => i >= 0 && !lost.has(i) && !made[i]?.tried, i = missing(box.hover) ? box.hover : MATTERS.findIndex((_, i) => missing(i));
      if (i >= 0) { pour(i); frames = -60; }
    }
    if (stuff.gone < 1) { stuff.gone = Math.min(1, stuff.gone + dt / (stuff.asked < 0 ? 1.25 : 0.5)); frames = -60; }
    const { from, gone: k } = stuff;
    stuff.wave = (Math.hypot(Math.abs(from.x) + asp, Math.abs(from.y) + 1) + 0.25) * k * (0.30 + 0.70 * k);
    const { floor, air } = MATTERS[stuff.worn];
    stuff.floor = stuff.floor.map((v, i) => near(v, floor[i], 3.5, dt));
    stuff.air = near(stuff.air, still ? 0 : air, 1.6, dt);

    // inside a project, on a phone, the corner is for how far down it is
    const room = !falling && stuff.tasted > Math.min(3, many - 1) && (opened < 0 || (asp > 0.8 && canvas.clientHeight > 480)), out = room ? (stuff.near ? 1.14 : 1) : 0, wide = room && box.open ? 1 : 0;
    // in short steps, so that a slow computer does not throw them out
    const pull_ = (it, name, to, force, brake) => {
      if (still) { it[name] = to; return; }
      const steps = Math.ceil(dt * 120), d = dt / steps;
      for (let i = 0; i < steps; i++) { it.v += ((to - it[name]) * force - it.v * brake) * d; it[name] = Math.max(0, it[name] + it.v * d); }
    };
    pull_(stuff, "drop", out, 170, 13);
    pull_(box, "k", wide, 210, 23);
    box.balls.forEach((it, i) => {
      // they leave the drop one after another, first the ones that go nearer
      const turn = (Math.floor((many - 1) / 3) - Math.floor(i / 3)) + (2 - (i % 3)) * 0.6;
      pull_(it, "s", wide && box.k > 0.35 + turn * 0.11 ? 1 : 0, wide ? 190 : 320, wide ? 15 : 34);
      it.h = near(it.h, box.hover === i ? 1 : 0, 14, dt);
    });
    tease.k = Math.min(1, tease.k + dt / 0.75);
    if (!wide && tease.k === 1 && ((tease.wait += dt) > 3.4 || tease.now === stuff.worn) && !(still && tease.now !== stuff.worn)) {
      let to = tease.now;
      do to = (to + 1) % Math.max(2, Math.min(stuff.tasted, many)); while ((lost.has(to) || to === stuff.worn) && to !== tease.now);
      Object.assign(tease, { was: tease.now, now: to, k: still ? 1 : 0, wait: 0 });
    }
  };

  // ---- the balls that wander about, behind everything else
  const balls = BALLS.map(([r, near_, x, y], i) => ({ r, near: near_, x, y, vx: 0, vy: 0, s: 0, v: 0, out: false, dye: DYES.balls[i] }));
  /** moved: how far the row has gone. They go where they like, but not over what has to be read. */
  const roam = (dt, moved) => {
    const away = opened >= 0 || falling > 0, tall = asp < 0.8, ring = ringAt();
    balls.forEach((b, i) => {
      if (tall && i > 2) return;
      if (!b.out) {
        if (options.intro && age < 1.1) return;
        b.out = true;
        if (options.intro) { const a = 0.5 + i * 2.51; Object.assign(b, { x: slotX(0), y: middle, vx: Math.cos(a) * 2.9 * Math.min(1, asp), vy: Math.sin(a) * 1.9 }); } else b.x *= asp;
      }
      if (still) { b.s = away ? 0 : 1; return; }
      b.v += ((away ? 0 : 1) - b.s) * 60 * dt - b.v * 9 * dt;
      b.s = Math.max(0, b.s + b.v * dt);
      const a = time * (0.16 + i * 0.03) + i * 1.9 + 1.4 * Math.sin(time * 0.23 + i * 2.1);
      let ax = Math.cos(a) * 0.075, ay = Math.sin(a * 1.21) * 0.06;
      const push = (x, y, w, h, k = 1.1) => {
        const dx = b.x - x, dy = b.y - y, px = w + b.r - Math.abs(dx), py = h + b.r - Math.abs(dy);
        if (px > 0 && py > 0) { if (px < py) ax += Math.sign(dx || 1) * Math.min(px * 8, k); else ay += Math.sign(dy || 1) * Math.min(py * 8, k); }
      };
      if (pos < 0.5) push(0, tall ? -0.72 : -0.70, tall ? asp * 0.8 : 0.62, 0.26);
      else if (pos < 5.3) push(0, tall ? -0.55 : -0.53, 0.34, 0.12);
      else { const d = Math.hypot(b.x - ring.x, b.y - ring.y) || 1, k = ring.r * 1.12 + b.r - d; if (k > 0) { ax += ((b.x - ring.x) / d) * Math.min(k * 9, 2.4); ay += ((b.y - ring.y) / d) * Math.min(k * 9, 2.4); } }
      ay -= Math.max(0, b.y - 0.80) * 9 + Math.min(0, b.y + 0.90) * 9;
      ax -= Math.sign(b.x) * Math.max(0, Math.abs(b.x) - asp * 0.84) * 1.2; // they stay in sight, unless the row takes them out
      if (pointer.on) {
        const dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy) || 1, k = 1 - d / 0.24;
        if (k > 0) { ax += (dx / d) * k * 2.6 + (pointer.x - pointer.px) * 24 * k; ay += (dy / d) * k * 2.6 + (pointer.y - pointer.py) * 24 * k; }
      }
      for (const c of balls) if (c !== b && c.out) { const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy) || 1, k = b.r + c.r + 0.03 - d; if (k > 0) { ax += (dx / d) * k * 30; ay += (dy / d) * k * 30; } }
      const drag = Math.exp(-dt * (Math.hypot(b.vx, b.vy) > 0.4 ? 2.4 : 0.9));
      b.vx = b.vx * drag + ax * dt; b.vy = b.vy * drag + ay * dt;
      b.x += b.vx * dt - moved * D * b.near; b.y += b.vy * dt;
      // out by one side and in by the other
      const edge = asp + 0.14;
      if (Math.abs(b.x) > edge) b.x = wrap(b.x + edge, 2 * edge) - edge;
    });
  };
  const drawBalls = () => {
    for (const [matter, on] of layers()) {
      side = on;
      balls.forEach((b, i) => { if (b.out && b.s > 0.02 && !(asp < 0.8 && i > 2)) ball(matter, b.x, b.y, b.r * b.s, { wob: clamp(Math.hypot(b.vx, b.vy) * 0.10 - 0.01, 0, 0.13), dye: b.dye, shade: 0.5, behind: shade_ }); });
    }
    side = 0;
  };

  const think = dt => {
    turnInto(dt);
    const before = pos, speed = vel, flowed = pos + drift;
    time += dt; age += dt;
    // the row follows with a spring, never past the end
    const w = still ? 40 : pointer.down?.axis ? 16 : 6.6;
    vel += (w * w * (aim - pos) - 2 * w * vel) * dt;
    pos += vel * dt;
    if (Math.abs(aim - pos) < 0.0006 && Math.abs(vel) < 0.002) { pos = aim; vel = 0; }
    const about = ease(5.35, 6, pos);
    // around the ring the apps keep going, slowly
    if (about > 0.98 && !falling) { if (!still) drift += dt * 0.085; } else if (!falling) { const full = Math.round(drift / SLOTS) * SLOTS; drift = near(drift, full, 7, dt); if (Math.abs(drift - full) < 0.001) drift = 0; }
    here = Math.abs(pos - ABOUT) < 0.05 ? here + dt : 0;
    if (!pointer.down) pull = Math.max(0, pull - dt * 0.9);
    if (soon && here) fall();
    // the first picture takes its time: better while the words are read than when he jumps
    if (here > 0.6 && !lent && !still) borrow(0.016);
    const now = Math.round(clamp(pos, 0, ABOUT));
    if (now !== place) { place = now; options.onPlace(place); }

    if (falling) {
      // on the way out everything has just been made: he waits for it, under a second, so that the climb goes without jerks
      calm = dt < 0.03 && icons.every(it => it.maps) ? calm + 1 : 0;
      const ready = way > 0 || falling < 1 || calm > 3 || age > 0.9;
      if (ready) falling = clamp(falling + (way * dt * (way > 0 ? 1 + hurry : 1.35)) / END);
      if (falling * END > LAND - 0.12 && !borrow(dt) && way > 0 && (waited += dt) < 4) falling = Math.min(falling, (LAND - 0.04) / END); // he hangs in the air until it is there
      if (falling >= 1 && way > 0 && !fell) { fell = true; options.onFall(); }
    }
    open = near(open, opened >= 0 ? 1 : 0, opened >= 0 ? 5.5 : 7.5, dt);
    if (Math.abs(open - (opened >= 0 ? 1 : 0)) < 0.001) open = opened >= 0 ? 1 : 0;
    goDeep(dt);
    // the metal runs over the app, stretches and opens; to close, the other way round. For something else to be on it, it closes for a moment
    const wide = opened >= 0 ? win.cover > 0.55 : win.hole > 0.35, seeing = opened >= 0 && win.s > 0.55 && inside.reel.show === chosen(inside.part) && (seen || !inside.part || inside.asked > 1.2);
    win.cover = opened >= 0 || win.s > 0.04 ? Math.min(1, win.cover + dt * (still ? 60 : 2.6)) : Math.max(0, win.cover - dt * 3.4);
    if (still) { win.s = opened >= 0 ? 1 : 0; win.hole = seeing || (opened >= 0 && !inside.part) ? 1 : 0; win.v = 0; }
    else {
      win.v += ((wide ? 1 : 0) - win.s) * 92 * dt - win.v * 12.5 * dt;
      win.s += win.v * dt;
      win.hole = near(win.hole, seeing ? 1 : 0, seeing ? 5 : 13, dt);
      if (opened < 0 && win.s < 0.004 && !wide) { win.s = Math.max(0, win.s); if (win.s < 0.004 && win.v < 0) win.s = win.v = 0; }
    }
    if (opened < 0 && !win.s && !win.cover) { win.hole = 0; if (!film.paused) film.pause(); inside.reel?.stop(); inside.reel = null; }
    play = near(play, opened >= 0 && seen ? 1 : 0, opened >= 0 ? 4.5 : 9, dt);
    const named = opened >= 0 && win.s > 0.6 && inside.title === inside.part ? 1 - ease(0.14, 0.42, Math.abs(inside.deep - inside.title)) : 0;
    word.air = near(word.air, named, opened < 0 ? 12 : named < word.air ? 18 : 6, dt);

    roam(dt, pos + drift - flowed);

    // who is where
    const moving = Math.abs(aim - pos) > 0.03 || !!pointer.down?.axis;
    if (falling) { boy.spot = { kind: "ring", k: 0, dir: 1 }; boy.hop = 1; } else if (opened >= 0) { send({ kind: "app", k: opened + 1, dir: 1 }, 0.26); rest = 1; }
    else if (moving) {
      const dir = (Math.abs(vel) > 0.05 ? vel : aim - pos) >= 0 ? 1 : -1, k = dir > 0 ? Math.min(Math.floor(pos + 0.04), Math.max(0, Math.ceil(aim) - 1)) : Math.max(Math.ceil(pos - 0.04), Math.floor(aim) + 1);
      if (aim < ABOUT - 0.5 || pos < 5.2) send({ kind: "ground", k, dir });
      else send({ kind: "ring", k: 0, dir: 1 }, 0.4);
      rest = 0;
    } else {
      rest += dt;
      if (rest > 0.25 && rest - dt <= 0.25 && place > 0 && place < ABOUT) letters(place - 1);
      if (place === ABOUT) send({ kind: "ring", k: 0, dir: 1 }, 0.4);
      else if (place > 0 && rest > 0.55) send({ kind: "app", k: place, dir: 1 }, 0.26);
      else if (place === 0) send(HOME, 0.4);
    }
    // what is soft lags behind
    const shove = (vel - speed) * D;
    icons.forEach((icon, i) => shake(icon.sway, slotX(i + 1), middle, S, shove, dt));
    shake(hi.sway, slotX(0), middle, S, shove, dt);
    shake(boy.sway, boy.x, boy.y + boy.size * 0.5, boy.size * 0.4, shove, dt);
    const to = where(boy.spot), was = { x: boy.x, y: boy.y };
    if (boy.hop < 1) {
      boy.hop = Math.min(1, boy.hop + dt / 0.46);
      if (boy.hop === 1 && boy.spot.kind === "hi") hi.v -= 2.6;
      const h = boy.hop, fx = boy.from.x - (pos + drift - boy.from.pos) * D * (boy.spot.kind === "ring" || opened >= 0 ? 0 : 1);
      boy.x = mix(fx, to.x, h); boy.y = mix(boy.from.y, to.y, h * h * (3 - 2 * h)) + 4 * boy.high * h * (1 - h);
    } else { boy.x = to.x; boy.y = to.y; }
    const flying = boy.hop < 1, seated = !flying && boy.spot.kind !== "ground", pushing = !flying && boy.spot.kind === "ground" && moving && boy.spot.k !== 0;
    const pace = Math.min(1, Math.abs(vel) * 1.4);
    boy.sit = near(boy.sit, seated ? 1 : 0, 14, dt);
    boy.air = near(boy.air, flying ? 1 : 0, 16, dt);
    boy.push = near(boy.push, pushing ? 1 : 0, 12, dt);
    boy.walk = near(boy.walk, boy.spot.kind === "ground" && !flying ? pace : 0, 12, dt);
    boy.phase += (dt * 5 + Math.abs(pos - before) * 13) * boy.walk;
    const gaze = pointer.on ? clamp((pointer.x - boy.x) * 1.1, -1.1, 1.1) : 0.35 * Math.sin(time * 0.7);
    boy.yaw = near(boy.yaw, flying ? clamp((to.x - was.x) * 3, -1.1, 1.1) : pushing || boy.walk > 0.2 ? to.yaw : to.yaw * (seated ? 1 : 0.4), 10, dt);
    boy.look = near(boy.look, pushing || flying ? boy.yaw : boy.yaw * 0.3 + gaze, 8, dt);
    boy.nod = near(boy.nod || 0, pointer.on && !pushing ? clamp((boy.y + 0.25 - pointer.y) * 0.5, -0.35, 0.4) : 0, 7, dt);
    // first he is only the dot of the i, a ball that comes out of it
    boy.melt = options.intro ? 1 - ease(2.15, 2.65, age) : 0;
    boy.size = S * 0.8 * (options.intro ? spring(clamp((age - 1.6) / 0.8)) : 1) * mix(1, 0.42, boy.melt);
    boy.y += 0.045 * boy.melt;
    boy.home = boy.spot === HOME && boy.hop >= 1 && boy.melt < 0.1 && !moving ? boy.home + dt : 0;
    const greets = boy.home > 0.15, over_ = pointer.on && Math.hypot(pointer.x - boy.x, pointer.y - boy.y - boy.size * 0.5) < boy.size * 0.5;
    boy.wave = near(boy.wave, greets && !still && (over_ || boy.home % 8 < 2.6) ? 1 : 0, 9, dt);
    // the word is a balloon: it shakes when he lands on it and loses its air when he goes
    const full = (options.intro ? ease(1.0, 1.05, age) : 1) * (1 - ease(0.1, 0.62, pos));
    if (still) hi.air = full;
    else { hi.v += ((full - hi.air) * 150 - hi.v * 11) * dt; hi.air += hi.v * dt; }
    boy.blink = Math.sin(time * 0.83) > 0.992 ? 0.1 : 1;
    boy.gone = 0;
    if (falling) {
      const { T, jump: h, boy: land, gone } = dive(), up = ease(0, JUMP, T), low = ease(LAND - 0.03, LAND + 0.05, T);
      boy.x = mix(to.x, land.x, h); boy.y = mix(to.y, land.y, h) + 4 * 0.26 * h * (1 - h);
      boy.size = mix(boy.size, land.tall, ease(0.15, 1, h));
      boy.sit = (1 - up) + 0.4 * low * (1 - ease(LAND + 0.05, LAND + 0.28, T)); boy.air = up * (1 - low); boy.push = boy.walk = 0;
      boy.yaw = mix(-0.5, 0.1, h); boy.look = mix(-0.4, 0.1, h); boy.nod = 0.3 * boy.air;
      boy.gone = gone;
    }
  };

  const warmUp = dt => {
    strokes.fill(9); brushes.fill(0);
    const add = (n, x0, y0, x1, y1, r, h) => { strokes.set([x0, y0, x1, y1], n * 4); brushes.set([r, h], n * 2); };
    if (pointer.on && age > 0.4) {
      const far = Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py);
      add(0, pointer.px, pointer.py, pointer.x, pointer.y, asp < 0.8 ? 0.11 : 0.15, pointer.fresh || pointer.down ? Math.min(0.26, 0.06 + far * 1.5) : 0.02);
    }
    pointer.px = pointer.x; pointer.py = pointer.y; pointer.fresh = false;
    // his hands and where he sits
    if (boy.size > 0.1 && opened < 0 && !falling) {
      if (boy.push > 0.4 && !falling) { const x = boy.x + Math.sin(boy.yaw) * boy.size * 0.3; add(1, x, boy.y + boy.size * 0.5, x, boy.y + boy.size * 0.5, 0.10, 0.07 * boy.push); }
      if (boy.sit > 0.5) add(2, boy.x, boy.y - 0.03, boy.x, boy.y - 0.03, 0.08, 0.0026 * boy.sit);
    }
    gl.disable(gl.BLEND);
    const at = P.heat.use();
    gl.viewport(0, 0, heat.w, heat.h);
    gl.uniform2f(at.px, 1 / heat.w, 1 / heat.h);
    gl.uniform1f(at.asp, asp);
    gl.uniform1f(at.keep, Math.exp(-dt * 0.62));
    gl.uniform4fv(at.stroke, strokes);
    gl.uniform2fv(at.brush, brushes);
    gl.uniform1f(at.shift, warmUp.moved);
    gl.uniform4fv(at.wet, float ? MATTERS[stuff.worn].wet : [0, 0, 0, 0]);
    bind(0, heat.map, at.old);
    gl.bindFramebuffer(gl.FRAMEBUFFER, heatNext.frame);
    screenful();
    [heat, heatNext] = [heatNext, heat];
    gl.enable(gl.BLEND);
    warmUp.moved = 0;
  };
  warmUp.moved = 0;

  const drawRow = dt => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, row.frame);
    gl.viewport(0, 0, W, H);
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const enter = options.intro ? ease(1.7, 3.1, age) : 1, colour = falling ? dive() : null;
    const list = icons.map((icon, i) => {
      icon.show = near(icon.show, icon.maps ? 1 : 0, 5, dt);
      const mine = showing === i ? clamp(win.cover * 1.2) : 0, x = slotX(i + 1);
      const side = Math.sign(x) || 1;
      return { icon, i, mine, x: x + side * (1 - enter) * 1.1 + (showing >= 0 && showing !== i ? side * open * 1.4 * Math.max(asp, 0.8) : 0), y: middle, size: S };
    });
    drawBalls();
    const near_ = list.filter(it => it.icon.show > 0.01 && it.mine < 1 && Math.abs(it.x) < asp + it.size * 1.3);
    let at = P.shade.use();
    base(at);
    for (const it of near_) poolUnder(at, it.x, it.y - it.size * 1.05, it.size * 1.15, it.size * 0.16, 0.30 * it.icon.show * (1 - it.mine));
    if (boy.size > 0.1 && boy.spot.kind === "ground") poolUnder(at, boy.x, middle - S - 0.005, boy.size * 0.26, boy.size * 0.05, 0.38 * (1 - boy.air) * (1 - boy.melt));
    if (hi.air > 0.02) { const b = hiBox(); poolUnder(at, b.x, b.foot - 0.05, b.w * 0.5, 0.075, 0.26 * Math.min(1, hi.air)); }
    for (const it of near_) {
      const { icon } = it, over_ = pointer.on && Math.abs(pointer.x - it.x) < S * 1.2 && Math.abs(pointer.y - middle) < S * 1.2;
      const tx = clamp(over_ ? (pointer.x - it.x) * 0.55 : 0, -0.3, 0.3) - clamp(vel * 0.16, -0.42, 0.42) + 0.05 * Math.sin(time * 0.6 + it.i * 2), ty = over_ ? clamp((pointer.y - middle) * 0.5, -0.28, 0.28) : 0.035 * Math.cos(time * 0.5 + it.i);
      icon.tilt[0] = near(icon.tilt[0], tx * (1 - it.mine), 9, dt);
      icon.tilt[1] = near(icon.tilt[1], ty * (1 - it.mine), 9, dt);
      icon.warm = near(icon.warm, opened === it.i ? 1 : 0, opened === it.i ? 6 : 1.6, dt);
    }
    for (const [matter, on] of layers()) {
      side = on;
      at = made[matter].app.use();
      base(at);
      for (const it of near_) {
        const { icon } = it;
        bind(0, icon.maps[0], at.color); bind(1, icon.maps[1], at.silver); bind(2, icon.maps[2], at.normals);
        if (at.parts) bind(3, icon.parts, at.parts);
        gl.uniform2f(at.at, it.x, it.y);
        gl.uniform2f(at.tilt, icon.tilt[0], icon.tilt[1]);
        gl.uniform2f(at.sway, icon.sway.x, icon.sway.y);
        gl.uniform1f(at.size, it.size);
        gl.uniform1f(at.warm, Math.max(icon.warm, colour ? ease(0, 0.3, colour.wave - Math.hypot(it.x - colour.land.x, it.y - colour.land.y)) : 0));
        gl.uniform1f(at.show, icon.show);
        gl.uniform1f(at.seed, it.i * 1.7);
        quad();
      }
    }
  };

  /** The next picture of the film, and the light it throws. */
  const drawFilm = dt => {
    const it = inside.reel;
    if (showing < 0 || !win.cover || !it) return;
    let from = null;
    if (!it.film) from = it.next(dt, hand);
    else if (film.readyState >= 2 && film.currentTime !== filmAt) { from = film; filmAt = film.currentTime; it.size(film.videoWidth, film.videoHeight); }
    hand.hit = false;
    if (!from) return;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, filmMap);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    const at = P.light.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, light.frame);
    gl.viewport(0, 0, light.w, light.h);
    gl.uniform2f(at.px, 1 / light.w, 1 / light.h);
    gl.uniform1f(at.soft, seen ? 0.16 : 1);
    bind(3, filmMap, at.film);
    screenful();
    if (opened >= 0) seen = true;
  };

  const drawPage = () => {
    const about = ease(5.35, 6, pos), ring = ringAt(), deep = falling ? dive() : null;
    const hole = deep ? deep.hole : { x: ring.x, y: ring.y, r: mix(0.02, ring.r, spring(about) * ease(0, 0.4, about)) * (1 - pull * 0.05), g: 1 };
    const waved = at => { if (deep) gl.uniform3f(at.wave, deep.land.x, deep.land.y, deep.wave); else gl.uniform3f(at.wave, 0, 0, 0); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    let at = P.page.use();
    base(at);
    bind(0, row.map, at.row);
    gl.uniform1f(at.asp, asp);
    gl.uniform1f(at.glass, 1 - ease(0, 0.6, open));
    gl.uniform1f(at.bend, about * (1 - open));
    gl.uniform1f(at.air, stuff.air);
    bind(6, storyMap, at.story);
    if (deep) { gl.uniform4f(at.lens, deep.lens.x, deep.lens.y, deep.lens.size, deep.seen); gl.uniform2f(at.edge, 0.95 - 0.10 * ease(0, 0.3, deep.k), 1 - ease(0.8, 1, deep.k)); }
    waved(at);
    const turn = ease(0.12, 0.8, about);
    bind(5, outlineMap, at.outline); gl.uniform1f(at.turn, turn);
    gl.uniform3f(at.hole, hole.x, hole.y, hole.r);
    screenful();
    gl.enable(gl.BLEND);

    // each piece is drawn once; while the material changes, once on each side of the wave
    for (const [matter, on] of layers()) { side = on; drawPieces(made[matter], { about, hole, deep, turn, waved }); drawMarbles(matter); }
    side = 0;
    drawSounds();
    if (stuff.drop > 0.02) {
      const { x, y, r } = knob(), R = r * stuff.drop, wob = clamp(Math.abs(stuff.v) * 0.03, 0, 0.12), k = tease.k * tease.k * (3 - 2 * tease.k), from = [x, y - R * 1.4, R * 3.4 * k];
      // from one material to the next, a wave of its own size
      if (k < 1) { ball(tease.was, x, y, R, { wob, swap: [...from, -8] }); ball(tease.now, x, y, R, { wob, swap: [...from, 8] }); }
      else ball(tease.now, x, y, R, { wob });
    }
    if (box.k > 0.01) {
      const small = knob(), full = shelf(), k = box.k, u = 2 / canvas.clientHeight;
      const b = { x: mix(small.x, full.x, k), y: mix(small.y, full.y, k), a: mix(small.r, full.a, k), b: mix(small.r, full.b, k) };
      at = P.box.use();
      base(at);
      bind(0, row.map, at.row);
      gl.uniform4f(at.box, b.x, b.y, b.a, b.b); gl.uniform1f(at.k, clamp(k * 1.5)); gl.uniform1f(at.corner, 26 * u);
      only(b.x, b.y, b.a + 0.14, b.b + 0.14, screenful);
      box.balls.forEach((it, i) => {
        if (it.s < 0.02) return;
        const to = shelf(i), beat = stuff.asked === i ? 0.09 * Math.sin(time * 11) : 0;
        ball(i, mix(small.x, to.x, it.s), mix(small.y, to.y, it.s), to.r * Math.min(it.s, 1.2) * (1 + 0.16 * it.h + beat), { wob: 0.04 * it.h + clamp(Math.abs(it.v) * 0.012, 0, 0.12), shade: 0.8 * clamp(it.s) });
      });
    }
  };

  // ---- the balls that the words of a project leave room for: to choose what is on the screen, to see how far down it is and the arrow to go back
  let marbles = [];
  const spots = page.getElementsByClassName("mt-ball"), springs = new WeakMap();
  /** Looks where they are, once the words of this frame are in their place. */
  const findMarbles = dt => {
    const box = spots.length ? canvas.getBoundingClientRect() : null, u = box && 2 / box.height;
    marbles = Array.from(spots, el => {
      let it = springs.get(el);
      if (!it) springs.set(el, (it = { s: 0, v: 0, h: 0 }));
      const at = el.getBoundingClientRect(), { part, on, arrow, voice } = el.dataset, button = el.closest("button");
      const there = part == null ? 1 : 1 - ease(0.18, 0.44, Math.abs(inside.deep - part)), to = open > 0.55 ? there * (on === "yes" || arrow != null ? 1 : part == null ? 0.56 : 0.72) : 0, n = Math.ceil(dt * 120);
      if (still) it.s = to;
      else for (let i = 0; i < n; i++) { it.v += ((to - it.s) * 190 - it.v * 15) * (dt / n); it.s = Math.max(0, it.s + it.v * (dt / n)); }
      it.h = near(it.h, button?.matches(":hover, :focus-visible") ? 1 : 0, 14, dt);
      return Object.assign(it, { x: ((at.left + at.width / 2 - box.left) * 2 / box.width - 1) * asp, y: 1 - (at.top + at.height / 2 - box.top) * u, r: (at.width / 2) * u, on: on === "yes", arrow: arrow != null, voice: voice != null });
    });
  };
  const drawMarbles = matter => {
    if (showing < 0) return;
    const dye = dyes[showing][1];
    for (const it of marbles) {
      // the arrow is drawn apart, and on a small phone some are not there
      if (it.arrow || it.voice || !it.r) continue;
      ball(matter, it.x, it.y, it.r * it.s * (1 + 0.14 * it.h), { wob: 0.05 * it.h + clamp(Math.abs(it.v) * 0.012, 0, 0.12), dye: it.on ? dye : QUIET, shade: 0.7 * clamp(it.s) });
    }
    // what moves the cut between two halves
    const it = inside.reel, b = screenAt(), r = 0.036 + 0.010 * (it?.grip || 0);
    if (it?.pair && play > 0.3 && win.hole > 0.6) ball(matter, b.x + it.cut * b.a, b.y + b.lift, r * clamp(play), { dye, shade: 1.6, wob: 0.03 });
  };

  /** What sounds: the button of each film and, for the noises of a film, the middle of the screen. */
  const drawSounds = () => {
    if (showing < 0) return;
    const { bands } = sound.voice, swell = 1 + 0.09 * bands[0] + 0.05 * bands[1], b = screenAt();
    for (const it of marbles) if (it.voice) glow(it.x, it.y, it.r * 0.80 * it.s * (1 + 0.05 * it.h) * swell, clamp(it.s), 1);
    if (inside.reel?.voice && win.hole > 0.6) glow(b.x, b.y + b.lift, b.b * 0.42 * (0.8 + 0.2 * clamp(play)) * swell, clamp(play), 0);
  };

  /** What stands on the page, in one material. */
  const drawPieces = (P, { about, hole, deep, turn, waved }) => {
    // the drop: how the word begins
    const intro = options.intro ? clamp(age / 1.05) : 1, born = still ? 1 : spring(intro);
    const c = options.intro ? ease(1.05, 1.75, age) : 1, melt = ease(0.95, 1.3, age);
    let at = P.metal.use();
    base(at);
    bind(0, row.map, at.row); bind(5, outlineMap, at.outline);
    gl.uniform1i(at.his, 0); waved(at); gl.uniform3fv(at.dye, DYES.hi);
    if (melt < 1) {
      gl.uniform2f(at.at, slotX(0), middle);
      gl.uniform1f(at.R, 0.2 * born * (1 - ease(0.75, 1, melt) * 0.75) * (1 - melt));
      gl.uniform1f(at.wob, still ? 0 : (0.05 + 0.10 * (1 - intro)) * (1 - c) + 0.05 * Math.sin(Math.PI * melt));
      gl.uniform1f(at.ra, 0); gl.uniform1f(at.rb, 0); gl.uniform1f(at.shape, 0);
      gl.uniform1f(at.mirror, 0.25 * c); gl.uniform1f(at.shade, 1); gl.uniform1f(at.grainy, 1.4);
      screenful();
    }
    if (about > 0.01 && !(deep?.k > 0.95)) {
      gl.uniform2f(at.at, hole.x, hole.y);
      gl.uniform1f(at.R, 0.1); gl.uniform1f(at.ra, hole.r); gl.uniform1f(at.rb, mix(0.07, lineOf(), about) * hole.g ** 0.8 * (1 + 0.5 * pull));
      gl.uniform1i(at.his, 1); gl.uniform1f(at.turn, turn); gl.uniform1f(at.shape, ease(0, 0.12, about));
      gl.uniform1f(at.wob, still ? 0 : 0.006 + 0.012 * (1 - about) + pull * 0.012);
      gl.uniform1f(at.mirror, 0.8); gl.uniform1f(at.shade, deep ? 0.6 * (1 - ease(0, 1, deep.wave)) : 0.6); gl.uniform1f(at.grainy, 1.3);
      screenful();
    }

    if (showing >= 0 && win.cover > 0) {
      const b = windowBox(), it = inside.reel, waiting = (loud && film.readyState < 3) || (inside.asked > 0.6 && !seen), far = it?.film && !it.pair ? (film.duration ? film.currentTime / film.duration : 0) : (it?.far ?? -0.3);
      at = P.window.use();
      base(at);
      bind(0, row.map, at.row); bind(3, filmMap, at.film); bind(4, light.map, at.light);
      gl.uniform3fv(at.dye, dyes[showing][0]); gl.uniform2f(at.at, b.x, b.y); gl.uniform2f(at.tip, win.x, win.y); gl.uniform2f(at.full, b.a, b.b);
      gl.uniform4f(at.box, b.A, b.B, b.A - b.rim, b.B - (b.B - b.b) * clamp(win.s));
      gl.uniform4f(at.groove, b.groove, b.long, far, waiting ? 1 : 0);
      gl.uniform4fv(at.cell, it?.cell || [0, 0, 1, 1]); gl.uniform2f(at.pair, it?.pair ? 1 : 0, (it?.cut || 0) * b.a);
      gl.uniform1f(at.curve, b.curve); gl.uniform1f(at.rim, b.rim); gl.uniform1f(at.hole, win.hole > 0.996 ? 1 : win.hole);
      gl.uniform1f(at.cover, win.cover); gl.uniform1f(at.grow, clamp(win.s) ** 3); gl.uniform1f(at.lift, b.lift); gl.uniform1f(at.play, play);
      gl.uniform1f(at.wob, still ? 0 : 0.0016 + clamp(Math.abs(win.v) * 0.006, 0, 0.022));
      gl.uniform1f(at.filmAsp, it?.asp || 16 / 9);
      screenful();
    }
    const letters_ = (map, it, b, air, cast, seed, dye) => {
      const k = 0.94 + 0.06 * air;
      at = P.word.use();
      base(at);
      bind(0, row.map, at.row); bind(1, map, at.word);
      gl.uniform4f(at.box, b.x, b.y, b.w * k, b.h * k);
      gl.uniform2f(at.sway, it.sway?.x || 0, it.sway?.y || 0);
      gl.uniform2f(at.texel, 1 / it.w, 1 / it.h);
      gl.uniform1f(at.air, air); gl.uniform1f(at.under_, cast); gl.uniform1f(at.seed, seed); gl.uniform3fv(at.dye, dye);
      quad();
    };
    marbles.forEach(it => { if (it.arrow && it.s > 0.02) { const k = (it.r * 2.3 * it.s * (1 + 0.12 * it.h)) / arrow.w; letters_(arrow.map, arrow, { x: it.x, y: it.y, w: arrow.w * k, h: arrow.h * k }, 1, 0.1, 2.2, dyes[showing][1]); } });
    if (word.ready && word.air > 0.02) letters_(wordMap, word, wordBox(), word.air, 0.1, 1.3 + showing, dyes[showing][1]);
    if (hi.air > 0.02) letters_(hiMap, hi, hiBox(), hi.air, 0, 0, DYES.hi);
    if (boy.size > 0.06 && boy.gone < 1.1) {
      const { J, hf, hu } = joints({ ...boy, time });
      at = P.boy.use();
      base(at);
      bind(0, row.map, at.row);
      gl.uniform3fv(at.J, J); gl.uniform3fv(at.hf, hf); gl.uniform3fv(at.hu, hu);
      gl.uniform2f(at.at, boy.x, boy.y); gl.uniform1f(at.size, boy.size); gl.uniform3fv(at.dye, DYES.boy);
      gl.uniform2f(at.sway, boy.sway.x * 0.5, boy.sway.y * 0.5);
      gl.uniform1f(at.melt, boy.melt); gl.uniform1f(at.alive, boy.blink); gl.uniform1f(at.gone, boy.gone);
      screenful();
    }
  };

  const frame = dt => {
    measure();
    const p0 = pos + drift;
    think(dt);
    options.onFrame({ place, pos, open, falling, about: ease(5.7, 6, pos) * (1 - ease(0, 0.1, falling)), dark: pull * 0.5, hello: 1 - ease(0.05, 0.4, pos), ready: options.intro ? ease(1.7, 2.4, age) : 1, words: 50 - wordBox().base * 50, ring: ringAt().r, deep: inside.deep });
    findMarbles(dt);
    listenTo(dt);
    warmUp.moved = ((pos + drift - p0) * D) / (2 * asp);
    warmUp(dt);
    drawFilm(dt);
    drawRow(dt);
    drawPage();
  };
  const tick = now => {
    if (over) return;
    raf = requestAnimationFrame(tick);
    const real = (now - last) / 1000;
    last = now;
    frame(clamp(real, 0.001, 0.05));
    // A computer that cannot follow gets a slightly softer picture. If it was only busy for a moment, it gets the good one back.
    if (real > 0.2) return;
    if (++frames < 40) { slow = 0; return; }
    slow = mix(slow || real, Math.min(real, 0.034), 0.06);
    if (slow > 0.0225 && scale > 0.6) { scale *= 0.86; slow = 0; frames = 0; }
    else if (scale < 1 && frames > 300 && slow < 0.0176 && tries) { tries--; scale = Math.min(1, scale / 0.86); slow = 0; frames = 0; }
  };
  const start = () => { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const onHide = () => { if (document.hidden) cancelAnimationFrame(raf); else start(); };
  document.addEventListener("visibilitychange", onHide);
  measure();
  start();
  if (first > 1) paintGrain();
  options.onMatter(MATTERS[first]);
  options.onReady();

  return {
    go: to => { show(null); inside.hop = -1; go(to); pos0 = clamp(to, 0, ABOUT); },
    next: by => { if (opened >= 0) return; inside.hop = -1; if (by > 0 && place === ABOUT) return fall(); go(Math.round(aim) + by); pos0 = aim; },
    open: show, fall, hop, choose,
    /** How far down the open project has been scrolled, in parts. */
    deep: to => { inside.aim = to; },
    /** All the materials that there are, for the box. */
    matters: MATTERS.map(({ id, name }) => ({ id, name })),
    /** Everything turns into another material. */
    turn: (id, atOnce) => {
      const to = matterOf(id);
      if (falling || lost.has(to)) return;
      if (to === stuff.worn) { stuff.asked = -1; return options.onMatter(MATTERS[to]); }
      if (atOnce) { paintGrain(); part(); pour(to, true); Object.assign(stuff, { worn: to, was: to, gone: 1, floor: [...MATTERS[to].floor] }); } else stuff.asked = to;
      options.onMatter(MATTERS[to]);
    },
    /** The box of the corner. */
    unbox: open => { box.open = open; if (!open) box.hover = -1; },
    /** The hand is over the drop or over one of the balls. */
    tempt: (near, i = -1) => { stuff.near = near; box.hover = i; },
    /** The whole film with its sound; again, to stop and go on. */
    listen: () => {
      if (opened < 0 || !apps[opened].film) return;
      sound.follow(film, apps[opened].film);
      if (!loud) put(apps[opened].film, true);
      else if (film.paused) { film.play().catch(() => {}); options.onFilm("playing"); }
      else { film.pause(); options.onFilm("paused"); }
    },
    /** For the tests: time by hand, and what is going on inside a project. */
    peek: () => ({ inside, seen, win, play, hand, voice: sound.voice }),
    step: (seconds, fps = 60) => { cancelAnimationFrame(raf); for (let i = 0; i < seconds * fps - 0.001; i++) frame(1 / fps); },
    dispose: () => {
      over = true;
      cancelAnimationFrame(raf);
      clearTimeout(wheelTimer);
      document.removeEventListener("visibilitychange", onHide);
      for (const [name, act] of Object.entries(heard)) page.removeEventListener(name, act);
      inside.reel?.stop();
      sound.close();
      film.pause();
      film.removeAttribute("src");
      film.load();
      kit.dispose();
    },
  };
}
