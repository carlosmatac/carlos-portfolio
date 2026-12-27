import { mul, ap, RX, RY, T, S } from "./geo.js";
import { painter } from "./people.js";

/* The stage. Everything on it is drawn like the figures: flat colour, a dark ink rim and one hard-edged shade.
   An object is a set of rigid pieces with their own movement. Between two objects the pieces are carried by figures that run
   around the centre: they take the first one down from the top and put the next one up from the ground. Lengths: one unit of an object is one figure tall. */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  soft = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
export const FOV = (30 * Math.PI) / 180,
  F = 1 / Math.tan(FOV / 2),
  NEAR = 0.5,
  FAR = 40;
const Zup = [1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0],
  TAU = Math.PI * 2,
  KA = ((FAR + NEAR) / (FAR - NEAR)).toFixed(6),
  KB = ((2 * FAR * NEAR) / (FAR - NEAR)).toFixed(6);
const hash = k => {
  const x = Math.sin(k * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const INK = "vec3(.035,.03,.04)";

/** Measures the pieces of an object: where the middle of each one is, how big it is and in which order it is taken away and put back. */
function prepare(make) {
  const o = make(),
    n = o.parts.length;
  o.mid = [];
  o.ink = o.parts.map(p => {
    if (p.quick) return true;
    if (!p.v.length) return false;
    for (let i = 6; i < p.v.length; i += 8) if (p.v[i] !== 0x09080a) return false;
    return true;
  });
  o.rad = new Float32Array(n);
  o.parts.forEach((p, k) => {
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9],
      see = (x, y, z) => {
        lo[0] = Math.min(lo[0], x);
        lo[1] = Math.min(lo[1], y);
        lo[2] = Math.min(lo[2], z);
        hi[0] = Math.max(hi[0], x);
        hi[1] = Math.max(hi[1], y);
        hi[2] = Math.max(hi[2], z);
      };
    for (let i = 0; i < p.v.length; i += 8) see(p.v[i], p.v[i + 1], p.v[i + 2]);
    for (let i = 0; i < p.l.length; i += 9) see(p.l[i], p.l[i + 1], p.l[i + 2]);
    if (lo[0] > hi[0]) see(0, 0, 0);
    o.mid[k] = lo.map((v, j) => (v + hi[j]) / 2);
    o.rad[k] = Math.max(0.02, Math.hypot(...lo.map((v, j) => hi[j] - v)) / 2);
  });
  const z = o.parts.map((p, k) => (p.move ? ap(p.move(0, 0), ...o.mid[k]) : o.mid[k])[2]),
    order = [...Array(n).keys()].sort((a, b) => z[a] - z[b] || a - b);
  o.rank = new Float32Array(n);
  order.forEach((k, i) => {
    o.rank[k] = n > 1 ? i / (n - 1) : 0;
  });
  return o;
}

export function createStage(canvas, makers, { people = 0, unit = 0.19, ring = { rx: 1.2, rz: 0.9, n: 40 } } = {}) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const shader = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, "#version 300 es\nprecision highp float;precision highp sampler2D;\n" + s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o) + s);
    return o;
  };
  const program = (v, f) => {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, v));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const c = {};
    return { p, u: n => (c[n] ??= gl.getUniformLocation(p, n)) };
  };
  const COMMON = `uniform float asp;uniform vec2 off;uniform vec4 V[3];
    vec4 proj(vec3 p){return vec4((p.x*${F.toFixed(5)}+off.x*-p.z)/asp,p.y*${F.toFixed(5)}+off.y*-p.z,-p.z*${KA}-${KB},-p.z);}
    vec3 cam(vec3 p){vec4 q=vec4(p,1.);return vec3(dot(V[0],q),dot(V[1],q),dot(V[2],q));}`;
  const PART = `uniform sampler2D mt;uniform vec2 px;uniform float lw;
    vec3 part(float k,vec3 p){int i=int(k);vec4 q=vec4(p,1.);return vec3(dot(texelFetch(mt,ivec2(0,i),0),q),dot(texelFetch(mt,ivec2(1,i),0),q),dot(texelFetch(mt,ivec2(2,i),0),q));}
    vec3 dir(float k,vec3 p){int i=int(k);vec3 q=vec3(dot(texelFetch(mt,ivec2(0,i),0).xyz,p),dot(texelFetch(mt,ivec2(1,i),0).xyz,p),dot(texelFetch(mt,ivec2(2,i),0).xyz,p));return normalize(vec3(dot(V[0].xyz,q),dot(V[1].xyz,q),dot(V[2].xyz,q))+1e-9);}
    float rim(float w){return max(lw,${(0.0125 * unit).toFixed(5)}*${F.toFixed(5)}/w*px.y*.5);}`;
  // coloured faces. c.a: 1 painted, .75 a light of its own, .5 the Earth, below that see-through
  const pFace = program(
    `layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in float k;uniform float hull;out vec3 vn,vp,va;out vec4 vc;${COMMON}${PART}
    void main(){vp=cam(part(k,a));vn=dir(k,n);vc=c;va=a;gl_Position=proj(vp);if(hull>.5){vec2 d=vn.xy/max(length(vn.xy),1e-4);gl_Position.xy+=d*rim(gl_Position.w)*2./px*gl_Position.w*min(1.,length(vn.xy)*3.);}}`,
    `in vec3 vn,vp,va;in vec4 vc;out vec4 o;uniform float hull,light;uniform sampler2D land;
    float cut(float x){return clamp(x/max(fwidth(x),1e-4)+.5,0.,1.);}
    void main(){if(hull>.5){o=vec4(${INK}*light,1.);return;}vec3 n=normalize(vn);if(dot(n,vp)>0.)n=-n;float d=dot(n,vec3(-.42,.55,.72));vec3 c=vc.rgb;
      if(vc.a>.4&&vc.a<.6){vec3 e=normalize(va);vec2 uv=vec2(atan(e.y,e.x)/${TAU.toFixed(5)}+.5,.5-asin(clamp(e.z,-1.,1.))/${Math.PI.toFixed(5)});float m=textureGrad(land,uv,vec2(0.),vec2(0.)).r-.5,w=max(length(vec2(dFdx(m),dFdy(m))),1e-3);float ice=cut(abs(e.z)-.955);
        c=mix(vec3(.42,.77,1.),mix(vec3(.17,.72,.44),vec3(1.,.95,.86),ice),clamp(m/w+.5,0.,1.));c=mix(c,${INK},clamp(1.5-abs(m)/w,0.,1.));}
      if(vc.a>.9||vc.a<.6&&vc.a>.4){float hi=cut(d-.67),lo=cut(.02-d);c=mix(c,mix(c,vec3(1.,.98,.94),.24),hi);c*=mix(vec3(1.),vec3(.74,.69,.77),lo);}
      float al=vc.a<.4?vc.a*2.5:1.;o=vec4(c*light*al,al);}`,
  );
  // ink: lines with their own width, a little nearer to the eye than the face they are on
  const pLine = program(
    `layout(location=0) in vec2 q;layout(location=1) in vec3 a;layout(location=2) in vec3 b;layout(location=3) in vec4 c;layout(location=4) in vec2 g;out float vd;flat out float vw;flat out vec3 vc;uniform float light;${COMMON}${PART}
    void main(){vec3 A=cam(part(g.x,a)),B=cam(part(g.x,b));float z0=-${(NEAR * 1.05).toFixed(3)};if(A.z>z0&&B.z>z0||distance(A,B)<1e-6){gl_Position=vec4(2.,2.,2.,1.);return;}if(A.z>z0)A=mix(A,B,(z0-A.z)/(B.z-A.z));if(B.z>z0)B=mix(B,A,(z0-B.z)/(A.z-B.z));
      A*=.9974;B*=.9974;vec4 s=proj(A),e=proj(B);vec2 u=s.xy/s.w*px*.5,v=e.xy/e.w*px*.5,d=v-u;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vw=rim(mix(s.w,e.w,.5))*1.55*g.y;float h=vw*.5+.6;vec2 p=mix(u,v,q.x)+vec2(-d.y,d.x)*q.y*h+d*(q.x*2.-1.)*vw*.36;vd=q.y*h;vc=c.rgb*light;vec4 r=mix(s,e,q.x);gl_Position=vec4(p/px*2.*r.w,r.z,r.w);}`,
    `in float vd;flat in float vw;flat in vec3 vc;out vec4 o;void main(){float c=clamp(vw*.5+.5-abs(vd),0.,1.);o=vec4(vc*c,c);}`,
  );

  const buffer = (d, use = gl.STATIC_DRAW) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d, use);
    return b;
  };
  const corner = buffer(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1])),
    crowd = people ? painter(gl, program, COMMON, F, people) : null;
  let land = null;
  const earth = o => {
    if (!o.land || land) return;
    const W = 2048,
      H = 1024,
      c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#000";
    x.fillRect(0, 0, W, H);
    x.filter = "blur(2px)";
    x.fillStyle = "#fff";
    x.beginPath();
    for (const l of o.land) {
      let s = 0,
        lo = 0,
        hi = 0;
      const south = l[1] < -60,
        p = [];
      for (let i = 0; i < l.length; i += 2) {
        const d = i ? l[i] - l[i - 2] : 0;
        if (!south && Math.abs(d) > 180) s -= Math.sign(d) * 360;
        p.push([l[i] + s, l[i + 1]]);
        lo = Math.min(lo, s);
        hi = Math.max(hi, s);
      }
      /* a coast that crosses the date line is drawn at both ends of the map */ for (const e of lo < 0
        ? [0, 360]
        : hi > 0
          ? [0, -360]
          : [0]) {
        p.forEach(([u, v], i) => x[i ? "lineTo" : "moveTo"](((u + e + 180) / 360) * W, ((90 - v) / 180) * H));
        x.closePath();
      }
    }
    x.fill("evenodd");
    land = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, land);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const d = x.getImageData(0, 0, W, H).data,
      r = new Uint8Array(W * H);
    for (let i = 0; i < r.length; i++) r[i] = d[i * 4];
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, W, H);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RED, gl.UNSIGNED_BYTE, r);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.REPEAT],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
  };
  const ready = [];
  /** Objects are built one by one, so that the page answers while the rest get ready. */
  function build(k) {
    if (ready[k]) return ready[k];
    const o = (ready[k] = prepare(makers[k]));
    earth(o);
    const n = o.parts.length;
    // round things first (they get their rim from behind), then flat ones, then what is see-through
    const count = [0, 0, 0];
    for (const p of o.parts) for (let i = 0; i < p.v.length; i += 24) count[p.v[i + 7] < 100 / 255 ? 2 : p.r[i / 24] ? 0 : 1]++;
    const N = count[0] + count[1] + count[2],
      buf = new ArrayBuffer(N * 96),
      f = new Float32Array(buf),
      u = new Uint8Array(buf),
      at = [0, count[0], count[0] + count[1]];
    o.parts.forEach((p, k) => {
      for (let i = 0; i < p.v.length; i += 24) {
        const w = p.v[i + 7] < 100 / 255 ? 2 : p.r[i / 24] ? 0 : 1;
        let q = at[w]++ * 24;
        for (let j = 0; j < 3; j++, q += 8) {
          const v = i + j * 8,
            c = p.v[v + 6];
          for (let m = 0; m < 6; m++) f[q + m] = p.v[v + m];
          const b = (q + 6) * 4;
          u[b] = c >> 16;
          u[b + 1] = (c >> 8) & 255;
          u[b + 2] = c & 255;
          u[b + 3] = Math.round(p.v[v + 7] * 255);
          f[q + 7] = k;
        }
      }
    });
    o.nR = count[0] * 3;
    o.nS = (count[0] + count[1]) * 3;
    o.nA = count[2] * 3;
    o.vF = gl.createVertexArray();
    gl.bindVertexArray(o.vF);
    buffer(f);
    [
      [0, 3, gl.FLOAT, false, 0],
      [1, 3, gl.FLOAT, false, 12],
      [2, 4, gl.UNSIGNED_BYTE, true, 24],
      [3, 1, gl.FLOAT, false, 28],
    ].forEach(([l, s, t, z, a]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, s, t, z, 32, a);
    });
    const L = o.parts.reduce((a, p) => a + p.l.length / 9, 0),
      lb = new ArrayBuffer(L * 36),
      lf = new Float32Array(lb),
      lu = new Uint8Array(lb);
    let q = 0;
    o.parts.forEach((p, k) => {
      for (let i = 0; i < p.l.length; i += 9, q += 9) {
        for (let m = 0; m < 6; m++) lf[q + m] = p.l[i + m];
        const c = p.l[i + 6];
        lu[(q + 6) * 4] = c >> 16;
        lu[(q + 6) * 4 + 1] = (c >> 8) & 255;
        lu[(q + 6) * 4 + 2] = c & 255;
        lu[(q + 6) * 4 + 3] = 255;
        lf[q + 7] = k;
        lf[q + 8] = p.l[i + 7];
      }
    });
    o.nL = L;
    o.vL = gl.createVertexArray();
    gl.bindVertexArray(o.vL);
    gl.bindBuffer(gl.ARRAY_BUFFER, corner);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    buffer(lf);
    [
      [1, 3, gl.FLOAT, false, 0],
      [2, 3, gl.FLOAT, false, 12],
      [3, 4, gl.UNSIGNED_BYTE, true, 24],
      [4, 2, gl.FLOAT, false, 28],
    ].forEach(([l, s, t, z, a]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, s, t, z, 36, a);
      gl.vertexAttribDivisor(l, 1);
    });
    for (const p of o.parts) {
      p.v = p.l = p.r = null;
    }
    o.mats = new Float32Array(n * 12);
    o.tM = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, o.tM);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 3, n);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    o.tris = N;
    return o;
  }

  let W = 0,
    H = 0,
    view = { w: 1, h: 1, dpr: 1 },
    last = null;
  function resize(w, h, dpr) {
    view = { w, h, dpr };
    const a = Math.round(w * dpr),
      b = Math.round(h * dpr);
    if (a === W && b === H) return;
    W = a;
    H = b;
    canvas.width = W;
    canvas.height = H;
  }

  /** The run: where the figure that carries slot i is when the change is at T (0 to 1). */
  const lap = T => 3.3 * T,
    run = (i, T) => {
      const a = (i / ring.n) * TAU + lap(T),
        e = 0.5 + 0.5 * Math.sin(i * 2.4),
        k = 1 + (e - 0.5) * 0.16;
      return [Math.sin(a) * ring.rx * k, Math.cos(a) * ring.rz * k + (ring.z || 0), a];
    };
  const home = o => mul(RY(o.yaw || 0), mul(Zup, mul(S(unit * (o.k || 1)), T(-(o.x || 0), -(o.y || 0), 0))));
  /** T: how far the change is; way: 0 for the object that goes, 1 for the one that comes. */
  function place(o, t, q, Tm, way) {
    const Y = (o.home ??= home(o)),
      go = Tm > 0 && Tm < 1;
    o.parts.forEach((p, k) => {
      let M = p.move ? mul(Y, p.move(t, q)) : Y;
      if (go || (way && Tm <= 0)) {
        const r = o.ink[k] ? way : way ? o.rank[k] : 1 - o.rank[k],
          h = hash(k * 3.7 + 1),
          e = way
            ? 1 - soft(0.6 + 0.24 * r + 0.02 * h, 0.77 + 0.21 * r + 0.02 * h, Tm)
            : soft(0.03 + 0.22 * r + 0.02 * h, 0.2 + 0.22 * r + 0.02 * h, Tm),
          swap = 0.455 + 0.07 * h,
          there = way ? soft(swap - 0.005, swap + 0.045, Tm) : 1 - soft(swap, swap + 0.04, Tm);
        if (there < 0.002 || (o.ink[k] && e > 0.12)) {
          o.mats.fill(0, k * 12, k * 12 + 12);
          return;
        }
        if (e > 0) {
          const c = ap(M, ...o.mid[k]),
            R = o.rad[k] * unit * (o.k || 1),
            slot = k % ring.n,
            level = Math.floor(k / ring.n) % 3,
            size = Math.min(1, (unit * (0.36 + 0.16 * h)) / R),
            s = (1 + (size - 1) * e) * there * (o.ink[k] ? 1 - e / 0.12 : 1),
            [x, z, a] = run(slot, Tm),
            y = unit * (1.2 + level * 0.34) + Math.min(R, unit * 0.4) * 0.7 + unit * 0.05 * Math.abs(Math.sin(a * 9)),
            up = Math.sin(Math.PI * e) * unit * (0.7 + h) * 1.1 * Math.max(-1.4, Math.min(1, (7.5 - c[1] / unit) / 2.5));
          const P = [c[0] + (x - c[0]) * e, c[1] + (y - c[1]) * e + up, c[2] + (z - c[2]) * e];
          M = mul(
            T(...P),
            mul(
              RY(e * (a * 57.3 + 60 * h - 30)),
              mul(RX(Math.sin(Math.PI * e) * (h - 0.5) * 160), mul(S(s), mul(T(-c[0], -c[1], -c[2]), M))),
            ),
          );
        }
      }
      o.mats.set(M, k * 12);
    });
    gl.bindTexture(gl.TEXTURE_2D, o.tM);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, o.parts.length, gl.RGBA, gl.FLOAT, o.mats);
  }
  const bind = (p, u, t) => {
    gl.activeTexture(gl.TEXTURE0 + u[1]);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(p.u(u[0]), u[1]);
    gl.activeTexture(gl.TEXTURE0);
  };

  /** a and b: which object is there and which one comes (-1, none). T: how far the change is.
      eye: pitch, height of the ground line, distance, and how much the whole picture is moved up. */
  function draw({ a = -1, b = -1, T: Tm = 0, open = 0, openB = 0, light = 1, eye }, t, mouse, folk = null) {
    const A = a >= 0 ? build(a) : null,
      B = b >= 0 && b !== a ? build(b) : null,
      list = [];
    if (A && Tm < 0.56) list.push(A);
    if (B && Tm > 0.44) list.push(B);
    if (A && Tm < 0.56) place(A, t, open, Tm, 0);
    if (B && Tm > 0.44) place(B, t, openB, Tm, 1);
    const sway = ((Math.sin(t * 0.23) * 2 + mouse[0] * 5) * Math.PI) / 180,
      pitch = eye.pitch + mouse[1] * 1.4,
      V = mul(T(-(eye.x || 0), eye.g, -eye.dist), mul(RX(pitch), RY(sway * 57.29578))),
      V0 = mul(T(-(eye.x || 0), eye.g, -eye.dist), RX(pitch)),
      off = [0, eye.up || 0];
    const cam = (p, M = V0) => {
        gl.uniform1f(p.u("asp"), W / H);
        gl.uniform2f(p.u("off"), ...off);
        gl.uniform4fv(p.u("V"), M);
      },
      lw = Math.max(1, view.dpr * 0.9);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 1);
    gl.clearDepth(1);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const set = p => {
      gl.useProgram(p.p);
      cam(p, V);
      gl.uniform2f(p.u("px"), W, H);
      gl.uniform1f(p.u("lw"), lw);
      gl.uniform1f(p.u("light"), light);
    };
    if (light > 0.004) {
      set(pFace);
      if (land) bind(pFace, ["land", 1], land);
      for (const o of list) {
        bind(pFace, ["mt", 0], o.tM);
        gl.bindVertexArray(o.vF);
        gl.uniform1f(pFace.u("hull"), 0);
        gl.drawArrays(gl.TRIANGLES, 0, o.nS);
        if (o.nR) {
          gl.uniform1f(pFace.u("hull"), 1);
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.FRONT);
          gl.drawArrays(gl.TRIANGLES, 0, o.nR);
          gl.disable(gl.CULL_FACE);
        }
      }
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      set(pLine);
      for (const o of list)
        if (o.nL) {
          bind(pLine, ["mt", 0], o.tM);
          gl.bindVertexArray(o.vL);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.nL);
        }
      gl.disable(gl.BLEND);
    }
    last = { V: V0, sway, up: off[1] };
    if (crowd && folk) {
      const n = folk.pack(0, t);
      if (n) crowd(folk.data, n, { cam, W, H, dpr: view.dpr, sway, pitch: (pitch * Math.PI) / 180, t, dist: eye.dist });
    }
    // light, glass and smoke, over everything
    if (light > 0.004 && list.some(o => o.nA)) {
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      set(pFace);
      gl.uniform1f(pFace.u("hull"), 0);
      for (const o of list)
        if (o.nA) {
          bind(pFace, ["mt", 0], o.tM);
          gl.bindVertexArray(o.vF);
          gl.drawArrays(gl.TRIANGLES, o.nS, o.nA);
        }
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
  }
  /** From the units of an object to those of the stage: a place, and a heading for a figure. */
  const local = k => {
    const o = build(k),
      M = (o.home ??= home(o));
    return {
      s: unit * (o.k || 1),
      at: (x, y, z) => ap(M, x, y, z),
      way: (dx, dy) => Math.atan2(M[0] * dx + M[1] * dy, M[8] * dx + M[9] * dy),
    };
  };
  /** Where a point of the stage is on the screen, in pixels of the page, and how many pixels one unit takes there. */
  const screen = (x, y, z) => {
    if (!last) return null;
    const { V, sway, up } = last,
      c = Math.cos(sway),
      s = Math.sin(sway),
      p = ap(V, x * c + z * s, y, -x * s + z * c),
      w = -p[2];
    return [
      (((p[0] * F) / (W / H) / w) * 0.5 + 0.5) * view.w,
      (0.5 - ((p[1] * F) / w + up) * 0.5) * view.h,
      ((F / w) * view.h) / 2,
      w,
    ];
  };
  return {
    local,
    screen,
    resize,
    draw,
    build,
    run,
    lap,
    ring,
    info: () => ready.map((o, k) => o && [k, o.parts.length, o.tris, o.nL]),
    gl,
  };
}
