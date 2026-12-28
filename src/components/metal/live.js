/*
 * What the screen of a project draws while it is watched, one drawing for each name in content/apps.ts (`live`).
 *
 * Each one gets ready with its size and gives back: `ready`, a promise, if it has to wait for something; `draw(g, w, h, t, dt, hand)`,
 * called for every frame; `pick(show)`, if it matters which of the little balls has been pressed; and `stop`, when nobody looks any more.
 * hand: where it is on the screen, from -1 to 1 (up is positive), and if it is there. With `still`, nothing moves by itself.
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
/** The same number for the same place, always. */
const dice = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const load = src => { const image = new Image(); image.src = src; return image.decode().then(() => image); };

/** The symbol of algoreto, in its three pieces, and the box they are drawn in. */
const SYMBOL = {
  box: [6, 4, 239, 221],
  leaf: "M139.01 101.58C148.36 106.1 157.2 112.04 166.06 117.53C180.81 126.67 195.48 135.94 210.07 145.32C217.35 150.01 229.03 156.25 235.07 161.96C236.42 163.24 237.58 164.59 238.48 166.24C242.65 173.87 241.16 196.38 240.47 205.46C240.22 208.86 240.32 213.23 238.17 216.09C233.14 222.79 214.61 221.21 206.91 220.8C193.3 220.07 183.93 215.65 173.28 207.26C147.47 186.92 147.37 164.56 147.01 134.41C146.93 127.43 147.29 119.75 145.09 113.04C143.73 108.89 141.16 105.33 139.01 101.58Z",
  moon: "M118.28 88C110.6 88 102.31 87.27 94.96 89.92C89.88 91.76 85.64 95.13 81.91 98.96C54.06 127.54 86.97 173.74 124.52 156.2C129.45 153.89 133.36 150.37 137.54 147C138.74 159.81 128.86 173.65 120.11 182.66C110.52 192.53 98.4 198.79 84.89 201.32C18.01 213.85 -18.87 120.51 35.46 81.56C51.87 69.8 73.72 66.89 92.65 73.93C101.8 77.34 110.14 82.73 118.28 88Z",
  arc: "M35.9 67.94C66.81 12.95 122.61 -8.93 176.89 29.38C192.56 40.44 205.73 54.6 211.83 73.17C217.27 89.74 214.7 118.43 214.5 136.43C204.87 131.14 195.33 124.65 185.88 118.7C168.1 107.5 150.36 96.23 132.55 85.08C120.95 77.81 109.26 69.66 96.61 64.32C90.63 61.79 84.23 60.19 77.77 59.52C62.97 57.97 49.37 62.56 35.9 67.94Z",
};

