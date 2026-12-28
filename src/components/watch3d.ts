// The Ultra 4 Pro built from geometry, one unit wide, so the intro can light it
// and turn it like a real object. Nothing here is downloaded as a 3D file.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry, SRGBColorSpace,
  TorusGeometry, Vector3, type WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const FACE_W = 0.82, FACE_H = 0.99;

// Converts to display colours before the edges are smoothed, which keeps bright metal edges clean.
const TONE = `{ vec3 c = gl_FragColor.rgb; float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o;
  float p = max(c.r, max(c.g, c.b)); if (p > .76) { float n = 1. - .0576 / (p - .52); c *= n / p; c = mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
  c = max(c, 0.); gl_FragColor.rgb = mix(c * 12.92, 1.055 * pow(c, vec3(.41667)) - .055, step(.0031308, c)); }`;

function roundRect(w: number, h: number, r: number) {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
const slab = (s: Shape, depth: number, bevel: number, z: number) => {
  const g = new ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 8, curveSegments: 20 });
  g.translate(0, 0, z - depth / 2 + bevel);
  return g;
};

/** The watch face, drawn as vectors so it stays sharp at any size. */
function drawFace() {
  const c = document.createElement("canvas"), k = 9;
  c.width = 100 * k; c.height = 100 * (FACE_H / FACE_W) * k;
  const x = c.getContext("2d")!, blue = "#2cb6ff", cy = 60, font = getComputedStyle(document.body).fontFamily;
  x.scale(k, k);
  x.fillStyle = "#020203"; x.fillRect(0, 0, 100, 130);
  const ray = (deg: number, r1: number, r2: number) => {
    const a = (deg * Math.PI) / 180;
    x.beginPath(); x.moveTo(50 + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.lineTo(50 + Math.cos(a) * r2, cy + Math.sin(a) * r2); x.stroke();
  };
  const arc = (r: number, from: number, to: number, w: number) => {
    x.lineWidth = w; x.beginPath(); x.arc(50, cy, r, (from * Math.PI) / 180, (to * Math.PI) / 180); x.stroke();
  };
  x.strokeStyle = blue;
  for (let d = -218; d <= 38; d += 4) { x.lineWidth = d % 5 ? 0.45 : 0.9; x.globalAlpha = d % 5 ? 0.6 : 1; ray(d, 38.5, 41.5); }
  x.globalAlpha = 0.35;
  for (let d = -218; d <= 38; d += 8) { x.lineWidth = 0.5; ray(d, 31.5, 33.5); }
  x.globalAlpha = 1;
  arc(40, -146, -128, 3.4); arc(40, -126, -111, 3.4); arc(40, -69, -54, 3.4); arc(40, -52, -34, 3.4);
  arc(38.5, -104, -76, 7);
  x.textAlign = "center"; x.textBaseline = "middle";
  const text = (t: string, px: number, py: number, size: number, col: string, weight = 600) => { x.font = `${weight} ${size}px ${font}`; x.fillStyle = col; x.fillText(t, px, py); };
  text("60", 50, 22, 5.4, "#001522", 800); text("60°", 50.8, 11.5, 6.6, "#f3f7fa"); text("W", 50, 30.5, 4.4, blue);
  text("10:09", 50, cy + 1, 24.5, "#fff", 600);
  // Heart rate
  x.fillStyle = blue; x.beginPath(); x.moveTo(31, 96); x.bezierCurveTo(21, 89, 26, 83.5, 31, 87.6); x.bezierCurveTo(36, 83.5, 41, 89, 31, 96); x.fill();
  text("102", 31, 103.5, 6.6, "#f3f7fa");
  // Battery
  x.lineWidth = 0.9; x.beginPath(); x.roundRect(63, 87, 12.5, 7.6, 1.6); x.stroke(); x.fillRect(64.8, 88.8, 9, 4); x.fillRect(76.3, 89.4, 1.2, 2.8);
  text("100%", 69.5, 103.5, 6.6, "#f3f7fa");
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** A ribbed strap: a rounded outline swept along a loop from the top lug to the bottom one. */
function strapGeometry() {
  const half = [[0.5, -0.03], [0.6, -0.055], [0.69, -0.15], [0.735, -0.32], [0.725, -0.54], [0.61, -0.79], [0.35, -0.98]];
  const loop = [...half, [0, -1.04], ...half.toReversed().map(([y, z]) => [-y, z])].map(([y, z]) => new Vector3(0, y, z));
  const curve = new CatmullRomCurve3(loop), N = 420, K = 26, length = curve.getLength();
  const pos: number[] = [], idx: number[] = [], pw = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
  for (let j = 0; j <= N; j++) {
    const u = j / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), ends = Math.min(1, Math.min(u, 1 - u) / 0.1);
    const w = 0.4 - 0.045 * ends * ends * (3 - 2 * ends), rib = 0.045 * Math.abs(Math.sin((u * length * Math.PI) / 0.165)) ** 0.72;
    for (let k = 0; k < K; k++) {
      const a = (k / K) * Math.PI * 2, s = Math.sin(a), n = pw(s, 0.6) * 0.036 + (s > 0 ? s ** 0.4 * rib : 0);
      pos.push(pw(Math.cos(a), 0.32) * w, p.y - t.z * n, p.z + t.y * n);
      if (j < N) { const q = j * K + k, r = j * K + ((k + 1) % K); idx.push(q, r, q + K, r, r + K, q + K); }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildWatch(renderer: WebGLRenderer) {
  const scene = new Scene(), watch = new Group();
  scene.add(watch);

  // Studio: two softboxes, a cool strip and the ember halo, seen only as reflections.
  const studio = new Scene();
  const panel = (w: number, h: number, at: [number, number, number], col: string, power: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(power), side: 2 }));
    m.position.set(...at); m.lookAt(0, 0, 0); studio.add(m);
  };
  panel(5, 2.2, [0, 5, 2.5], "#fff6ea", 6); panel(1.6, 6, [-5, 0.5, 1.6], "#e6eeff", 5); panel(2.2, 5, [5, 0.8, 0.6], "#fff3e4", 3.2);
  panel(2.4, 5, [3.4, -1, -4.4], "#ff6a14", 5); panel(6, 1.2, [0, -5, 1], "#ff7a2a", 1.6);
  const halo = new Mesh(new TorusGeometry(4, 0.22, 8, 60), new MeshBasicMaterial({ color: new Color("#ff6a14").multiplyScalar(5) }));
  halo.position.z = -4; studio.add(halo);
  const pmrem = new PMREMGenerator(renderer), env = pmrem.fromScene(studio, 0.015);
  pmrem.dispose();
  scene.environment = env.texture;

  const titanium = new MeshPhysicalMaterial({ color: "#b9b5ae", metalness: 1, roughness: 0.33 });
  const polished = new MeshPhysicalMaterial({ color: "#b7b2aa", metalness: 1, roughness: 0.27 });
  const orange = new MeshPhysicalMaterial({ color: "#ff5a08", metalness: 0.35, roughness: 0.34, clearcoat: 0.5 });
  const rubber = new MeshPhysicalMaterial({ color: "#f24d05", roughness: 0.4, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  const dark = new MeshStandardMaterial({ color: "#0b0b0d", roughness: 0.6 });
  const face = drawFace();
  const glass = new MeshPhysicalMaterial({ color: "#020203", roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.04, emissive: "#ffffff", emissiveMap: face, emissiveIntensity: 0, envMap: env.texture });
  for (const m of [titanium, polished, orange, rubber, dark, glass]) m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <colorspace_fragment>", TONE); };
  const add = (g: BufferGeometry, m: MeshStandardMaterial, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); watch.add(o); return o; };

  add(slab(roundRect(1, 1.19, 0.32), 0.3, 0.085, 0), titanium);
  add(slab(roundRect(0.8, 0.98, 0.26), 0.12, 0.03, -0.15), dark);
  const lip = roundRect(0.9, 1.08, 0.28);
  lip.holes.push(roundRect(FACE_W, FACE_H, 0.235));
  add(slab(lip, 0.06, 0.014, 0.15), polished);
  const screen = new ShapeGeometry(roundRect(FACE_W + 0.02, FACE_H + 0.02, 0.24), 20), p = screen.attributes.position, uv = screen.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / FACE_W + 0.5, p.getY(i) / FACE_H + 0.5);
  add(screen, glass, 0, 0, 0.166);

  add(new RoundedBoxGeometry(0.1, 0.66, 0.2, 5, 0.04), titanium, 0.505, -0.02, -0.005);
  add(new RoundedBoxGeometry(0.03, 0.25, 0.085, 4, 0.014), polished, 0.556, -0.17, -0.005);
  const gear = new Shape();
  for (let i = 0; i <= 192; i++) { const a = (i / 192) * Math.PI * 2, r = 0.088 + 0.0045 * Math.tanh(3 * Math.sin(a * 32)); gear.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  add(slab(gear, 0.1, 0.012, 0), polished, 0.575, 0.18).rotation.y = Math.PI / 2;
  add(new TorusGeometry(0.068, 0.009, 10, 48), orange, 0.626, 0.18).rotation.y = Math.PI / 2;
  add(new RoundedBoxGeometry(0.045, 0.36, 0.11, 5, 0.02), orange, -0.502, -0.06);
  for (const y of [0.21, 0.25, 0.29]) add(new RoundedBoxGeometry(0.02, 0.018, 0.075, 3, 0.008), dark, -0.494, y);
  add(strapGeometry(), rubber);

  return {
    scene, watch, glass,
    dispose() {
      for (const s of [scene, studio]) s.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); o.material.dispose(); } });
      face.dispose(); env.dispose();
    },
  };
}
