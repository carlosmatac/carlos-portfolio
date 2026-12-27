/*
 * The home page: one drop of liquid metal that does everything.
 * It falls in, becomes the C of Carlos, melts into a little figure that pushes the apps by, opens as a ring around the words
 * about him and ends as the hole that leads to the Journey. Everything is cold silver; colour only comes out where it is touched.
 *
 * Space: the screen is 2 units high, 0,0 in the middle. The row has six places: 0 is the C, 1 to 5 the apps, and 6 is place 0
 * again, now with the ring. `pos` is the place in the middle of the screen.
 */
import { APP, APP_VERT, BOY, HEAT, LIGHT, METAL, PAGE, SHADE, WINDOW, WORD, WORD_VERT } from "./shaders";
import { joints } from "./figure";
import { toolbox } from "./gl";
import { outline } from "./outline";
import { inflate } from "./word";

const SLOTS = 6, ABOUT = 6, FALL_PULL = 620;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const near = (now, to, speed, dt) => to + (now - to) * Math.exp(-speed * dt);
const wrap = (v, n) => ((v % n) + n) % n;
/** Out of a jump with a little spring. */
const spring = k => 1 - Math.exp(-6 * k) * Math.cos(9 * k);

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ apps: { id: string, word: string[], loop: string, film?: string }[], family: string, intro: boolean, start: number, still: boolean, mouth?: string,
 *   onPlace: (place: number) => void, onOpen: (app: number | null) => void,
 *   onFilm: (state: "silent" | "playing" | "paused" | "failed") => void, onTouch: () => void, onReady: () => void, onFall: () => void,
 *   onFrame: (frame: { place: number, pos: number, open: number, falling: number, about: number, dark: number, hello: number, ready: number, words: number, ring: number }) => void }} options
 */
