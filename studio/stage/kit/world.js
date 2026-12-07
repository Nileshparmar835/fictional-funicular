import { THREE, INK, tex, canvas, text, rr, speckle, rng, std, glow, flat, toon, outline, outlineMat, mesh, box, rbox, cyl, ball, plane, tube, group, blob, halo, V, sat, mix, ease, back } from '../lib.js';
import { Person } from './people.js';

function stage(bg) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const hemi = new THREE.HemisphereLight('#ffffff', '#553333', 1.2); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffe2b8', 1.6); key.position.set(-2.6, 5.2, 4.2); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); const c = key.shadow.camera; c.left = c.bottom = -4.5; c.right = c.top = 4.5; c.near = 0.5; c.far = 16; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key); scene.add(key.target);
  const S = { scene, hemi, key, actors: {}, dyn: [], points: [], lamps: [] };
  S.who = (id, kind = id, parent = scene) => { if (!S.actors[id]) S.actors[id] = new Person(id, parent, kind); return S.actors[id]; };
  S.light = (color, power, x, y, z, parent = scene, dist = 7) => { const l = new THREE.PointLight(color, power, dist, 1.8); l.position.set(x, y, z); parent.add(l); S.points.push(l); return l; };
  S.prop = (o) => { S.dyn.push(o); o.visible = false; return o; };
  S.reset = () => { for (const a of Object.values(S.actors)) a.visible = false; for (const o of S.dyn) o.visible = false; for (const l of S.lamps) l.intensity = 0; };
  S.mood = (m) => { const [hs, hg, hi, kc, ki] = m; hemi.color.set(hs); hemi.groundColor.set(hg); hemi.intensity = hi; key.color.set(kc); key.intensity = ki; };
  return S;
}

