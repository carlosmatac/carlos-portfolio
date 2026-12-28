/* The few lines of WebGL2 that everything here needs. */
import { FULL } from "./shaders";

export function toolbox(gl) {
  const made = [];
  const compile = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const quietly = gl.getExtension("KHR_parallel_shader_compile");
  /** A program that is made while the page goes on: `ready` says if it can be used without waiting for it. */
  const later = (fragment, vertex = FULL) => {
    const p = gl.createProgram(), at = {}, f = compile(gl.FRAGMENT_SHADER, fragment);
    let done = false;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(p, f);
    gl.linkProgram(p);
    made.push(() => gl.deleteProgram(p));
    const finish = () => {
      if (done) return;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p) || "shader");
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
        const name = gl.getActiveUniform(p, i).name.replace("[0]", "");
        at[name] = gl.getUniformLocation(p, name);
      }
      done = true;
    };
    return { at, finish, ready: () => done || !quietly || gl.getProgramParameter(p, quietly.COMPLETION_STATUS_KHR), use: () => (finish(), gl.useProgram(p), at) };
  };
  /** A program with its uniforms by name. */
  const program = (fragment, vertex) => { const it = later(fragment, vertex); it.finish(); return it; };
  const texture = (filter = gl.LINEAR) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    made.push(() => gl.deleteTexture(t));
    return t;
  };
  /** Something to draw on that can be read later. */
  const surface = (internal, format, type) => {
    const map = texture(), frame = gl.createFramebuffer(), it = { map, frame, w: 0, h: 0 };
    it.fit = (w, h) => {
      if (w === it.w && h === it.h) return;
      it.w = w; it.h = h;
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    made.push(() => gl.deleteFramebuffer(frame));
    return it;
  };
  const bind = (unit, map, where) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.uniform1i(where, unit);
  };
  return { program, later, texture, surface, bind, dispose: () => made.forEach(f => f()) };
}