/** The painted port of aksum.ai: it comes apart in squares at its foot and wherever the hand goes by. */
const port = ({ still }) => {
  const small = document.createElement("canvas"), sg = small.getContext("2d", { willReadFrequently: true }), heat = new Map();
  let image = null, colours = null, was = null;
  return {
    ready: load("/images/work/aksum/port.webp").then(it => { image = it; }),
    draw(g, w, h, t, dt, hand) {
      const side = Math.round(w / 64), cols = Math.ceil(w / side), rows = Math.ceil(h / side);
      if (!colours) {
        small.width = cols; small.height = rows;
        sg.drawImage(image, 0, 0, cols, rows);
        const d = sg.getImageData(0, 0, cols, rows).data;
        colours = Array.from({ length: cols * rows }, (_, i) => `rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})`);
      }
      g.drawImage(image, 0, 0, w, h);
      // until someone touches it, it is touched by nobody
      const at = hand.on ? [hand.x, hand.y] : still ? null : [Math.sin(t * 0.9) * 0.7, Math.sin(t * 1.7) * 0.45];
      if (at) {
        const x = (at[0] * 0.5 + 0.5) * cols, y = (0.5 - at[1] * 0.5) * rows, from = was || [x, y], steps = Math.ceil(Math.hypot(x - from[0], y - from[1]) / 2) + 1;
        for (let k = 1; k <= steps; k++) {
          const cx = from[0] + ((x - from[0]) * k) / steps, cy = from[1] + ((y - from[1]) * k) / steps;
          for (let r = Math.floor(cy - 6); r <= cy + 6; r++) for (let q = Math.floor(cx - 6); q <= cx + 6; q++) {
            const far = Math.hypot(q + 0.5 - cx, r + 0.5 - cy) / 6;
            if (q >= 0 && r >= 0 && q < cols && r < rows && far < 1 && dice(q + Math.floor(t * 9), r) > far * 0.8) heat.set(r * cols + q, 1);
          }
        }
        was = [x, y];
      }
      const drift = Math.floor(t * 1.4);
      for (let r = Math.floor(rows * 0.55); r < rows; r++) for (let q = 0; q < cols; q++) {
        const k = r / (rows - 1), n = dice(q + 31, r + 17 + (dice(q, r + 5) > 0.9 ? drift : 0));
        if (n < Math.max(0, (k - 0.78) / 0.22) ** 1.4) g.fillStyle = "#f3f2ee"; else if (dice(q, r) < Math.max(0, (k - 0.55) / 0.35)) g.fillStyle = colours[r * cols + q]; else continue;
        g.fillRect(q * side, r * side, side, side);
      }
      for (const [i, v] of heat) {
        const q = i % cols, r = Math.floor(i / cols), n = dice(q, r), out = (1 - v) * (1 - v);
        g.fillStyle = "#f3f2ee"; g.globalAlpha = Math.min(1, v * 1.6);
        g.fillRect(q * side, r * side, side, side);
        g.fillStyle = n > 0.86 ? "#1e5a45" : n > 0.8 ? "#edbe72" : colours[i];
        g.fillRect((q + (n - 0.5) * out * 7) * side, (r - out * (2 + n * 6)) * side, side * (0.4 + 0.6 * v), side * (0.4 + 0.6 * v));
        g.globalAlpha = 1;
        if (v - dt * 0.9 <= 0) heat.delete(i); else heat.set(i, v - dt * 0.9);
      }
    },
  };
};

/** The name of Aksum: a wave of loose squares eats it down to one, and that one writes it again. */
const aksum = ({ still }) => {
  const ROWS = 20, COLS = 89, KEEP = 6, cells = [];
  return {
    ready: load("/images/work/aksum/aksum-black.png").then(image => {
      const c = document.createElement("canvas"), k = 4, g = Object.assign(c, { width: COLS * k, height: ROWS * k }).getContext("2d", { willReadFrequently: true });
      g.drawImage(image, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
        let sum = 0;
        for (let i = 0; i < k * k; i++) sum += d[((r * k + Math.floor(i / k)) * c.width + q * k + (i % k)) * 4 + 3];
        if (sum / (k * k) > 120) cells.push([q, r, dice(q, r)]);
      }
    }),
    draw(g, w, h, t, dt, hand) {
      g.fillStyle = "#f3f2ee";
      g.fillRect(0, 0, w, h);
      const side = (w * 0.66) / COLS, x0 = w * 0.17, y0 = h / 2 - (ROWS / 2) * side, u = (t % 8) / 8, first = ROWS / 2 - KEEP / 2;
      const gone = hand.on ? clamp(0.5 - hand.x * 0.62) : still ? 0 : ease(0.18, 0.45, u) * (1 - ease(0.60, 0.92, u)), front = COLS + 18 - (COLS + 36) * gone, tick = Math.floor(t * 8);
      const square = (q, r, colour, size = 1) => { g.fillStyle = colour; g.fillRect(x0 + (q + (1 - size) / 2) * side, y0 + (r + (1 - size) / 2) * side, side * size * 0.9, side * size * 0.9); };
      for (const [q, r, n] of cells) {
        const ahead = (front - q) / 18 + (n - 0.5);
        if (ahead > 0) square(q, r, "#151513");
        else if (ahead > -0.6) { const k = -ahead / 0.6; square(q - k * k * 16 * (0.4 + n), r + (n - 0.5) * k * 14 * Math.sin(tick + n * 9) * 0.6, n > 0.7 ? "#1e5a45" : "#151513", 1 - k * 0.5); }
      }
      const full = ease(0.75, 1, gone);
      if (full) for (let r = 0; r < KEEP; r++) for (let q = 0; q < KEEP; q++) if (dice(q + 9, r + 3) < full) square(q, first + r, "#1e5a45", 1.12);
    },
  };
};

