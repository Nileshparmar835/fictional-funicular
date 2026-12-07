import * as THREE from '../viewer/three.module.js';
export {THREE};
export const INK = '#1a1522';
export const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export const sat = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = sat(x); return x * x * (3 - 2 * x); };
export const easeOut = (x) => 1 - Math.pow(1 - sat(x), 3);
export const back = (x) => { x = sat(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const mix = (a, b, t) => a + (b - a) * t;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); if (draw) draw(g, w, h);
  return c;
}
export function tex(w, h, draw, repeat) {
  const t = new THREE.CanvasTexture(canvas(w, h, draw));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function text(g, s, x, y, size, color, align = 'center') {
  g.font = `${size}px OS, HI`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y);
}
export function rr(g, x, y, w, h, r, fill, stroke, lw) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function speckle(g, w, h, n, seed, a = 0.05) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
}

// ---------- materials
const cache = new Map();
export function std(color, o = {}) {
  const key = JSON.stringify([color, o.rough, o.metal, o.emissive, o.ei, o.map && o.map.uuid, o.opacity, o.side]);
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.82, metalness: o.metal ?? 0, map: o.map || null, emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1 });
  if (o.opacity != null) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
  if (o.side) m.side = o.side;
  cache.set(key, m); return m;
}
export const glow = (color, k = 2.2) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }); m.fog = false; return m; };
export const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true, opacity: o.opacity ?? 1 });
const grad = (() => { const d = new Uint8Array([150, 150, 150, 255, 178, 178, 178, 255, 222, 222, 222, 255, 246, 246, 246, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 5, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
export function toon(color, o = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, map: o.map || null });
  m.emissive = new THREE.Color(color); m.emissiveIntensity = o.lift ?? 0.09; if (o.map) m.emissiveMap = o.map;
  if (o.side) m.side = o.side; return m;
}
const outCache = new Map();
export function outlineMat(w, color = INK) {
  const key = w + color; if (outCache.has(key)) return outCache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { w: { value: w }, c: { value: new THREE.Color(color) } }, side: THREE.BackSide,
    vertexShader: 'uniform float w;void main(){vec3 p=position+normalize(normal)*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'
  });
  outCache.set(key, m); return m;
}
export function outline(mesh, w = 0.015) { const o = new THREE.Mesh(mesh.geometry, outlineMat(w)); o.userData.outline = true; mesh.add(o); return mesh; }

// ---------- mesh helpers
export function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m;
}
export function box(p, w, h, d, mat, x, y, z, o = {}) {
  const m = mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? std(mat) : mat, p, x, y, z, o.shadow ?? true);
  if (o.line) { const t = o.line; const e = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * t, h + 2 * t, d + 2 * t), outlineMat(0)); m.add(e); }
  return m;
}
export function rbox(p, w, h, d, r, mat, x, y, z, line) {
  const s = new THREE.Shape(); const hw = w / 2 - r, hh = h / 2 - r;
  s.absarc(hw, hh, r, 0, Math.PI / 2); s.absarc(-hw, hh, r, Math.PI / 2, Math.PI); s.absarc(-hw, -hh, r, Math.PI, 1.5 * Math.PI); s.absarc(hw, -hh, r, 1.5 * Math.PI, 2 * Math.PI);
  const b = Math.min(r * 0.5, d * 0.25);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b * 0.6, bevelThickness: b, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  const m = mesh(g, typeof mat === 'string' ? std(mat) : mat, p, x, y, z);
  if (line) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 35), new THREE.LineBasicMaterial({ color: INK })); m.add(e); }
  return m;
}
export function cyl(p, r1, r2, h, mat, x, y, z, seg = 24) { return mesh(new THREE.CylinderGeometry(r1, r2, h, seg), typeof mat === 'string' ? std(mat) : mat, p, x, y, z); }
export function ball(p, r, mat, x, y, z, s) { const m = mesh(new THREE.SphereGeometry(r, 28, 20), typeof mat === 'string' ? std(mat) : mat, p, x, y, z); if (s) m.scale.set(...s); return m; }
export function plane(p, w, h, mat, x, y, z, o = {}) { const m = mesh(new THREE.PlaneGeometry(w, h), mat, p, x, y, z, false); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; return m; }
export function tube(p, pts, r, mat, seg = 48) { const c = new THREE.CatmullRomCurve3(pts.map(a => V(...a))); return mesh(new THREE.TubeGeometry(c, seg, r, 8, false), typeof mat === 'string' ? std(mat) : mat, p); }
const UP = V(0, 1, 0);
export function stick(m, a, b) { const d = V(0, 0, 0).subVectors(b, a); const L = d.length() || 1e-4; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
export function group(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; }
let blobTex;
export function blob(p, x, z, r, a = 0.55) {
  blobTex ||= tex(128, 128, (g) => { const k = g.createRadialGradient(64, 64, 4, 64, 64, 62); k.addColorStop(0, 'rgba(15,10,25,1)'); k.addColorStop(1, 'rgba(15,10,25,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
  const m = plane(p, r * 2, r * 1.5, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: a, depthWrite: false }), x, 0.006, z, { rx: -Math.PI / 2 }); return m;
}
let haloTex;
export function halo(p, x, y, z, size, color, a = 0.5) {
  haloTex ||= tex(128, 128, (g) => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(0.35, 'rgba(255,255,255,.35)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.set(size, size, 1); p.add(s); return s;
}
