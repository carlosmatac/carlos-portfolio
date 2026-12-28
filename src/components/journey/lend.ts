/**
 * There is one Journey in the site and two pages that show it: its own, and the home page while he falls into it.
 * It stays where it is and the home page borrows its pictures, so that between one page and the other there is no cut.
 */
export type Picture = { canvas: HTMLCanvasElement; width: number; height: number; x: number; y: number; tall: number };
export type Scene = {
  jump: (step: number) => void;
  wake: () => void;
  sleep: () => void;
  paint: (seconds: number) => Picture;
  dispose: () => void;
};

let scene: Scene | null = null, wanted = false, returning = false;
const ears = new Set<() => void>();
const tell = () => ears.forEach(hear => hear());

export const lend = (made: Scene | null) => { scene = made; };
export const borrowed = () => scene;

/** The home page asks for it a while before it is needed. */
export const want = (on: boolean) => { if (wanted !== on) { wanted = on; tell(); } };
export const isWanted = () => wanted;
export const subscribe = (hear: () => void) => { ears.add(hear); return () => { ears.delete(hear); }; };

/** He climbs back out of the Journey: the home page starts from inside it, and says when it has. */
export const climb = () => { returning = true; want(true); };
export const isClimbing = () => returning;
export const climbed = () => { returning = false; };