/** Why the fast parts of a film look smooth: the same moment drawn once, or as twenty moments mixed together. */
const blur = ({ still }) => {
  let many = 1, seen = 0;
  const stage = document.createElement("canvas"), sg = stage.getContext("2d");
  const umbrella = (g, x, y, r, turn, dark, light) => {
    for (let i = 0; i < 8; i++) {
      const a = turn + (i * Math.PI) / 4, b = a + Math.PI / 4, m = (a + b) / 2;
      g.fillStyle = i % 2 ? dark : light;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.quadraticCurveTo(x + Math.cos(m) * r * 0.84, y + Math.sin(m) * r * 0.84, x + Math.cos(b) * r, y + Math.sin(b) * r); g.fill();
    }
  };
  return {
    draw(g, w, h, t, dt, hand) {
      if (!stage.width || stage.width !== w) {
        stage.width = w; stage.height = h;
        sg.fillStyle = "#0c0d0f"; sg.fillRect(0, 0, w, h);
        for (let r = -1; r < 6; r++) for (let q = -1; q < 9; q++) { const n = dice(q, r), v = 34 + n * 26; umbrella(sg, (q + 0.5 + (r & 1) * 0.5) * w * 0.128, (r + 0.5) * h * 0.21, w * 0.071, n * 6, `rgb(${v},${v},${v + 3})`, `rgb(${v + 13},${v + 13},${v + 17})`); }
      }
      const aim = hand.on ? 1 + Math.round(clamp(hand.x * 0.56 + 0.5) * 19) : still ? 20 : 1 + Math.round(ease(0.15, 0.5, (t % 9) / 9) * (1 - ease(0.85, 1, (t % 9) / 9)) * 19);
      seen += (aim - seen) * Math.min(1, dt * 10);
      many = clamp(Math.round(seen), 1, 20);
      g.globalAlpha = 1;
      g.drawImage(stage, 0, 0);
      // half a shutter of a film at 12 frames a second: a slow one, so that the steps can be seen
      const now = still ? 0.4 : Math.floor(t * 12) / 12, place = at => { const a = at * 3.1; return [w * (0.5 + 0.34 * Math.sin(a)), h * (0.5 + 0.26 * Math.sin(a * 2)), at * 4]; };
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < many; i++) {
        const [x, y, turn] = place(now + (i / 20) * 0.075);
        g.globalAlpha = 1 / (many - i * 0.55 * (many > 1 ? 1 : 0));
        umbrella(g, x, y, w * 0.085, turn, "#a6e01f", "#c3fb2c");
      }
      g.globalAlpha = 1;
      g.fillStyle = "#fff";
      g.font = `600 ${h * 0.062}px ${this.family}`;
      g.fillText(many === 1 ? "1 moment" : `${many} moments`, w * 0.045, h * 0.925);
      for (let i = 0; i < 20; i++) { g.fillStyle = i < many ? "#c3fb2c" : "#ffffff30"; g.fillRect(w * (0.955 - (20 - i) * 0.0135), h * 0.88, w * 0.007, h * 0.045); }
    },
  };
};