export function mount(canvas, options) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const { apps, still } = options, kit = toolbox(gl), { bind } = kit;
  const float = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const P = {
    heat: kit.program(HEAT), app: kit.program(APP, APP_VERT), shade: kit.program(SHADE), page: kit.program(PAGE),
    metal: kit.program(METAL), word: kit.program(WORD, WORD_VERT), boy: kit.program(BOY),
    light: kit.program(LIGHT), window: kit.program(WINDOW),
  };
  const heatOf = () => (float ? kit.surface(gl.R16F, gl.RED, gl.HALF_FLOAT) : kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE));
  let heat = heatOf(), heatNext = heatOf();
  const row = kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), light = kit.surface(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
  light.fit(32, 18);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // The words lie on top of the canvas, so the page itself is what listens: the wheel and the finger work over them too.
  const page = canvas.parentElement;
  let over = false, raf = 0, W = 0, H = 0, U = 1, asp = 1, scale = 1, S = 0.46, D = 1.12, middle = 0.05;
  let time = 0, last = 0, pos = options.start, aim = options.start, vel = 0, drift = 0, rest = 0, age = options.intro ? 0 : 99;
  let open = 0, opened = -1, showing = -1, play = 0, pull = 0, falling = 0, fell = false, place = -1, resting = 0;
  let slow = 0, frames = 0, tries = 2;
  const pointer = { x: 0, y: 0, px: 0, py: 0, on: false, down: null, fresh: false, seen: 0 };
  const strokes = new Float32Array(16), brushes = new Float32Array(8);

  // ---- what closes around the words about him: his C, his profile or a line drawn by hand
  const MOUTHS = ["c", "profile", "line"], outlineMap = kit.texture(), profile = outline();
  let mouth = Math.max(0, MOUTHS.indexOf(options.mouth));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, profile.n, profile.n, 0, gl.RED, gl.FLOAT, profile.data);
  /** Where he sits on it, from its middle and in its own size. */
  const SEATS = [{ x: 0.72, y: -0.62 }, { x: 0.80, y: 0.58 }, { x: 1.10, y: 0.66 }];

  // ---- the apps
  const picture = (src, premultiply) => {
    const map = kit.texture(gl.LINEAR_MIPMAP_LINEAR), image = new Image();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    image.src = src;
    return image.decode().then(() => {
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
  const icons = apps.map(() => ({ maps: null, show: 0, warm: 0, tilt: [0, 0] }));
  Promise.all(apps.map((app, i) => Promise.all(["color", "silver", "normal"].map(part => picture(`/images/apps/${app.id}-${part}.${part === "normal" ? "jpg" : "webp"}`, part !== "normal")))
    .then(maps => { icons[i].maps = maps; }).catch(() => {})));

  // ---- the film of the app that is open, first a silent piece of it and, if asked, all of it with its sound
  const film = document.createElement("video"), filmMap = kit.texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 5, 7, 255]));
  Object.assign(film, { playsInline: true, preload: "none", crossOrigin: "anonymous" });
  let filmAt = -1, seen = false, loud = false;
  const put = (src, sound) => {
    loud = sound;
    if (film.dataset.of !== src) { film.dataset.of = src; film.src = src; }
    Object.assign(film, { muted: !sound, loop: !sound, currentTime: 0 });
    filmAt = -1;
    options.onFilm(sound ? "playing" : "silent");
    film.play().catch(() => { if (loud && film.paused) options.onFilm("paused"); });
  };
  film.addEventListener("ended", () => { if (opened >= 0) put(apps[opened].loop, false); });
  film.addEventListener("error", () => { if (loud && opened >= 0) { put(apps[opened].loop, false); options.onFilm("failed"); } });
  /** The screen itself: a liquid spring between the app (0) and its final size (1), the opening and how much metal covers the app. */
  const win = { s: 0, v: 0, hole: 0, cover: 0, x: 0, y: 0 };

  // ---- its name, blown up
  const wordMap = kit.texture(), word = { w: 1, h: 1, pad: 0, size: 1, air: 0, age: 0, ready: false };
  const blown = new Map();
  /** Slow enough to be noticed (some 50 ms), so it is done while nothing moves, before anyone opens the app. */
  const letters = i => {
    const key = `${i} ${asp < 0.8}`;
    if (blown.has(key)) return blown.get(key);
    const lines = asp < 0.8 ? apps[i].word : [apps[i].word.join(" ")], many = lines.join(" ").length > 12 && asp >= 0.8 ? apps[i].word : lines;
    const it = inflate(many, options.family, asp < 0.8 ? 760 : 1100);
    blown.set(key, it);
    return it;
  };
  const blow = i => {
    const it = letters(i);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, wordMap);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, it.w, it.h, 0, gl.RG, gl.FLOAT, it.data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    Object.assign(word, it, { air: 0, age: 0, ready: true });
  };

  // ---- the little figure
  const boy = { spot: { kind: "ground", k: 0, dir: 1 }, from: null, hop: 1, high: 0.3, x: 0, y: 0, yaw: 0, look: 0, phase: 0, walk: 0, push: 0, sit: 0, air: 0, size: 0, melt: 1, blink: 1 };
  const slotX = k => {
    // The nearest of the endless copies of a place. Place 0 only takes room while the C or the ring are in it.
    const round = SLOTS - ease(0.15, 1, pos) * (1 - ease(5, 5.85, pos));
    return (wrap(k - pos - drift + round / 2, round) - round / 2) * D;
  };
  const ringAt = () => ({ x: 0, y: middle - 0.02, r: Math.min([0.72, 0.74, 0.66][mouth], (1 - 176 / canvas.clientHeight - middle - lineOf()) / [0.98, 1.05, 1.02][mouth], asp * [0.84, 0.87, 0.72][mouth]) });
  /** Half the thickness of that line. */
  const lineOf = () => (asp < 0.8 ? 0.6 : 1) * [0.085, 0.031, 0.042][mouth];
  const where = spot => {
    const floor = middle - S, big = S * 0.8;
    if (spot.kind === "app") {
      if (showing !== spot.k - 1 || !win.s) return { x: slotX(spot.k) + S * 0.30, y: middle + S, yaw: -0.15 };
      const b = windowBox();
      return { x: b.x + mix(S * 0.30, b.A * 0.52, clamp(win.s)), y: b.y + b.B, yaw: -0.15 };
    }
    if (spot.kind === "ring") { const r = ringAt(), seat = mouth || asp > 0.8 ? SEATS[mouth] : { x: 0.6, y: 0.8 }; return { x: r.x + seat.x * r.r, y: r.y + seat.y * r.r + lineOf(), yaw: -0.5 }; }
    if (spot.kind === "hole") return { x: 0, y: middle - 0.1, yaw: 0 };
    return { x: slotX(spot.k) + spot.dir * (S + big * 0.24), y: floor + 0.004, yaw: -spot.dir * 1.25 };
  };
  /** Where the screen of an app ends up: to the right of its words or, on a phone, above them. */
  const screenAt = () => {
    const tall = asp < 0.8, rim = tall ? 0.044 : 0.074, chin = rim * 1.5, shape = 16 / 9;
    const b = tall ? (asp - 0.07 - rim) / shape : Math.min(0.62, (asp * 0.6 - rim) / shape), a = b * shape, A = a + rim, B = b + (rim + chin) / 2;
    return { a, b, A, B, rim, lift: (chin - rim) / 2, curve: tall ? 0.09 : 0.15, x: tall ? 0 : asp * 0.94 - A - rim * 0.6, y: tall ? 0.63 - B : -0.03, groove: B - chin * 0.3, long: a * 0.36 };
  };
  /** The same, right now. */
  const windowBox = () => {
    const to = screenAt(), k = win.s, f = clamp(k);
    return { ...to, x: mix(slotX(showing + 1), to.x, k), y: mix(middle, to.y, k), A: mix(S, to.A, k), B: mix(S, to.B, k), lift: to.lift * f, curve: mix(S * 0.36, to.curve, f), groove: to.groove + mix(S, to.B, k) - to.B };
  };
  /** Its name stands on the words, left of the screen or under it. The baseline is where the words begin. */
  const wordBox = () => {
    const tall = asp < 0.8, to = screenAt(), left = tall ? -asp + 0.05 : -asp * 0.92, room = tall ? asp * 2 - 0.1 : to.x - to.A - 0.19 - left;
    const unit = Math.min(room / (word.w - word.pad * 2), (tall ? 0.24 : 0.36) / word.size), w = word.w * unit, h = word.h * unit, base = tall ? to.y - to.B - 0.10 - word.size * 0.72 * unit * (word.lines || 1) : 0.06;
    return { x: left + w / 2 - word.pad * unit, y: base + h / 2 - (word.pad + word.size * 0.36) * unit, w, h, base };
  };
  const inWindow = (x, y) => { const b = screenAt(); return Math.abs(x - b.x) < b.a && Math.abs(y - b.y - b.lift) < b.b; };
  const onGroove = (x, y) => { const b = screenAt(); return Math.abs(x - b.x) < b.long + 0.05 && Math.abs(y - b.y + b.groove) < 0.055; };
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
    if (!soft) resting = 0;
    if (age < 3) age = Math.max(age, 2.2);
    pull = 0;
  };
  const show = i => {
    if (opened === i || falling) return;
    frames = -40;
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
    blow(i);
    seen = false;
    play = 0;
    put(apps[i].loop, false);
    options.onOpen(i);
  };
  const fall = () => {
    if (falling) return;
    aim = ABOUT;
    falling = 0.0001;
    send({ kind: "hole", k: 0, dir: 1 }, 0.3);
  };
  /** Is there something to press here? */
  const handy = (x, y) => (falling ? false : opened >= 0 ? inWindow(x, y) || onGroove(x, y) : place < ABOUT && (hit(x, y) >= 0 || (place === 0 && Math.hypot(x, y - middle) < S)));
  const hit = (x, y) => {
    for (let i = 0; i < apps.length; i++) if (Math.abs(x - slotX(i + 1)) < S && Math.abs(y - middle) < S) return i;
    return -1;
  };
  const toUnits = e => { const b = canvas.getBoundingClientRect(); return [((e.clientX - b.left) / b.width * 2 - 1) * asp, 1 - ((e.clientY - b.top) / b.height) * 2]; };

  const settle = () => {
    const from = pos0, d = aim - from;
    aim = clamp(Math.abs(d) < 0.1 ? Math.round(from) : d > 0 ? Math.ceil(aim - 0.1) : Math.floor(aim + 0.1), 0, ABOUT);
    pos0 = aim;
  };
  let pos0 = pos, wheelTimer = 0;
  const onWheel = e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
    if (falling) return;
    if (opened >= 0) { if (Math.abs(d) > 24 && open > 0.9) show(null); return; }
    if (age < 2.2) age = 2.2;
    if (aim >= ABOUT && d > 0) { if (resting > 0.55) { pull += d / FALL_PULL; if (pull >= 1) fall(); } return; }
    pull = 0;
    aim = clamp(aim + clamp(d, -260, 260) / 520, 0, ABOUT);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(settle, 130);
  };
  const onDown = e => {
    if (e.button) return;
    const [x, y] = toUnits(e);
    pointer.down = { x, y, aim: pos, axis: 0, t: performance.now(), id: e.pointerId, bare: e.target === canvas, seek: opened >= 0 && e.target === canvas && onGroove(x, y) };
    if (pointer.down.seek) seek(x);
    Object.assign(pointer, { x, y, px: x, py: y, on: true });
    if (age < 2.2) age = 2.2;
  };
  const onMove = e => {
    const [x, y] = toUnits(e), d = pointer.down;
    pointer.x = x; pointer.y = y; pointer.on = true; pointer.fresh = true; pointer.seen = time;
    if (d?.seek) return seek(x);
    if (!d) page.style.cursor = e.target === canvas && handy(x, y) ? "pointer" : "";
    if (!d || falling || opened >= 0) return;
    const dx = x - d.x, dy = y - d.y;
    if (!d.axis && Math.hypot(dx, dy) > 0.03) { d.axis = Math.abs(dx) >= Math.abs(dy) ? 1 : 2; page.setPointerCapture?.(d.id); }
    if (!d.axis) return;
    const far = d.axis === 1 ? -dx / D : dy / (D * 0.9);
    d.far = far;
    if (d.aim + far > ABOUT && resting > 0.4) pull = clamp((d.aim + far - ABOUT) * 1.7);
    aim = clamp(d.aim + far, -0.15, ABOUT + 0.06);
  };
  const onUp = e => {
    const d = pointer.down;
    pointer.down = null;
    if (e.pointerType !== "mouse") pointer.on = false;
    if (!d || falling) return;
    if (d.axis) {
      if (pull > 0.62) return fall();
      pull = 0;
      const quick = performance.now() - d.t < 320 && Math.abs(d.far) > 0.06, base = Math.round(d.aim);
      aim = clamp(quick ? base + Math.sign(d.far) : Math.round(d.aim + d.far + Math.sign(d.far) * 0.22), 0, ABOUT);
      pos0 = aim;
      return;
    }
    if (e.type === "pointercancel" || !d.bare || d.seek) return;
    const [x, y] = toUnits(e);
    if (Math.abs(x - boy.x) < boy.size * 0.2 && y > boy.y - 0.03 && y < boy.y + boy.size && boy.size > 0.1 && boy.hop >= 1) { boy.from = { x: boy.x, y: boy.y, pos: pos + drift }; boy.hop = 0; boy.high = 0.3; return; }
    if (opened >= 0) return Math.hypot(x - d.x, y - d.y) < 0.08 && inWindow(x, y) ? options.onTouch() : show(null);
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
  const base = at => { gl.uniform2f(at.res, W, H); gl.uniform1f(at.U, U); if (at.t) gl.uniform1f(at.t, time); if (at.heat) bind(7, heat.map, at.heat); };
  const screenful = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const poolUnder = (at, x, y, w, h, dark) => { gl.uniform4f(at.pool, x, y, w, h); gl.uniform1f(at.dark, dark); screenful(); };

  const think = dt => {
    const before = pos;
    time += dt; age += dt;
    // the row follows with a spring, never past the end
    const w = still ? 40 : pointer.down?.axis ? 16 : 6.6;
    vel += (w * w * (aim - pos) - 2 * w * vel) * dt;
    pos += vel * dt;
    if (Math.abs(aim - pos) < 0.0006 && Math.abs(vel) < 0.002) { pos = aim; vel = 0; }
    const about = ease(5.35, 6, pos);
    // around the ring the apps keep going, slowly
    if (about > 0.98 && !falling) { if (!still) drift += dt * 0.085; } else if (!falling) { const full = Math.round(drift / SLOTS) * SLOTS; drift = near(drift, full, 7, dt); if (Math.abs(drift - full) < 0.001) drift = 0; }
    resting = pos === aim ? resting + dt : 0;
    if (!pointer.down) pull = Math.max(0, pull - dt * 0.9);
    const now = Math.round(clamp(pos, 0, ABOUT));
    if (now !== place) { place = now; options.onPlace(place); }

    if (falling) {
      falling = Math.min(1, falling + dt / (still ? 0.5 : 1.5));
      if (falling >= 1 && !fell) { fell = true; options.onFall(); }
    }
    open = near(open, opened >= 0 ? 1 : 0, opened >= 0 ? 5.5 : 7.5, dt);
    if (Math.abs(open - (opened >= 0 ? 1 : 0)) < 0.001) open = opened >= 0 ? 1 : 0;
    // the metal runs over the app, stretches and opens; to close, the other way round
    const wide = opened >= 0 ? win.cover > 0.55 : win.hole > 0.35, seeing = opened >= 0 && win.s > 0.55;
    win.cover = opened >= 0 || win.s > 0.04 ? Math.min(1, win.cover + dt * (still ? 60 : 2.6)) : Math.max(0, win.cover - dt * 3.4);
    if (still) { win.s = win.hole = opened >= 0 ? 1 : 0; win.v = 0; }
    else {
      win.v += ((wide ? 1 : 0) - win.s) * 92 * dt - win.v * 12.5 * dt;
      win.s += win.v * dt;
      win.hole = near(win.hole, seeing ? 1 : 0, seeing ? 5 : 12, dt);
      if (opened < 0 && win.s < 0.004 && !wide) { win.s = Math.max(0, win.s); if (win.s < 0.004 && win.v < 0) win.s = win.v = 0; }
    }
    if (opened < 0 && !win.s && !win.cover) { win.hole = 0; if (!film.paused) film.pause(); }
    play = near(play, opened >= 0 && seen ? 1 : 0, opened >= 0 ? 4.5 : 9, dt);
    word.air = near(word.air, opened >= 0 && win.s > 0.6 ? 1 : 0, opened >= 0 ? 4.6 : 12, dt);

    // who is where
    const moving = Math.abs(aim - pos) > 0.03 || !!pointer.down?.axis;
    if (falling) { /* on his way down */ } else if (opened >= 0) { send({ kind: "app", k: opened + 1, dir: 1 }, 0.26); rest = 1; }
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
      else if (place === 0) send({ kind: "ground", k: 0, dir: 1 });
    }
    const to = where(boy.spot), was = { x: boy.x, y: boy.y };
    if (boy.hop < 1) {
      boy.hop = Math.min(1, boy.hop + dt / (boy.spot.kind === "hole" ? 0.9 : 0.46));
      const h = boy.hop, fx = boy.from.x - (pos + drift - boy.from.pos) * D * (boy.spot.kind === "ring" || boy.spot.kind === "hole" || opened >= 0 ? 0 : 1);
      boy.x = mix(fx, to.x, h); boy.y = mix(boy.from.y, to.y, h * h * (3 - 2 * h)) + 4 * boy.high * h * (1 - h);
    } else { boy.x = to.x; boy.y = to.y; }
    const flying = boy.hop < 1, seated = !flying && boy.spot.kind !== "ground" && boy.spot.kind !== "hole", pushing = !flying && boy.spot.kind === "ground" && moving && boy.spot.k !== 0;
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
    const born = ease(0.32, 0.78, pos) * (age > 2 ? 1 : 0);
    boy.melt = 1 - ease(0.45, 0.85, pos);
    boy.size = S * 0.8 * (0.35 + 0.65 * born) * (born > 0 ? 1 : 0) * (falling ? 1 - ease(0.36, 0.56, falling) : 1);
    boy.blink = Math.sin(time * 0.83) > 0.992 ? 0.1 : 1;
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
    if (boy.size > 0.1 && opened < 0) {
      if (boy.push > 0.4) { const x = boy.x + Math.sin(boy.yaw) * boy.size * 0.3; add(1, x, boy.y + boy.size * 0.5, x, boy.y + boy.size * 0.5, 0.10, 0.07 * boy.push); }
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
    const enter = options.intro ? ease(1.7, 3.1, age) : 1;
    const list = icons.map((icon, i) => {
      icon.show = near(icon.show, icon.maps ? 1 : 0, 5, dt);
      const mine = showing === i ? clamp(win.cover * 1.2) : 0, x = slotX(i + 1);
      const side = Math.sign(x) || 1;
      return { icon, i, mine, x: x + side * (1 - enter) * 1.1 + (showing >= 0 && showing !== i ? side * open * 1.4 * Math.max(asp, 0.8) : 0), y: middle, size: S };
    });
    const near_ = list.filter(it => it.icon.show > 0.01 && it.mine < 1 && Math.abs(it.x) < asp + it.size * 1.3);
    let at = P.shade.use();
    base(at);
    for (const it of near_) poolUnder(at, it.x, it.y - it.size * 1.05, it.size * 1.15, it.size * 0.16, 0.30 * it.icon.show * (1 - it.mine));
    if (boy.size > 0.1 && boy.spot.kind === "ground") poolUnder(at, boy.x, middle - S - 0.005, boy.size * 0.26, boy.size * 0.05, 0.38 * (1 - boy.air) * (1 - boy.melt));
    at = P.app.use();
    base(at);
    for (const it of near_) {
      const { icon } = it, over_ = pointer.on && Math.abs(pointer.x - it.x) < S * 1.2 && Math.abs(pointer.y - middle) < S * 1.2;
      const tx = clamp(over_ ? (pointer.x - it.x) * 0.55 : 0, -0.3, 0.3) - clamp(vel * 0.16, -0.42, 0.42) + 0.05 * Math.sin(time * 0.6 + it.i * 2), ty = over_ ? clamp((pointer.y - middle) * 0.5, -0.28, 0.28) : 0.035 * Math.cos(time * 0.5 + it.i);
      icon.tilt[0] = near(icon.tilt[0], tx * (1 - it.mine), 9, dt);
      icon.tilt[1] = near(icon.tilt[1], ty * (1 - it.mine), 9, dt);
      icon.warm = near(icon.warm, opened === it.i ? 1 : 0, opened === it.i ? 6 : 1.6, dt);
      bind(0, icon.maps[0], at.color); bind(1, icon.maps[1], at.silver); bind(2, icon.maps[2], at.normals);
      gl.uniform2f(at.at, it.x, it.y);
      gl.uniform2f(at.tilt, icon.tilt[0], icon.tilt[1]);
      gl.uniform1f(at.size, it.size);
      gl.uniform1f(at.warm, icon.warm);
      gl.uniform1f(at.show, icon.show);
      gl.uniform1f(at.seed, it.i * 1.7);
      quad();
    }
  };

  /** The next picture of the film, and the light it throws. */
  const drawFilm = () => {
    if (showing < 0 || !win.cover || film.readyState < 2 || film.currentTime === filmAt) return;
    filmAt = film.currentTime;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, filmMap);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, film);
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
    const about = ease(5.35, 6, pos), swallow = falling ? Math.pow(ease(0.34, 0.95, falling), 2.2) : 0, ring = ringAt();
    const dark = falling ? ease(0, 0.4, falling) : 0.9 * ease(0, 1, pull) ** 1.5;
    const r = mix(0.02, ring.r, spring(about) * ease(0, 0.4, about)) * (1 - pull * 0.05) + swallow * (Math.hypot(asp, 1) + 0.6);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    let at = P.page.use();
    base(at);
    bind(0, row.map, at.row);
    gl.uniform1f(at.asp, asp);
    gl.uniform1f(at.glass, 1 - ease(0, 0.6, open));
    gl.uniform1f(at.bend, about * (1 - open));
    gl.uniform1f(at.dark, dark);
    const shut = falling ? ease(0, 0.3, falling) : ease(0, 0.85, pull), turn = ease(0.12, 0.8, about), gap = mouth ? 0 : 0.733 * (1 - shut) * turn;
    gl.uniform1i(at.mouth, mouth); bind(5, outlineMap, at.outline); gl.uniform1f(at.gap, gap); gl.uniform1f(at.turn, turn);
    gl.uniform3f(at.hole, ring.x, ring.y, r);
    screenful();
    gl.enable(gl.BLEND);

    // the drop
    const intro = options.intro ? clamp(age / 1.05) : 1, born = still ? 1 : spring(intro);
    const c = options.intro ? ease(1.05, 1.75, age) : 1, melt = ease(0.08, 0.72, pos), up = asp < 0.8 ? 0.16 : 0.10;
    at = P.metal.use();
    base(at);
    bind(0, row.map, at.row); bind(5, outlineMap, at.outline);
    gl.uniform1i(at.mouth, 0);
    if (melt < 1) {
      // On the way out the C closes into a drop that runs down to where the figure comes up.
      const size = Math.min(0.40, asp * 0.62), g = where({ kind: "ground", k: 0, dir: 1 }), k = ease(0.35, 1, melt), x = slotX(0);
      gl.uniform2f(at.at, mix(x, g.x, k), mix(middle + up * c, g.y + S * 0.3, k * k));
      gl.uniform1f(at.R, mix(0.2 * born, S * 0.22, melt) * (1 - ease(0.75, 1, melt) * 0.75));
      gl.uniform1f(at.ra, size * 0.75 * mix(0.45, 1, c)); gl.uniform1f(at.rb, size * 0.25);
      gl.uniform1f(at.gap, 0.733 * c);
      const bent = c * (1 - ease(0.05, 0.6, melt));
      gl.uniform1f(at.shape, bent < 0.05 ? 0 : bent);
      gl.uniform1f(at.wob, still ? 0 : (0.05 + 0.10 * (1 - intro)) * (1 - c) + 0.05 * Math.sin(Math.PI * clamp(melt)) + 0.004);
      gl.uniform1f(at.mirror, 0.25 * c); gl.uniform1f(at.shade, 1);
      screenful();
    }
    if (about > 0.01) {
      gl.uniform2f(at.at, ring.x, ring.y);
      gl.uniform1f(at.R, 0.1); gl.uniform1f(at.ra, r); gl.uniform1f(at.rb, mix(0.07, lineOf(), about) * (1 + swallow * 2) * (1 + 0.5 * pull));
      gl.uniform1i(at.mouth, mouth); gl.uniform1f(at.turn, turn); gl.uniform1f(at.gap, gap); gl.uniform1f(at.shape, ease(0, 0.12, about));
      gl.uniform1f(at.wob, still ? 0 : 0.006 + 0.012 * (1 - about) + pull * 0.012);
      gl.uniform1f(at.mirror, 0.8); gl.uniform1f(at.shade, 0.6 * (1 - dark));
      screenful();
    }

    if (showing >= 0 && win.cover > 0) {
      const b = windowBox(), waiting = loud && film.readyState < 3;
      at = P.window.use();
      base(at);
      bind(3, filmMap, at.film); bind(4, light.map, at.light);
      gl.uniform2f(at.at, b.x, b.y); gl.uniform2f(at.tip, win.x, win.y); gl.uniform2f(at.full, b.a, b.b);
      gl.uniform4f(at.box, b.A, b.B, b.A - b.rim, b.B - (b.B - b.b) * clamp(win.s));
      gl.uniform4f(at.groove, b.groove, b.long, film.duration ? film.currentTime / film.duration : 0, waiting ? 1 : 0);
      gl.uniform1f(at.curve, b.curve); gl.uniform1f(at.rim, b.rim); gl.uniform1f(at.hole, win.hole > 0.996 ? 1 : win.hole);
      gl.uniform1f(at.cover, win.cover); gl.uniform1f(at.grow, clamp(win.s) ** 3); gl.uniform1f(at.lift, b.lift); gl.uniform1f(at.play, play);
      gl.uniform1f(at.wob, still ? 0 : 0.0016 + clamp(Math.abs(win.v) * 0.006, 0, 0.022));
      gl.uniform1f(at.filmAsp, film.videoWidth ? film.videoWidth / film.videoHeight : 16 / 9);
      screenful();
    }
    if (word.ready && word.air > 0.02) {
      const b = wordBox(), k = 0.94 + 0.06 * word.air;
      at = P.word.use();
      base(at);
      bind(0, wordMap, at.word); bind(1, row.map, at.row);
      gl.uniform4f(at.box, b.x, b.y, b.w * k, b.h * k);
      gl.uniform2f(at.texel, 1 / word.w, 1 / word.h);
      gl.uniform1f(at.air, word.air);
      quad();
    }
    if (boy.size > 0.06) {
      const { J, hf, hu } = joints({ ...boy, time });
      at = P.boy.use();
      base(at);
      gl.uniform3fv(at.J, J); gl.uniform3fv(at.hf, hf); gl.uniform3fv(at.hu, hu);
      gl.uniform2f(at.at, boy.x, boy.y); gl.uniform1f(at.size, boy.size);
      gl.uniform1f(at.melt, boy.melt); gl.uniform1f(at.alive, boy.blink);
      screenful();
    }
  };

  const frame = dt => {
    measure();
    const p0 = pos + drift;
    think(dt);
    warmUp.moved = ((pos + drift - p0) * D) / (2 * asp);
    warmUp(dt);
    drawFilm();
    drawRow(dt);
    drawPage();
    options.onFrame({ place, pos, open, falling, about: ease(5.7, 6, pos) * (1 - ease(0, 0.18, falling)), dark: falling ? 1 : pull, hello: 1 - ease(0.05, 0.4, pos), ready: options.intro ? ease(1.7, 2.4, age) : 1, words: 50 - wordBox().base * 50, ring: ringAt().r });
  };
  const tick = now => {
    if (over) return;
    raf = requestAnimationFrame(tick);
    const real = (now - last) / 1000;
    last = now;
    frame(clamp(real, 0.001, 0.05));
    // A computer that cannot follow gets a slightly softer picture. If it was only busy for a moment, it gets the good one back.
    if (real > 0.2 || ++frames < 40) return;
    slow = mix(slow || real, Math.min(real, 0.05), 0.06);
    if (slow > 0.0225 && scale > 0.6) { scale *= 0.86; slow = 0; frames = 0; }
    else if (scale < 1 && frames > 300 && slow < 0.0176 && tries) { tries--; scale = Math.min(1, scale / 0.86); slow = 0; frames = 0; }
  };
  const start = () => { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const onHide = () => { if (document.hidden) cancelAnimationFrame(raf); else start(); };
  document.addEventListener("visibilitychange", onHide);
  measure();
  start();
  options.onReady();

  return {
    go: to => { show(null); go(to); pos0 = clamp(to, 0, ABOUT); },
    next: by => { if (opened >= 0) return; if (by > 0 && place === ABOUT) return fall(); go(Math.round(aim) + by); pos0 = aim; },
    open: show, fall,
    /** While Carlos chooses what closes around the words about him. */
    mouth: name => { mouth = Math.max(0, MOUTHS.indexOf(name)); boy.spot = { kind: "ground", k: 0, dir: 1 }; },
    /** The whole film with its sound; again, to stop and go on. */
    listen: () => {
      if (opened < 0 || !apps[opened].film) return;
      if (!loud) put(apps[opened].film, true);
      else if (film.paused) { film.play().catch(() => {}); options.onFilm("playing"); }
      else { film.pause(); options.onFilm("paused"); }
    },
    /** For the tests: time by hand. */
    step: (seconds, fps = 60) => { cancelAnimationFrame(raf); for (let i = 0; i < seconds * fps - 0.001; i++) frame(1 / fps); },
    dispose: () => {
      over = true;
      cancelAnimationFrame(raf);
      clearTimeout(wheelTimer);
      document.removeEventListener("visibilitychange", onHide);
      for (const [name, act] of Object.entries(heard)) page.removeEventListener(name, act);
      film.pause();
      film.removeAttribute("src");
      film.load();
      kit.dispose();
    },
  };
}