// ---------- shared textures
const woodTex = (base, dark, light, n = 8, seed = 3, rep) => tex(512, 512, (g) => {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512); const w = 512 / n;
  for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,220,180,${r() * 0.09})` : `rgba(40,10,0,${r() * 0.14})`; g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 9; k++) { g.strokeStyle = r() > 0.4 ? dark : light; g.globalAlpha = 0.25 + r() * 0.35; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = i * w + r() * w; const y = r() * 512, L = 40 + r() * 260; g.moveTo(x, y); g.bezierCurveTo(x + r() * 8 - 4, y + L * .3, x + r() * 8 - 4, y + L * .7, x, y + L); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = dark; g.fillRect(i * w, 0, 3, 512); g.fillStyle = light; g.globalAlpha = 0.35; g.fillRect(i * w + 3, 0, 2, 512); g.globalAlpha = 1; }
}, rep);
const checkTex = (a, b, n, rep, line = 'rgba(30,15,20,.35)') => tex(512, 512, (g) => { const w = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * w, j * w, w, w); g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(i * w, j * w, w, w); } speckle(g, 512, 512, 2600, 9, 0.06); }, rep);
const paperTex = (base, motif, rep) => tex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = motif; g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * 64 + (j % 2) * 32, y = j * 64; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 8, y); g.lineTo(x, y + 14); g.lineTo(x - 8, y); g.fill(); } g.fillRect(0, 0, 3, 256); g.fillRect(128, 0, 3, 256); g.globalAlpha = 1; speckle(g, 256, 256, 900, 4, 0.05); }, rep);

function sconce(S, p, x, y, z, color = '#ffc56e', power = 3.2) {
  const g = group(p, x, y, z); const br = std('#d49a45', { metal: 0.55, rough: 0.35 });
  rbox(g, 0.13, 0.3, 0.05, 0.03, br, 0, -0.1, 0.02, true); tube(g, [[0, -0.1, 0.03], [0, -0.12, 0.16], [0, 0.0, 0.2]], 0.018, br, 16);
  const s = cyl(g, 0.13, 0.08, 0.2, glow('#ffe3a6', 1.5), 0, 0.1, 0.2); s.castShadow = false; cyl(g, 0.14, 0.14, 0.025, br, 0, 0.21, 0.2);
  halo(g, 0, 0.1, 0.26, 1.0, color, 0.42); S.light(color, power, 0, 0.14, 0.45, g, 5); return g;
}
function pot(p, x, z, k = 1, seed = 7, y = 0) {
  const g = group(p, x, y, z); const clay = toon('#c8623c'); outline(cyl(g, 0.2 * k, 0.14 * k, 0.28 * k, clay, 0, 0.14 * k, 0), 0.012); outline(cyl(g, 0.22 * k, 0.22 * k, 0.05 * k, clay, 0, 0.29 * k, 0), 0.012);
  const leaves = group(g, 0, 0.3 * k, 0); const r = rng(seed);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, h = 0.1 + r() * 0.42, d = 0.05 + r() * 0.18; const m = ball(leaves, 0.1 * k, toon(['#3f9a55', '#5bb35e', '#2f7d4f', '#86c458'][i % 4]), Math.cos(a) * d * k, h * k, Math.sin(a) * d * k, [0.62, 1.35, 0.3]); m.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7); outline(m, 0.011); }
  g.userData.leaves = leaves; return g;
}
function flower(p, x, y, z, color) { const g = group(p, x, y, z); cyl(g, 0.014, 0.014, 0.5, '#3f8a45', 0, 0.25, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; const m = ball(g, 0.06, toon(color, { lift: 0.3 }), Math.cos(a) * 0.085, 0.5 + Math.sin(a) * 0.085, 0, [1, 1, 0.35]); outline(m, 0.01); } outline(ball(g, 0.065, toon('#7a3d20'), 0, 0.5, 0.02, [1, 1, 0.55]), 0.01); return g; }

function clockFace(r) {
  const c = canvas(256, 256), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let last;
  const set = (h, m) => { const k = h * 60 + Math.round(m * 4) / 4; if (k === last) return; last = k; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fillStyle = '#fff3d6'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); }
    const hand = (a, L, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
    hand((h % 12 + m / 60) * Math.PI / 6, 58, 13, INK); hand(m * Math.PI / 30, 90, 8, '#c4323a'); g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fillStyle = INK; g.fill(); t.needsUpdate = true; };
  set(12, 0);
  return { mesh: new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 })), set };
}


// ---------- floating head numbers, torches, rain
const numCache = {};
function numTex(value, color) {
  const k = value + color;
  return (numCache[k] ||= tex(640, 256, (g) => {
    g.font = '196px OS, HI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = INK; g.lineWidth = 34; g.strokeText(value, 320, 134); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeText(value, 320, 134); g.fillStyle = color; g.fillText(value, 320, 134);
  }));
}
function extras(S) {
  const nums = {}, beams = {};
  /** floating number at world position; k = size, pop 0..1 */
  S.num = (id, value, p, k = 1, pop = 1, color = '#ffc928', parent = S.scene) => {
    let n = nums[id];
    if (!n) {
      const m = new THREE.SpriteMaterial({ map: numTex('1', color), transparent: true, alphaTest: 0.45 }); m.color.setScalar(1.28);
      n = nums[id] = { s: new THREE.Sprite(m), h: null };
      parent.add(n.s); n.h = halo(parent, 0, 0, 0, 1, '#ffb020', 0.3); S.prop(n.s); S.prop(n.h);
    }
    if (pop <= 0) return;
    n.s.material.map = numTex(String(value), color); const q = back(sat(pop)) * k;
    n.s.visible = n.h.visible = true; n.s.position.copy(p); n.s.scale.set(1.15 * q, 0.46 * q, 1);
    n.h.position.copy(p); n.h.scale.setScalar(1.05 * q); n.h.material.color.set(color); n.h.material.opacity = 0.24 + 0.5 * (1 - sat(pop)) + 0.0;
    return n.s;
  };
  S.over = (id, person, value, t, o = {}) => {
    person.updateMatrixWorld(true);
    const p = person.localToWorld(V(0, (o.h ?? 2.17) + Math.sin(t * 2.7 + id.length) * 0.018, 0));
    if (o.dx) p.x += o.dx;
    return S.num(id, value, p, o.k ?? 0.8, o.pop ?? 1, o.color);
  };
  const beamMat = (a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { a: { value: a }, c: { value: new THREE.Color('#ffe9a8') } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;uniform vec3 c;varying vec2 v;void main(){gl_FragColor=vec4(c*a*pow(clamp(v.y,0.,1.),2.2),1.);}' });
  /** flashlight held at a person's hand, pointing at a world point */
  S.torch = (id, person, side, aim, on = 1, o = {}) => {
    let b = beams[id];
    if (!b) {
      const g = S.prop(group(S.scene));
      const body = cyl(g, 0.052, 0.04, 0.24, toon('#3b3f52'), 0, 0, 0, 20); outline(body, 0.012);
      const head = cyl(g, 0.078, 0.055, 0.075, toon('#e8b04a', { lift: 0.3 }), 0, 0.15, 0, 24); outline(head, 0.012);
      const lens = cyl(g, 0.064, 0.064, 0.012, glow('#fff3c4', 1.9), 0, 0.19, 0, 24);
      const geo = new THREE.ConeGeometry(o.r ?? 0.42, o.len ?? 1.9, 40, 1, true); geo.translate(0, -(o.len ?? 1.9) / 2, 0); geo.rotateX(Math.PI);
      const cone = mesh(geo, beamMat(0.2), g, 0, 0.19, 0, false); cone.receiveShadow = false;
      const hl = halo(g, 0, 0.21, 0, 0.42, '#ffe9a8', 0.55);
      const l = new THREE.PointLight('#ffe2a0', 0, 3.2, 1.6); S.scene.add(l);
      b = beams[id] = { g, cone, hl, lens, l };
      S.lamps.push(l);
    }
    person.updateMatrixWorld(true);
    const p = person.localToWorld(person.hand(side).clone());
    const d = aim.clone().sub(p).normalize();
    b.g.visible = true; b.g.position.copy(p).addScaledVector(d, 0.08); b.g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    b.cone.material.uniforms.a.value = 0.2 * on; b.cone.visible = on > 0; b.hl.visible = on > 0; b.lens.visible = on > 0;
    b.l.position.copy(p).addScaledVector(d, 0.9); b.l.intensity = (o.light ?? 1.1) * on;
    return p;
  };
}

// ---------- 1. apartment block at midnight
export { stage, extras, woodTex, checkTex, paperTex, sconce, pot, flower, clockFace, numTex };