/** The dust of the film, moved by its own sounds. */
const sound = () => {
  let audio = null, out = null, buffer = null, playing = null, loud = 0, level = null, show = null, kick = 0;
  const dust = Array.from({ length: 900 }, (_, i) => ({ a: dice(i, 1) * 6.283, r: 0.16 + 0.17 * Math.sqrt(dice(i, 2)), s: 0.6 + dice(i, 3) * 2.2, x: 0, y: 0, vx: 0, vy: 0, n: dice(i, 4) }));
  const file = fetch("/sounds/dust.mp3").then(it => it.arrayBuffer());
  const hush = () => { try { playing?.stop(); } catch {} playing = null; };
  return {
    pick(it, asked) {
      show = it;
      // a page may only make noise when it has been touched
      if (!asked) return;
      audio ||= new AudioContext();
      audio.resume();
      file.then(data => (buffer ||= audio.decodeAudioData(data.slice(0)))).then(ready => {
        if (show !== it) return;
        hush();
        if (!out) { out = audio.createAnalyser(); out.fftSize = 512; level = new Uint8Array(out.fftSize); out.connect(audio.destination); }
        playing = Object.assign(audio.createBufferSource(), { buffer: ready });
        playing.connect(out);
        playing.start(0, it.from, it.to - it.from - 0.05);
        kick = 1;
      }).catch(() => {});
    },
    draw(g, w, h, t, dt, hand) {
      let now = 0;
      if (playing && level) { out.getByteTimeDomainData(level); for (const v of level) now += ((v - 128) / 128) ** 2; now = Math.min(1, Math.sqrt(now / level.length) * 3.4); }
      loud += (now - loud) * Math.min(1, dt * (now > loud ? 26 : 5));
      kick = Math.max(0, kick - dt * 2);
      g.globalAlpha = 1; g.fillStyle = "#07090b"; g.fillRect(0, 0, w, h);
      const glow = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h * 0.75);
      glow.addColorStop(0, `rgba(255,150,70,${0.10 + loud * 0.32})`); glow.addColorStop(1, "rgba(255,150,70,0)");
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      const beat = 1 + loud * 0.5 + kick * 0.1;
      for (const p of dust) {
        const a = p.a + t * 0.10 * (0.5 + p.n), tx = Math.cos(a) * p.r * beat, ty = Math.sin(a) * p.r * beat;
        p.vx += ((tx - p.x) * 34 - p.vx * 5) * dt + Math.cos(p.n * 40 + t * 7) * loud * 5 * dt * (0.4 + p.n);
        p.vy += ((ty - p.y) * 34 - p.vy * 5) * dt + Math.sin(p.n * 57 + t * 8) * loud * 5 * dt * (0.4 + p.n);
        if (hand.on) { const dx = p.x - hand.x * (w / h) * 0.5, dy = p.y + hand.y * 0.5, d = Math.hypot(dx, dy) || 1; if (d < 0.14) { p.vx += (dx / d) * 9 * dt * (1 - d / 0.14) * 4; p.vy += (dy / d) * 9 * dt * (1 - d / 0.14) * 4; } }
        p.x += p.vx * dt; p.y += p.vy * dt;
        const bright = 120 + p.n * 110, warm = p.n > 0.93;
        g.fillStyle = warm ? "#ffb066" : `rgb(${bright},${bright * 0.94},${bright * 0.86})`;
        const x = w / 2 + p.x * h, y = h / 2 + p.y * h, s = (p.s * h) / 540;
        g.fillRect(x, y, s * (1 + 5 * Math.min(0.6, Math.abs(p.vx) * 0.25)), s * (1 + 5 * Math.min(0.6, Math.abs(p.vy) * 0.25)));
      }
    },
    stop() { hush(); audio?.close().catch(() => {}); audio = null; },
  };
};

