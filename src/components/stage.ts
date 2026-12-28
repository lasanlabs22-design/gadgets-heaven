// Hero engine. The photos are drawn by one full-screen shader. A halo of light
// opens like a lens to bring in the next photo. In the intro a 3D watch turns
// inside that halo, then lands on the wrist in the first photo.
import {
  LinearFilter, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture,
  Vector2, Vector4, WebGLRenderer, WebGLRenderTarget,
} from "three";
import type { Slide } from "./HeroStage";
import { buildWatch } from "./watch3d";

const FRAG = `
uniform vec2 uRes, uDev, uPtr, uC, uMoveA, uMoveB; uniform vec4 uImgA, uImgB; uniform sampler2D uA, uB, uWatch;
uniform float uBox, uR, uArc, uGlow, uIn, uIntro, uFade, uTime;
const vec3 BG = vec3(.031,.035,.043);
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec3 photo(sampler2D t, vec4 img, vec2 move, vec2 q){
  vec2 box=vec2(uRes.x,uRes.y*uBox); float m=uBox<1.?smoothstep(box.y,box.y*.7,q.y):1.; q.x-=move.x*uRes.x;
  vec2 d=img.xy*max(box.x/img.x,box.y/img.y)*move.y, uv=(q-(box-d)*img.zw)/d+uPtr*.008;
  if(move.x<0.) m*=smoothstep(1.,.78,uv.x);
  return mix(BG,texture2D(t,clamp(uv,.001,.999)).rgb,m);
}
void main(){
  vec2 q=vec2(gl_FragCoord.x,uDev.y-gl_FragCoord.y)/uDev*uRes, v=q-uC; float d=length(v), e=d-uR, unit=min(uRes.x,uRes.y);
  vec3 col=uIntro>.5?BG:photo(uA,uImgA,uMoveA,q);
  if(uGlow>0.||uR>0.){
    float w=clamp(uR*.34,8.,unit*.2);
    if(uIn>0.&&e<1.){ // inside the lens: the next photo, bent and split at the rim
      float k=smoothstep(-w,0.,e); vec2 off=-v/max(d,1.)*k*k*k*w*.42; vec3 n;
      if(k>0.) n=vec3(photo(uB,uImgB,uMoveB,q+off).r,photo(uB,uImgB,uMoveB,q+off*1.05).g,photo(uB,uImgB,uMoveB,q+off*1.1).b);
      else n=photo(uB,uImgB,uMoveB,q);
      col=mix(col,n,uIn*smoothstep(1.,-1.,e));
    }
    float a=atan(v.x,-v.y), f=fract(a/6.28318+1.), arc=uArc>=1.?1.:smoothstep(0.,.05,uArc-f)*smoothstep(0.,.025,f+.025*smoothstep(.8,1.,uArc));
    float life=.78+.22*sin(a*2.-uTime*1.7)*sin(a*3.+uTime*.8), th=max(1.6,unit*.0045);
    float core=exp(-e*e/(th*th)), near=exp(-abs(e)/(unit*.018)), far=exp(-abs(e)/(unit*.11));
    if(uIntro>.5) { vec2 s=mat2(.8,.6,-.6,.8)*q/unit; far*=.7+.7*noise(s*3.+vec2(uTime*.12,-uTime*.2))*noise(s.yx*5.3-uTime*.15); }
    col+=uGlow*arc*life*(vec3(1.,.80,.58)*core*1.25+vec3(1.,.36,.06)*near*.62);
    col+=uGlow*min(uArc,1.)*life*vec3(1.,.30,.05)*far*.30;
  }
  if(uFade>0.){ vec4 s=texture2D(uWatch,gl_FragCoord.xy/uDev); col=mix(col,s.rgb/max(s.a,.004),s.a*uFade); }
  gl_FragColor=vec4(col+(hash(gl_FragCoord.xy*.013+fract(uTime))-.5)/110.,1.);
}`;

export type Stage = { start(short: boolean): void; skip(): void; go(i: number): void; run(on: boolean): void; destroy(): void };

const loadTexture = (src: string) => new Promise<Texture>((ok, no) => {
  const i = new Image();
  i.onload = () => {
    const t = new Texture(i);
    t.flipY = false; t.generateMipmaps = false; t.minFilter = LinearFilter; t.needsUpdate = true;
    ok(t);
  };
  i.onerror = no;
  i.src = src;
});

