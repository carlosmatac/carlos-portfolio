/*
 * What is on the screen of a project: a film, a picture, two halves to compare, something to turn round, a long page or a drawing
 * that is done while it is watched (live.js). Whatever it is, the screen gets one picture and is told which piece of it to show.
 */
import { LIVE } from "./live";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const near = (now, to, speed, dt) => to + (now - to) * Math.exp(-speed * dt);
const WIDE = 16 / 9;

const pictures = new Map();
/** Ready for the screen: as a bitmap it is decoded somewhere else and nothing stops when it is handed over. */
const load = src => {
  if (!pictures.has(src)) pictures.set(src, fetch(src).then(it => it.blob()).then(it => createImageBitmap(it)).catch(() => { pictures.delete(src); return null; }));
  return pictures.get(src);
};
const fileOf = show => show.clip || show.still || show.pair || show.turn || show.roll;
const isFilm = file => /\.mp4$/.test(file || "");

/** Asks for something before it is needed, so that it is there when the screen opens. */
export const warm = show => {
  const file = fileOf(show);
  if (!file) return;
  if (!isFilm(file)) load(file); else if (!pictures.has(file) && !navigator.connection?.saveData) pictures.set(file, fetch(file).then(it => it.blob()).catch(() => null));
};

/**
 * film: its address, if it is one: the stage has the player. shape: how wide the screen has to be for its height.
 * asp: the shape of the piece that is seen; cell: where that piece is, from the top left corner, and how big; far: how much has gone by,
 * for the line of light under the screen (under 0, no line). voice: if the light of the sound goes in the middle. cut: for the ones with two halves, where one ends and the other begins, from -1 to 1.
 */
export function reel(show, { still, family, from, ears = null }) {
  const file = fileOf(show), shape = show.shape || WIDE;
  /** @type {Record<string, any>} */
  const it = { show, shape, film: isFilm(file) ? file : null, pair: !!show.pair, asp: shape, cell: [0, 0, 1, 1], far: -0.3, cut: 0, grip: 0, turned: 0, think() {}, next: () => null, pick() {}, stop() {} };
  let image = null, fresh = false, idle = 0, age = 0, w = 1, h = 1;
  /** The stage tells it the size of the film as soon as it knows. */
  it.size = (a, b) => { w = a; h = b; it.asp = show.pair ? (2 * w) / h : show.turn ? (w / show.grid[0]) / (h / show.grid[1]) : show.roll ? shape : w / h; };
  if (file && !it.film) load(file).then(got => { if (got) { image = got; it.size(got.width, got.height); fresh = true; } });

  if (show.live) {
    const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
    canvas.width = 1120; canvas.height = Math.round(1120 / shape);
    const scene = Object.assign(LIVE[show.live]({ still, ears }), { family });
    it.voice = !!scene.voice;
    let ready = !scene.ready;
    scene.ready?.then(() => { ready = true; });
    scene.pick?.(show, false);
    it.next = (dt, hand) => { if (!ready) return null; scene.draw(g, canvas.width, canvas.height, (age += dt), dt, hand); return canvas; };
    it.pick = to => { it.show = to; scene.pick?.(to, true); };
    it.stop = () => scene.stop?.();
    return it;
  }

  // two that turn go on from the same side
  const many = show.grid?.[2] || 1, pace = show.pace || 7;
  let angle = from?.show.grid?.[2] === many ? from.turned : 0, spin = still ? 0 : pace, touched = false;
  /** Every frame: what the hand does to it or, if it is alone, what it does by itself. hand.dx: how far it has moved. */
  it.think = (dt, hand) => {
    age += dt;
    idle = hand.on ? 0 : idle + dt;
    touched ||= hand.on;
    if (it.pair) {
      const alone = still ? 0 : 0.72 * Math.sin(age * 0.75);
      it.cut = near(it.cut, hand.on ? clamp(hand.x, -0.97, 0.97) : idle > 1.6 || !touched ? alone : it.cut, hand.on ? 16 : 2.2, dt);
      it.grip = near(it.grip, hand.on ? 1 : 0, 10, dt);
      it.far = 0.5 + it.cut / 2;
    } else if (show.turn) {
      if (hand.on) { spin = near(spin, 0, 6, dt); angle += hand.dx * many * 0.3; } else spin = near(spin, still ? 0 : pace, 1.5, dt);
      angle = (((angle + spin * dt) % many) + many) % many;
      it.turned = angle;
      const i = Math.floor(angle), [cols, rows] = show.grid;
      it.cell = [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows];
      it.far = angle / many;
    } else if (show.roll) {
      const tall = Math.min(1, w / shape / h), alone = still ? 0 : 0.5 - 0.5 * Math.cos(age * 0.22);
      it.far = near(it.far < 0 ? 0 : it.far, hand.on ? clamp(0.5 - hand.y * 0.6) : alone, 2.4, dt);
      it.cell = [0, it.far * (1 - tall), 1, tall];
    }
  };
  /** A new picture to hand over, if there is one. */
  it.next = () => { if (!fresh) return null; fresh = false; return image; };
  return it;
}