/** The symbol of algoreto: it cracks where it is knocked and puts itself together again. */
const symbol = ({ still }) => {
  const [left, top, vw, vh] = SYMBOL.box, whole = [SYMBOL.leaf, SYMBOL.moon, SYMBOL.arc].map(it => new Path2D(it)), pieces = [], N = 9;
  // a grid with its corners out of place, and each square cut in two
  const corner = (i, j) => [((i + (i % N ? (dice(i, j) - 0.5) * 0.9 : 0)) / N) * vw, ((j + (j % N ? (dice(j, i + 7) - 0.5) * 0.9 : 0)) / N) * vh];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const [a, b, c, d] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
    for (const cut of dice(i, j) > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const x = (cut[0][0] + cut[1][0] + cut[2][0]) / 3, y = (cut[0][1] + cut[1][1] + cut[2][1]) / 3, path = new Path2D();
      cut.forEach(([px, py], k) => (k ? path.lineTo(px - x, py - y) : path.moveTo(px - x, py - y)));
      path.closePath();
      pieces.push({ x, y, path, dx: 0, dy: 0, a: 0, vx: 0, vy: 0, va: 0, n: dice(x, y) });
    }
  }
  let knocked = still ? Infinity : 0.9, was = null;
  const knock = (x, y, reach, force) => {
    for (const p of pieces) {
      const dx = p.x + p.dx - x, dy = p.y + p.dy - y, d = Math.hypot(dx, dy) || 1, k = 1 - d / reach;
      if (k > 0) { p.vx += (dx / d) * k * force * (0.5 + p.n); p.vy += (dy / d) * k * force * (0.5 + p.n); p.va += (p.n - 0.5) * k * force * 0.05 * (100 / vw); }
    }
  };
  return {
    draw(g, w, h, t, dt, hand) {
      g.fillStyle = "#0d0e0d"; g.fillRect(0, 0, w, h);
      const size = (h * 0.62) / vh, x0 = w / 2 - (vw * size) / 2, y0 = h / 2 - (vh * size) / 2;
      if (hand.on) {
        const x = ((hand.x * 0.5 + 0.5) * w - x0) / size, y = ((0.5 - hand.y * 0.5) * h - y0) / size, fast = was ? Math.min(1, Math.hypot(x - was[0], y - was[1]) / (vw * 0.05)) : 0;
        if (fast) knock(x, y, vw * 0.34, vw * 0.9 * fast);
        if (hand.hit) knock(x, y, vw * 0.9, vw * 4.5);
        was = [x, y]; knocked = Math.max(knocked, t + 2.5);
      } else {
        was = null;
        if (t > knocked) { const n = dice(Math.floor(t), 5); knock(vw * (0.25 + 0.5 * n), vh * (0.25 + 0.5 * dice(Math.floor(t), 8)), vw * 0.95, vw * 4); knocked = t + 4.2; }
      }
      const steps = Math.ceil(dt * 120), d = dt / steps;
      for (const p of pieces) {
        for (let i = 0; i < steps; i++) {
          p.vx += (-p.dx * 26 - p.vx * 4.6) * d; p.vy += (-p.dy * 26 - p.vy * 4.6) * d; p.va += (-p.a * 26 - p.va * 4.6) * d;
          p.dx += p.vx * d; p.dy += p.vy * d; p.a += p.va * d;
        }
        const far = Math.min(1, Math.hypot(p.dx, p.dy) / (vw * 0.12));
        g.save();
        g.translate(x0 + (p.x + p.dx) * size, y0 + (p.y + p.dy) * size);
        g.rotate(p.a); g.scale(size * 1.004, size * 1.004);
        g.clip(p.path);
        g.translate(-p.x - left, -p.y - top);
        g.fillStyle = far > 0.02 ? `rgb(${195 - far * 60 * p.n},${251 - far * 70 * p.n},${44})` : "#c3fb2c";
        for (const it of whole) g.fill(it);
        g.restore();
      }
    },
  };
};

export const LIVE = { port, aksum, blur, sound, symbol };