const OPEN_AT = 3, OPEN = 1.7, CHANGE = 1.6; // seconds
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const out = (x: number) => 1 - (1 - clamp(x)) ** 4;
const inOut = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export async function createStage(canvas: HTMLCanvasElement, slides: Slide[], onLive: () => void): Promise<Stage> {
  const tex: Texture[] = [await loadTexture(slides[0].src)];
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  renderer.autoClear = false;
  let dead = false;
  slides.forEach((s, i) => { if (i) loadTexture(s.src).then((t) => { if (dead) t.dispose(); else tex[i] = t; }, () => {}); });

  const v2 = () => ({ value: new Vector2() }), v4 = () => ({ value: new Vector4() }), num = (value = 0) => ({ value });
  const u = {
    uRes: v2(), uDev: v2(), uPtr: v2(), uC: v2(), uMoveA: v2(), uMoveB: v2(), uImgA: v4(), uImgB: v4(),
    uA: { value: tex[0] }, uB: { value: tex[0] }, uWatch: { value: null as Texture | null },
    uBox: num(1), uR: num(), uArc: num(), uGlow: num(), uIn: num(), uIntro: num(), uFade: num(), uTime: num(),
  };
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: u, vertexShader: "void main(){ gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: FRAG, depthTest: false, depthWrite: false }));
  quad.frustumCulled = false;
  const flat = new Scene(), flatCam = new OrthographicCamera(), cam = new PerspectiveCamera(26, 1, 1, 60);
  flat.add(quad); cam.position.z = 10;
  let model: ReturnType<typeof buildWatch> | null = null, target: WebGLRenderTarget | null = null;
  const dropModel = () => { model?.dispose(); target?.dispose(); model = target = null; u.uWatch.value = null; u.uFade.value = 0; };

  let W = 0, H = 0, quality = 1, narrow = false;
  // Ordinary screens get extra detail for the watch; phone screens are dense enough already.
  const fine = () => { const k = renderer.getPixelRatio() < 1.4 ? 1.5 : 1; return [Math.max(1, Math.round(u.uDev.value.x * k)), Math.max(1, Math.round(u.uDev.value.y * k))] as const; };
  const layout = (force = false) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (!force && w === W && Math.abs(h - H) < 1)) return;
    W = w; H = h; narrow = W < 860 && H > W * 0.8;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 860 ? 2 : 1.75) * quality);
    renderer.setSize(W, H, false);
    renderer.getDrawingBufferSize(u.uDev.value);
    target?.setSize(...fine());
    u.uRes.value.set(W, H); u.uBox.value = narrow ? 0.66 : 1;
    cam.aspect = W / H; cam.updateProjectionMatrix();
  };
  layout();
  const ro = new ResizeObserver(() => layout());
  ro.observe(canvas);

  const ptr = { x: 0, y: 0 };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; } };
  addEventListener("pointermove", move);

  let a = 0, b = 0, intro = false, live = false, clock = 0, last = 0, frame = 0, on = true, introAt = 0, changeAt = -1, queued = -1, slow = 0;
  const since: number[] = [];
  const zoom = (i: number, p = 1) => 1.02 + 0.085 * (1 - Math.exp(-(clock - (since[i] ?? clock)) / 9)) + 0.16 * (1 - out(p));
  /** Where a point of a photo lands on screen. Mirrors photo() in the shader. */
  const place = (i: number, [x, y]: [number, number], z: number) => {
    const s = slides[i], img = tex[i].image as HTMLImageElement, box = [W, H * u.uBox.value];
    const k = Math.max(box[0] / img.width, box[1] / img.height) * z, dw = img.width * k, dh = img.height * k;
    return { x: (x - u.uPtr.value.x * 0.008) * dw + (box[0] - dw) * s.focus[0] + (narrow ? 0 : s.shift * W), y: (y - u.uPtr.value.y * 0.008) * dh + (box[1] - dh) * s.focus[1], dw };
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (!W) { last = now; return layout(); } // the page has no size yet
    const dt = (now - last) / 1000;
    clock += Math.min(0.05, dt); last = now;
    // Slower phones get fewer pixels, not fewer frames.
    if (dt > 0.024 && dt < 0.2) { if (++slow > 45 && quality > 0.6) { quality *= 0.8; slow = 0; layout(true); } } else if (slow > 0) slow -= 0.5;
    u.uPtr.value.x += (ptr.x - u.uPtr.value.x) * 0.05; u.uPtr.value.y += (ptr.y - u.uPtr.value.y) * 0.05;
    const t = clock - introAt;
    if (intro && t > OPEN_AT && changeAt < 0) { changeAt = clock; since[b] = clock; }
    let p = changeAt < 0 ? 0 : clamp((clock - changeAt) / (intro ? OPEN : CHANGE));
    if (intro && p > 0.45 && !live) { live = true; onLive(); }
    if (p >= 1) { if (intro) dropModel(); intro = false; a = b; changeAt = -1; p = 0; if (queued >= 0) { const q = queued; queued = -1; go(q); } }

    const changing = changeAt >= 0, zb = zoom(b, changing ? p : 1), spot = place(b, slides[b].spot, zb);
    const r0 = Math.min(H * 0.31, W * 0.42), cx = W / 2, cy = H * 0.47;
    u.uIntro.value = intro ? 1 : 0; u.uTime.value = clock;
    if (intro) {
      const far = Math.hypot(W, H) * 0.62;
      u.uC.value.set(cx, cy); u.uR.value = r0 + (far - r0) * inOut(p); u.uIn.value = smooth(p * 3);
      u.uArc.value = inOut(t / 1.1); u.uGlow.value = 1 - smooth((p - 0.6) / 0.4);
    } else {
      const far = Math.hypot(Math.max(spot.x, W - spot.x), Math.max(spot.y, H - spot.y)) + 40;
      u.uC.value.set(spot.x, spot.y); u.uR.value = changing ? far * inOut(p) : 0; u.uIn.value = changing ? 1 : 0;
      u.uArc.value = 1; u.uGlow.value = changing ? smooth(p * 8) * (1 - smooth((p - 0.65) / 0.35)) : 0;
    }
    for (const [n, i, z] of [["A", a, zoom(a)], ["B", b, zb]] as const) {
      const s = slides[i], img = tex[i].image as HTMLImageElement;
      u[`u${n}`].value = tex[i]; u[`uImg${n}`].value.set(img.width, img.height, s.focus[0], s.focus[1]); u[`uMove${n}`].value.set(narrow ? 0 : s.shift, z);
    }

    if (intro && model && target) {
      const world = (2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360)) / H; // world units per pixel
      const fly = inOut(p / 0.72), land = slides[b].land, turn = out(t / 2.6), idle = Math.sin(t * 0.9) * 0.05;
      const size = r0 * 1.02 * mix(0.82, 1, out(t / 1.8)), end = land ? land.width * spot.dw : r0 * 0.12;
      const [rx, ry, rz] = land?.turn ?? [0, 0, 0], arc = Math.sin(fly * Math.PI) * H * 0.05;
      const { watch, glass, scene } = model;
      watch.scale.setScalar(size * (end / size) ** fly * world);
      watch.position.set((mix(cx, spot.x, fly) - W / 2) * world, (H / 2 - mix(cy, spot.y, fly) + arc) * world, 0);
      watch.rotation.set(mix(0.16 + u.uPtr.value.y * 0.5, rx, fly), mix(mix(-2.1, -0.5, turn) + idle + u.uPtr.value.x * 0.8, ry, fly), mix(-0.07, rz, fly), "ZYX");
      scene.environmentIntensity = mix(0.03, 1.05, smooth((t - 0.25) / 1.3));
      scene.environmentRotation.y = glass.envMapRotation.y = mix(-1.5, 0.35, out(t / 3.2));
      glass.envMapIntensity = scene.environmentIntensity * mix(0.12, 0.05, smooth((t - 1.1) / 0.8));
      glass.emissiveIntensity = t < 1.55 ? 0 : t < 1.62 ? 0.5 : t < 1.7 ? 0.1 : mix(0.3, 1.25, smooth((t - 1.7) / 0.5));
      u.uFade.value = smooth(t / 0.5) * (1 - smooth((p - 0.72) / 0.2));
      renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
    }
    renderer.render(flat, flatCam);
  };
  const run = (v: boolean) => {
    on = v; cancelAnimationFrame(frame);
    if (v && !dead) { last = performance.now(); frame = requestAnimationFrame(draw); }
  };
  const go = (i: number) => {
    if (intro || changeAt >= 0) { queued = i; return; }
    if (i === a || !tex[i]) return;
    b = i; since[i] = clock; changeAt = clock;
  };
  // Phones drop the graphics context in background tabs; three.js rebuilds it.
  const lost = () => cancelAnimationFrame(frame), restored = () => { if (on) run(true); };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  return {
    start(short) {
      model = buildWatch(renderer);
      target = new WebGLRenderTarget(...fine(), { samples: 4 });
      u.uWatch.value = target.texture;
      renderer.compile(model.scene, cam);
      intro = true; introAt = clock - (short ? 1.9 : 0);
      if (on) run(true);
    },
    skip() { if (intro && changeAt < 0) introAt = clock - OPEN_AT; },
    go, run,
    destroy() {
      dead = true; cancelAnimationFrame(frame); ro.disconnect(); removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", restored);
      dropModel(); tex.forEach((t) => t?.dispose()); quad.geometry.dispose(); quad.material.dispose(); renderer.dispose();
    },
  };
}
