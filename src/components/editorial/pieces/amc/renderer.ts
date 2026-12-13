import { FRAG, UNIFORMS, VERT } from "./shader";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Frame {
  /** Size of the canvas in CSS pixels */
  width: number;
  height: number;
  /** Where the picture goes inside it */
  slot: Rect;
  /** 0 all drawing … 1 all picture */
  open: number;
  /** Window under the cursor: presence 0…1 and centre */
  on: number;
  ptr: { x: number; y: number };
  /** Hero film finish (colour, halation, grain) or the image as it is */
  graded: boolean;
  seed?: number;
  dim?: number;
}

type Source = HTMLVideoElement | HTMLImageElement;

/** Draws one image or film on a canvas with WebGL2. Returns null where it is not available. */
export function createRenderer(canvas: HTMLCanvasElement, onRestore: () => void) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  let program: WebGLProgram;
  let tex: WebGLTexture;
  let vao: WebGLVertexArrayObject;
  let U: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  let size = { w: 0, h: 0 };

  const init = () => {
    program = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    U = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)])) as typeof U;
    tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    vao = gl.createVertexArray()!;
    size = { w: 0, h: 0 };
  };
  init();

  // Phones drop the context when the page goes to the background
  const lost = (e: Event) => e.preventDefault();
  const restored = () => {
    init();
    onRestore();
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  return {
    upload(source: Source) {
      size = source instanceof HTMLVideoElement ? { w: source.videoWidth, h: source.videoHeight } : { w: source.naturalWidth, h: source.naturalHeight };
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    render({ width, height, slot, open, on, ptr, graded, seed = 0, dim = 0 }: Frame) {
      if (!size.w || gl.isContextLost()) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      // object-fit: cover
      const s = Math.max(slot.w / size.w, slot.h / size.h);
      const cw = slot.w / s / size.w;
      const ch = slot.h / s / size.h;

      gl.viewport(0, 0, w, h);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.floor(slot.x * dpr) - 1, Math.floor(h - (slot.y + slot.h) * dpr) - 1, Math.ceil(slot.w * dpr) + 2, Math.ceil(slot.h * dpr) + 2);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform2f(U.res, w, h);
      gl.uniform4f(U.frame, slot.x * dpr, slot.y * dpr, slot.w * dpr, slot.h * dpr);
      gl.uniform4f(U.crop, (1 - cw) / 2, (1 - ch) / 2, cw, ch);
      gl.uniform1f(U.lod, Math.max(0, Math.log2(1 / (s * dpr)) - 0.3));
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1i(U.graded, graded ? 1 : 0);
      gl.uniform1f(U.seed, seed);
      gl.uniform2f(U.ptr, ptr.x * dpr, ptr.y * dpr);
      gl.uniform2f(U.pane, Math.min(210, slot.w * 0.3) * dpr, Math.min(136, slot.h * 0.32, slot.w * 0.42) * dpr);
      gl.uniform1f(U.on, on);
      gl.uniform1f(U.open, open);
      gl.uniform1f(U.dim, dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      gl.deleteTexture(tex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}

/** Last position of the pointer over an element, in its own pixels */
export function trackPointer(host: HTMLElement) {
  const pointer = { x: 0, y: 0, inside: false };
  const move = (e: PointerEvent) => {
    const box = host.getBoundingClientRect();
    Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top, inside: true });
  };
  const leave = () => {
    pointer.inside = false;
  };
  const events = { pointermove: move, pointerdown: move, pointerleave: leave, pointercancel: leave };
  for (const [name, fn] of Object.entries(events)) host.addEventListener(name, fn as EventListener);
  return {
    pointer,
    stop: () => Object.entries(events).forEach(([name, fn]) => host.removeEventListener(name, fn as EventListener)),
  };
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Share of the way to cover in `dt` seconds to approach a goal smoothly at any frame rate */
export const approach = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);
