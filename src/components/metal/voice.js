/*
 * What can be heard and what it is doing at each moment. Everything that makes a noise goes through here, the films and the sounds
 * of Dust, so that the light that stands for the sound (orb.js) moves with what is really playing.
 */

/** From the lowest notes to the highest, where each of the eight parts of the sound begins and ends (Hz). */
const EDGES = [40, 90, 180, 350, 700, 1400, 2800, 5600, 12000];

/** loud: how much there is of everything; bands: how much of each part, low notes first. From 0 to 1, already soft for the eye. hue: the colours of its light (orb.js). */
export function ears() {
  let audio = null, out = null, bins = null, most = 0.3, clip = null;
  const heard = new WeakSet(), usual = new Float32Array(8), voice = { loud: 0, bands: new Float32Array(8), hue: [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]] };
  /** A page may only make a noise when it has been touched, so this is called from a touch. */
  const open = () => {
    if (!audio) {
      audio = new AudioContext();
      out = Object.assign(audio.createAnalyser(), { fftSize: 1024, smoothingTimeConstant: 0.5 });
      bins = new Uint8Array(out.frequencyBinCount);
      out.connect(audio.destination);
      // on an iPhone with its ringer off, a film still has to be heard
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    }
    audio.resume();
    return audio;
  };
  const hush = () => { try { clip?.stop(); } catch {} clip = null; };
  return {
    voice,
    /** The sound of a film. One from another address would go silent, so it is left alone. */
    follow(film, src) {
      if (typeof AudioContext === "undefined" || new URL(src, location.href).origin !== location.origin) return;
      open();
      if (!heard.has(film)) { heard.add(film); audio.createMediaElementSource(film).connect(out); }
    },
    /** A piece of a file, in seconds. `file`: a promise with its bytes. */
    async play(file, from, to, still) {
      const at = open(), data = await file;
      file.sound ||= at.decodeAudioData(data.slice(0));
      const buffer = await file.sound;
      if (!still()) return;
      hush();
      clip = Object.assign(at.createBufferSource(), { buffer });
      clip.connect(out);
      clip.start(0, from, to - from - 0.05);
    },
    hush,
    /** Once a frame. The quiet ones move the light too: what counts is how loud each moment is next to the ones before. */
    listen(dt) {
      if (audio) {
        out.getByteFrequencyData(bins);
        const wide = audio.sampleRate / out.fftSize;
        let sum = 0;
        for (let i = 0; i < 8; i++) {
          const a = Math.floor(EDGES[i] / wide), b = Math.max(a + 1, Math.ceil(EDGES[i + 1] / wide));
          let level = 0;
          for (let k = a; k < b; k++) level += bins[k];
          level = Math.max(0, level / (b - a) / 255 - 0.12) * (0.9 + i * 0.09);
          sum += level;
          most = Math.max(most * Math.exp(-dt * 0.12 / 8), level, 0.3);
          // in music everything sounds all the time: what is new counts for more than what was already there
          const now = level / most, to = Math.min(1, Math.max(0, now - usual[i] * 0.5) * 1.35);
          usual[i] += (now - usual[i]) * (1 - Math.exp(-dt * 0.9));
          voice.bands[i] += (to - voice.bands[i]) * (1 - Math.exp(-dt * (to > voice.bands[i] ? 24 : 8)));
        }
        const to = Math.min(1, sum / 8 / most * 1.6);
        voice.loud += (to - voice.loud) * (1 - Math.exp(-dt * (to > voice.loud ? 24 : 6)));
      }
      return voice;
    },
    close() { hush(); audio?.close().catch(() => {}); audio = null; },
  };
}
