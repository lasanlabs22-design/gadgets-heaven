// Hero engine. One grid of points covers the screen. At rest the photo is drawn
// as a normal image; during a change each cell lifts off as a particle, flies,
// and lands as a cell of the next photo. The intro sends the same points through
// a halo ring and the shape of the watch first.
import type { Slide } from "./HeroStage";

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes, uGrid; uniform float uBox, uT, uIntro, uTime; uniform vec2 uPtr;
uniform sampler2D uA, uB; uniform vec4 uImgA, uImgB; uniform vec2 uMoveA, uMoveB;
const vec3 BG = vec3(.031,.033,.040);
float hash(uvec2 p){ p = p*uvec2(1597334677u,3812015801u); uint n=(p.x^p.y)*1597334677u; return float(n>>8u)/16777216.; }
float order(vec2 c){ vec2 q=(c+.5)/uGrid-vec2(.42,.5); q.x*=uRes.x/uRes.y; return min(1.,length(q)*.62)*.72+hash(uvec2(c))*.28; }
float local(vec2 c){ return clamp((uT*1.75-order(c))/.75,0.,1.); }
vec3 photo(sampler2D t, vec4 img, vec2 move, vec2 p){
  vec2 box=vec2(uRes.x,uRes.y*uBox), q=p*uRes; q.x-=move.x*uRes.x;
  vec2 d=img.xy*max(box.x/img.x,box.y/img.y)*move.y, uv=(q-(box-d)*img.zw)/d+uPtr*.006;
  float m=1.;
  if(move.x<0.) m*=smoothstep(1.,.78,uv.x);
  if(uBox<1.) m*=smoothstep(box.y,box.y*.7,q.y);
  return mix(BG,texture(t,clamp(uv,.001,.999)).rgb,m);
}`;
const QUAD_V = `#version 300 es
void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(p,0.,1.); }`;
const QUAD_F = COMMON + `
uniform vec2 uDev; out vec4 o;
void main(){ vec2 p=gl_FragCoord.xy/uDev; p.y=1.-p.y; float l=local(floor(p*uGrid));
  if(l<=0.) o=vec4(uIntro>.5?BG:photo(uA,uImgA,uMoveA,p),1.);
  else if(l>=1.) o=vec4(photo(uB,uImgB,uMoveB,p),1.);
  else o=vec4(BG,1.); }`;
const PT_V = COMMON + `
layout(location=0) in vec2 aCell; layout(location=1) in vec4 aRand; layout(location=2) in vec2 aShape; layout(location=3) in vec3 aShapeCol;
uniform float uRing, uShape, uDpr, uDust; out vec4 vCol; out float vRound;
float ease(float x){ return x*x*(3.-2.*x); }
void main(){
  float asp=uRes.x/uRes.y, cell=uRes.x/uGrid.x;
  vec3 ember=mix(vec3(1.,.36,.05),vec3(1.,.72,.34),aRand.z);
  if(uDust>.5){ // embers that keep drifting over the resting photo
    float s=fract(aRand.y+uTime*(.010+.02*aRand.x)); vec2 q=vec2(aRand.z+sin(uTime*.25+aRand.w*40.)*.03,1.05-s*1.1);
    q+=uPtr*(.01+.03*aRand.x); gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.); gl_PointSize=(1.+2.4*aRand.x*aRand.x)*uDpr;
    vCol=vec4(ember,.75*sin(s*3.1416)*(.35+.65*sin(uTime*1.3+aRand.w*60.)*sin(uTime*1.3+aRand.w*60.))); vRound=1.; return; }
  float l=local(aCell); vec2 home=(aCell+.5)/uGrid; vec2 from=home; vec3 cFrom; float sFrom=cell+.6, aFrom=1.;
  if(uIntro>.5){
    float a=aRand.x*6.2832+uTime*(.5+.35*aRand.y), g=(aRand.y+aRand.z+aRand.w-1.5);
    vec2 ring=vec2(cos(a),sin(a))*(.31+g*.030*(1.+aRand.w*1.6));
    float a0=aRand.x*6.2832-2.4; vec2 dust=vec2(cos(a0),sin(a0))*(.75+aRand.y*1.1);
    float r=ease(clamp(uRing*1.5-aRand.w*.5,0.,1.)), w=ease(clamp(uShape*1.6-aRand.y*.6,0.,1.));
    vec2 q=mix(dust,ring,r); float fly=sin(w*3.1416);
    q=mix(q,aShape+vec2(sin(uTime*1.6+aRand.w*30.),cos(uTime*1.4+aRand.z*30.))*.0016,w);
    q+=fly*vec2(cos(aRand.z*6.28+w*3.),sin(aRand.z*6.28+w*3.))*.13*aRand.w;
    q*=min(1.,asp*1.5); from=vec2(.5+q.x/asp,.5+q.y); cFrom=mix(ember*1.05,aShapeCol*1.12+.012,w*w); sFrom=mix(1.3+1.3*aRand.z,2.3,w); aFrom=mix(.75*r,1.,w);
  } else cFrom=photo(uA,uImgA,uMoveA,home);
  if(l<=0. && uIntro<.5 || l>=1.){ gl_Position=vec4(2.); gl_PointSize=0.; return; }
  float e=ease(l), k=sin(l*3.1416);
  vec2 p=mix(from,home,e), dir=home-vec2(.42,.5); float an=aRand.x*6.2832+l*4.;
  p+=k*(dir*(.25+.7*aRand.y)+vec2(cos(an)/asp,sin(an))*.16*aRand.z+vec2(0.,-.10*aRand.w));
  vec3 cTo=photo(uB,uImgB,uMoveB,home);
  vCol=vec4(mix(mix(cFrom,cTo,e),ember,k*.42*step(.45,aRand.w)),mix(aFrom,1.,e));
  float fly=mix(sFrom,mix(1.4,cell*.8,aRand.y*aRand.y),smoothstep(0.,.55,k)); 
  gl_PointSize=mix(fly,cell+.6,smoothstep(.72,1.,l))*uDpr; vRound=l>.9||(uIntro<.5&&l<.1)?0.:1.;
  gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`;
const PT_F = `#version 300 es
precision mediump float; in vec4 vCol; in float vRound; out vec4 o;
void main(){ float a=vCol.a; if(vRound>.5) a*=smoothstep(.5,.32,length(gl_PointCoord-.5)); if(a<.01) discard; o=vec4(vCol.rgb,a); }`;

export type Stage = { start(short: boolean): void; skip(): void; go(i: number): void; run(on: boolean): void; destroy(): void };

const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});

/** Reads the watch with its orange strap into a list of points with colours. */
function samplePoints(imgs: HTMLImageElement[], n: number) {
  const w = 248, h = 440, c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  for (const i of imgs) x.drawImage(i, 0, 200, 620, 1100, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, pick: number[] = [];
  // The black screen would be invisible, so it gets fewer points than the lit parts.
  for (let i = 0; i < w * h; i++) {
    const lum = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2];
    if (d[i * 4 + 3] > 160 && (lum > 110 || i % 5 === 0)) pick.push(i);
  }
  const pos = new Float32Array(n * 2), col = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const i = pick[Math.floor(Math.random() * pick.length)];
    pos[k * 2] = (((i % w) + Math.random()) / w - 0.5) * 0.96 * (w / h);
    pos[k * 2 + 1] = ((Math.floor(i / w) + Math.random()) / h - 0.5) * 0.96;
    for (let j = 0; j < 3; j++) col[k * 3 + j] = d[i * 4 + j] / 255;
  }
  return { pos, col };
}

export async function createStage(canvas: HTMLCanvasElement, slides: Slide[], onLive: () => void): Promise<Stage | null> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const imgs: (HTMLImageElement | undefined)[] = [];
  const [first, watch, strap] = await Promise.all([slides[0].src, "/images/straps/watch.webp", "/images/straps/orange-ocean.webp"].map(loadImage));
  imgs[0] = first;

  const program = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "Shader error");
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "Link error");
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n)); return cache.get(n)!; } };
  };
  const quad = program(QUAD_V, QUAD_F), pts = program(PT_V, PT_F);
  const textures: WebGLTexture[] = [];
  const upload = (i: number, img: HTMLImageElement) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    textures[i] = t; imgs[i] = img;
  };
  upload(0, first);
  slides.forEach((s, i) => { if (i) loadImage(s.src).then((img) => { if (!dead) upload(i, img); }, () => {}); });

  const vao = gl.createVertexArray()!, empty = gl.createVertexArray()!, buffers = [0, 1, 2, 3].map(() => gl.createBuffer()!);
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, count = 0, dead = false;
  const layout = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === W && Math.abs(h - H) < 1)) return;
    W = w; H = h; dpr = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.75);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const size = Math.sqrt((W * H) / (W < 760 ? 20000 : 52000));
    cols = Math.ceil(W / size); rows = Math.ceil(H / size); count = cols * rows;
    const cell = new Float32Array(count * 2), rand = new Float32Array(count * 4).map(() => Math.random());
    for (let i = 0; i < count; i++) { cell[i * 2] = i % cols; cell[i * 2 + 1] = Math.floor(i / cols); }
    const shape = samplePoints([strap, watch], count);
    gl.bindVertexArray(vao);
    [[cell, 2], [rand, 4], [shape.pos, 2], [shape.col, 3]].forEach(([data, n], i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
      gl.bufferData(gl.ARRAY_BUFFER, data as Float32Array, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n as number, gl.FLOAT, false, 0, 0);
    });
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(canvas);

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5; } };
  addEventListener("pointermove", move);

  let a = 0, b = 0, intro = false, live = false, clock = 0, last = 0, frame = 0, on = true, since: number[] = [];
  let introAt = 0, changeAt = -1; // seconds on `clock`
  let queued = -1;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const zoom = (i: number) => 1.02 + 0.085 * (1 - Math.exp(-(clock - (since[i] ?? clock)) / 9));

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    clock += Math.min(0.05, (now - last) / 1000); last = now;
    ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
    const t = clock - introAt;
    const ring = intro ? clamp(t / 1.15) : 1, shape = intro ? clamp((t - 1.45) / 1.05) : 1;
    if (intro && t > 3.15 && changeAt < 0) { changeAt = clock; since[b] = clock; onLiveSoon(); }
    let p = changeAt < 0 ? 0 : clamp((clock - changeAt) / (intro ? 1.9 : 1.8));
    if (p >= 1) { intro = false; a = b; changeAt = -1; p = 0; if (queued >= 0) { const q = queued; queued = -1; go(q); } }
    const narrow = W < 860;
    const set = (g: typeof quad) => {
      gl.useProgram(g.p);
      gl.uniform2f(g.u("uRes"), W, H); gl.uniform2f(g.u("uGrid"), cols, rows); gl.uniform2f(g.u("uPtr"), ptr.x, ptr.y);
      gl.uniform1f(g.u("uBox"), narrow ? 0.66 : 1); gl.uniform1f(g.u("uT"), p); gl.uniform1f(g.u("uIntro"), intro ? 1 : 0); gl.uniform1f(g.u("uTime"), clock);
      [a, b].forEach((i, k) => {
        gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        const n = k ? "B" : "A", s = slides[i], m = imgs[i]!;
        gl.uniform1i(g.u("u" + n), k);
        gl.uniform4f(g.u("uImg" + n), m.width, m.height, s.focus[0], s.focus[1]);
        gl.uniform2f(g.u("uMove" + n), narrow ? 0 : s.shift, zoom(i));
      });
    };
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    set(quad); gl.uniform2f(quad.u("uDev"), canvas.width, canvas.height);
    gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    set(pts); gl.uniform1f(pts.u("uRing"), ring); gl.uniform1f(pts.u("uShape"), shape); gl.uniform1f(pts.u("uDpr"), dpr); gl.uniform1f(pts.u("uDust"), 0);
    gl.bindVertexArray(vao);
    if (intro || changeAt >= 0) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, count); }
    if (!intro) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.uniform1f(pts.u("uDust"), 1); gl.drawArrays(gl.POINTS, 0, narrow ? 90 : 220); }
  };
  const onLiveSoon = () => { if (!live) { live = true; setTimeout(() => !dead && onLive(), 700); } };
  const run = (v: boolean) => {
    on = v; cancelAnimationFrame(frame);
    if (v && !dead) { last = performance.now(); frame = requestAnimationFrame(draw); }
  };
  const go = (i: number) => {
    if (intro || changeAt >= 0) { queued = i; return; }
    if (i === a || !textures[i]) return;
    b = i; since[i] = clock; changeAt = clock;
  };
  const lost = (e: Event) => { e.preventDefault(); run(false); };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    start(short) { intro = true; introAt = clock - (short ? 2.5 : 0); if (on) run(true); },
    skip() { if (intro && changeAt < 0) introAt = clock - 3.2; },
    go, run,
    destroy() {
      dead = true; cancelAnimationFrame(frame); ro.disconnect(); removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", lost);
      textures.forEach((t) => t && gl.deleteTexture(t)); buffers.forEach((x) => gl.deleteBuffer(x));
      gl.deleteVertexArray(vao); gl.deleteVertexArray(empty); gl.deleteProgram(quad.p); gl.deleteProgram(pts.p);
    },
  };
}
