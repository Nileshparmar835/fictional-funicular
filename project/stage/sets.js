import { THREE, INK, tex, canvas, text, rr, speckle, rng, std, glow, flat, toon, outline, outlineMat, mesh, box, rbox, cyl, ball, plane, tube, group, blob, halo, V, sat, mix, ease, back } from './lib.js';
import { Person } from './rig.js';

function stage(bg) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const hemi = new THREE.HemisphereLight('#ffffff', '#553333', 1.2); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffe2b8', 1.6); key.position.set(-2.6, 5.2, 4.2); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); const c = key.shadow.camera; c.left = c.bottom = -4.5; c.right = c.top = 4.5; c.near = 0.5; c.far = 16; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key); scene.add(key.target);
  const S = { scene, hemi, key, actors: {}, dyn: [], points: [], lamps: [] };
  S.who = (id, kind = id, parent = scene) => { if (!S.actors[id]) S.actors[id] = new Person(kind, parent); return S.actors[id]; };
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
    g.font = '196px OS'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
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
export function block() {
  const S = stage('#12163a'); extras(S); const s = S.scene;
  const sky = tex(512, 1024, (g) => { const k = g.createLinearGradient(0, 0, 0, 1024); k.addColorStop(0, '#0b0f2c'); k.addColorStop(0.6, '#2a2f6e'); k.addColorStop(1, '#4b3f7e'); g.fillStyle = k; g.fillRect(0, 0, 512, 1024); const r = rng(14); g.fillStyle = '#fff6d0'; for (let i = 0; i < 230; i++) g.fillRect(r() * 512, r() * 700, 2, 2); for (let i = 0; i < 16; i++) { const x = i * 36 - 20, h = 90 + r() * 200; g.fillStyle = '#161a45'; g.fillRect(x, 1024 - h, 34, h); g.fillStyle = '#ffcd6e'; for (let y = 1024 - h + 12; y < 1010; y += 22) for (const q of [7, 20]) if (r() > 0.6) g.fillRect(x + q, y, 6, 9); } });
  plane(s, 22, 30, flat(sky), 0, 6, -5);
  const brick = std('#ffffff', { map: checkTex('#7a4258', '#6c394e', 10, [2, 5]) });
  const cols = [-1.72, 0, 1.72], H = 1.72;
  const walls = ['#d98c6a', '#6aa8a0', '#8d7cc0', '#d4a653', '#6f93c9', '#c9718a'];
  const spots = [['s1', 48], null, ['s4', 912], ['s2', 7], ['vale', 6], null, null, ['s3', 212], ['s5', 33], ['s6', 1304], null, ['anchor', 85]];
  const rooms = [];
  for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) {
    const i = f * 3 + c, x = cols[c], y = f * H;
    const wm = std('#ffffff', { map: paperTex(walls[(i * 5 + f) % 6], '#fff2d8', [1.4, 1.4]), emissive: '#1a1018' });
    plane(s, 1.58, 1.5, wm, x, y + 0.85, -0.9);
    box(s, 1.72, 0.12, 1.2, '#4a2a3c', x, y + 0.03, -0.35);
    for (const sg of [-1, 1]) box(s, 0.09, H, 1.2, brick, x + sg * 0.84, y + 0.86, -0.35);
    box(s, 0.34, 0.5, 0.03, '#f4e2b8', x + (i % 2 ? 0.42 : -0.42), y + 1.12, -0.87); plane(s, 0.27, 0.43, glow(['#31468c', '#1f5c6e', '#4a3770'][i % 3], 1), x + (i % 2 ? 0.42 : -0.42), y + 1.12, -0.85);
    const bx = x + (i % 2 ? -0.28 : 0.28); rbox(s, 0.82, 0.22, 0.5, 0.06, toon(['#e35f57', '#4f8fe0', '#3f9a6b', '#f0b429'][i % 4]), bx, y + 0.22, -0.6, true); rbox(s, 0.28, 0.14, 0.34, 0.06, toon('#fff4e0'), bx + (i % 2 ? -0.24 : 0.24), y + 0.39, -0.6, true);
    cyl(s, 0.05, 0.1, 0.12, glow('#ffd98a', 1.15), x - (i % 2 ? -0.65 : 0.65), y + 0.58, -0.7); halo(s, x - (i % 2 ? -0.65 : 0.65), y + 0.6, -0.6, 0.55, '#ffb45e', 0.32);
    rooms.push({ x, y, spot: spots[i], i });
  }
  box(s, 5.4, 0.2, 1.35, '#e9c996', 0, 4 * H + 0.05, -0.35); box(s, 5.4, 0.5, 1.3, brick, 0, -0.28, -0.35);
  const tower = group(s, 0, 4 * H + 0.15, -0.5); box(tower, 1.7, 1.9, 0.5, brick, 0, 0.95, 0, { line: 0.02 }); const roof = mesh(new THREE.ConeGeometry(1.3, 0.8, 4), toon('#3c2a55'), tower, 0, 2.3, 0); roof.rotation.y = Math.PI / 4; outline(roof, 0.02);
  const clk = clockFace(0.66); clk.mesh.position.set(0, 0.95, 0.27); tower.add(clk.mesh); mesh(new THREE.TorusGeometry(0.68, 0.075, 12, 64), toon('#e8b04a'), tower, 0, 0.95, 0.27); halo(tower, 0, 0.95, 0.4, 2.6, '#ffdf9a', 0.3);
  S.light('#ffc98a', 5, -2.2, 5.6, 1.4, s, 7); S.light('#ffc98a', 5, 2.2, 2.2, 1.4, s, 7); S.light('#9fb4ff', 5, 0, 7.8, 1.8, s, 6);
  S.key.castShadow = false;
  S.clock = clk.set;
  /** people wake and numbers pop; k(i) gives pop 0..1 */
  S.people = (t, k) => { S.mood(['#c6ccff', '#5a3a5c', 1.35, '#cfd6ff', 0.8]); for (const r of rooms) if (r.spot) { const [who, n] = r.spot; const p = S.who('room' + r.i, who, s); const q = k(r.i); p.set(t + r.i, { x: r.x + (r.i % 2 ? 0.3 : -0.3), y: r.y + 0.09, z: -0.2, s: 0.52, ry: r.i % 2 ? -0.15 : 0.15, mood: q > 0 ? 'surprise' : 'calm', ly: q > 0 ? -1 : 0, blink: q <= 0, pose: q > 0.5 && r.i % 3 === 0 ? 'head' : 'rest' }); S.over('rn' + r.i, p, n, t, { h: 2.3, k: 0.72, pop: q }); } };
  return S;
}

// ---------- 2. the street, calm night or storm
export function street() {
  const S = stage('#171c40'); extras(S); const s = S.scene; s.fog = new THREE.Fog('#171c40', 7, 19);
  const road = tex(512, 512, (g) => { g.fillStyle = '#2c3052'; g.fillRect(0, 0, 512, 512); const r = rng(40); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,180,255,${r() * 0.12})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 6 + r() * 12, 0, 0, 7); g.fill(); } speckle(g, 512, 512, 4000, 3, 0.08); }, [4, 4]);
  plane(s, 20, 20, std('#ffffff', { map: road, rough: 0.28, metal: 0.15 }), 0, 0, 0, { rx: -Math.PI / 2 });
  box(s, 14, 0.12, 1.2, '#6c6a88', 0, 0.02, -2.5);
  const r = rng(77); const hc = ['#8a4a62', '#4d6a8c', '#a06a48', '#5c4a80', '#3f7468'];
  for (let i = 0; i < 7; i++) {
    const x = -6 + i * 2.0, h = 2.7 + r() * 1.5; const m = toon(hc[i % 5]);
    box(s, 1.85, h, 0.6, m, x, h / 2, -3.7, { line: 0.018 });
    const roof = mesh(new THREE.ConeGeometry(1.35, 0.75, 4), toon('#2e2348'), s, x, h + 0.37, -3.7); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.4; outline(roof, 0.02);
    for (let yy = 0.95; yy < h - 0.3; yy += 0.95) for (const q of [-0.45, 0.45]) { const lit = r() > 0.4; box(s, 0.5, 0.6, 0.04, '#f0dcae', x + q, yy + 0.2, -3.38); plane(s, 0.4, 0.5, glow(lit ? '#ffc66e' : '#232a55', lit ? 1.05 : 1), x + q, yy + 0.2, -3.355); box(s, 0.03, 0.5, 0.01, '#6a4a3a', x + q, yy + 0.2, -3.35); }
  }
  for (const [x, z] of [[-2.2, -2.0], [2.5, -2.1]]) { cyl(s, 0.045, 0.06, 2.9, '#1e2038', x, 1.45, z); ball(s, 0.15, glow('#ffe3a0', 1.7), x, 2.98, z); halo(s, x, 2.98, z + 0.1, 1.7, '#ffc66e', 0.42); S.light('#ffc87a', 6, x, 2.8, z + 0.4, s, 5.5); }
  const trees = [[-3.6, -2.4], [0.9, -2.7], [4.3, -2.4]].map(([x, z], j) => { const g = group(s, x, 0, z); cyl(g, 0.08, 0.13, 1.4, '#4a3040', 0, 0.7, 0); const top = group(g, 0, 1.4, 0); for (let i = 0; i < 8; i++) { const m = ball(top, 0.3 + (i % 3) * 0.08, toon(i % 2 ? '#2f6a62' : '#275650'), Math.cos(i * 2.4) * 0.34, 0.2 + (i % 4) * 0.17, Math.sin(i * 2.4) * 0.2); outline(m, 0.015); } return top; });
  const N = 650, base = new Float32Array(N * 3), pos = new Float32Array(N * 6); const rr_ = rng(91);
  for (let i = 0; i < N; i++) { base[i * 3] = rr_() * 11 - 5.5; base[i * 3 + 1] = rr_() * 6; base[i * 3 + 2] = rr_() * 7 - 3.2; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = S.prop(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#b9d2ff', transparent: true, opacity: 0.45, depthWrite: false }))); rain.frustumCulled = false; s.add(rain);
  S.rain = (t, wind = 0.12) => { rain.visible = true; for (let i = 0; i < N; i++) { const y = ((base[i * 3 + 1] - t * 8.5) % 6 + 6) % 6, x = base[i * 3] + (6 - y) * wind - 0.4, z = base[i * 3 + 2]; pos.set([x, y, z, x - wind * 0.22, y + 0.22, z], i * 6); } geo.attributes.position.needsUpdate = true; trees.forEach((tr, j) => { tr.rotation.z = -0.1 - 0.07 * Math.sin(t * 5 + j * 2); }); };
  S.still = () => { trees.forEach((tr) => { tr.rotation.z = 0; }); };
  const umb = S.prop(group(s)); const can = mesh(new THREE.ConeGeometry(0.55, 0.26, 10, 1, true), toon('#d9435c', { side: THREE.DoubleSide }), umb, 0, 0, 0); outline(can, 0.012); cyl(umb, 0.014, 0.014, 0.75, '#222233', 0, -0.35, 0);
  S.umbrella = (x, y, z, rz) => { umb.visible = true; umb.position.set(x, y, z); umb.rotation.set(0.25, 0, rz); };
  S.calm = () => { S.mood(['#aab6f0', '#3a2a50', 1.25, '#cdd6ff', 1.1]); S.flash(0); };
  const bolt = S.hemi;
  S.flash = (k) => { };
  S.storm = (t, k = 0) => { S.mood(['#8794d8', '#2a2346', 1.05 + 2.4 * k, '#c4d2ff', 0.9 + 1.6 * k]); S.rain(t); };
  return S;
}

// ---------- 3. upstairs: Pip's corner and Leo's door
export function upstairs() {
  const S = stage('#1a1535'); extras(S); const s = S.scene;
  plane(s, 9, 8, std('#ffffff', { map: woodTex('#a86d4c', '#633b2a', '#d99a6c', 14, 33, [2, 2]), rough: 0.55 }), 0, 0, 1.5, { rx: -Math.PI / 2 });
  const wallM = std('#ffffff', { map: paperTex('#5a77a8', '#b9d4f0', [3.4, 2.2]) });
  box(s, 8, 4.4, 0.2, wallM, 0, 2.2, -1.9); for (const sg of [-1, 1]) box(s, 0.2, 4.4, 6, wallM, sg * 3.4, 2.2, 1);
  box(s, 8, 0.14, 0.08, '#f4e6c6', 0, 0.07, -1.78);
  // Leo's door, with the sign that has been there the whole time
  const DX = 0.98;
  box(s, 1.24, 2.46, 0.08, '#f4e6c6', DX, 1.23, -1.79, { line: 0.014 });
  const door = group(s, DX - 0.52, 0, -1.72);
  const dt = tex(256, 576, (g) => { g.fillStyle = '#c4603f'; g.fillRect(0, 0, 256, 576); g.strokeStyle = '#7c3324'; g.lineWidth = 8; g.strokeRect(30, 34, 196, 216); g.strokeRect(30, 306, 196, 236); speckle(g, 256, 576, 900, 12, 0.07); });
  const leaf = box(door, 1.04, 2.34, 0.07, std('#ffffff', { map: dt }), 0.52, 1.17, 0); leaf.add(new THREE.LineSegments(new THREE.EdgesGeometry(leaf.geometry), new THREE.LineBasicMaterial({ color: INK })));
  ball(door, 0.052, std('#e8b04a', { metal: 0.5, rough: 0.35 }), 0.9, 1.08, 0.07);
  const signTex = tex(512, 400, (g) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, 512, 400); g.strokeStyle = '#d6303c'; g.lineWidth = 18; g.strokeRect(14, 14, 484, 372); text(g, 'PIP!!', 256, 84, 78, '#d6303c'); text(g, "DON'T EVER", 256, 178, 62, INK); text(g, 'COME LOOKING', 256, 256, 54, INK); text(g, 'FOR ME.', 256, 332, 62, INK); });
  const sign = group(door, 0.52, 1.6, 0.045); const signM = plane(sign, 0.66, 0.516, flat(signTex), 0, 0, 0); signM.material.color.setScalar(0.92);
  const tape = [[-0.31, 0.245], [0.31, 0.245]].map(([x, y]) => box(sign, 0.1, 0.045, 0.008, '#e9d9a0', x, y, 0.006));
  S.sign = sign; S.signHome = () => { door.add(sign); sign.position.set(0.52, 1.6, 0.045); sign.rotation.set(0, 0, -0.04); sign.visible = true; };
  S.signFree = (p, rz = 0, k = 1) => { s.add(sign); sign.position.copy(p); sign.rotation.set(0, 0, rz); sign.scale.setScalar(k); sign.visible = true; };
  S.door = (open) => { door.rotation.y = -1.45 * open; };
  const halves = [0, 1].map((i) => { const t2 = signTex.clone(); t2.needsUpdate = true; t2.repeat.set(0.5, 1); t2.offset.set(i * 0.5, 0); const m = S.prop(plane(s, 0.33, 0.516, flat(t2, { side: THREE.DoubleSide }), 0, 0, 0)); m.material.color.setScalar(0.92); return m; });
  S.torn = (a, b, za, zb) => { S.sign.visible = false; halves[0].visible = halves[1].visible = true; halves[0].position.copy(a); halves[1].position.copy(b); halves[0].rotation.z = za; halves[1].rotation.z = zb; };
  plane(s, 1.02, 2.3, glow('#241a3c', 1), DX, 1.16, -1.775);
  // window with moon
  const wt = tex(384, 448, (g) => { const k = g.createLinearGradient(0, 0, 0, 448); k.addColorStop(0, '#131a4a'); k.addColorStop(1, '#46549c'); g.fillStyle = k; g.fillRect(0, 0, 384, 448); const r = rng(61); g.fillStyle = '#fff7d0'; for (let i = 0; i < 46; i++) g.fillRect(r() * 384, r() * 300, 3, 3); g.beginPath(); g.arc(280, 100, 46, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { const x = i * 58 - 8, h = 60 + r() * 100; g.fillStyle = '#10132f'; g.fillRect(x, 448 - h, 54, h); g.fillStyle = '#ffc766'; if (r() > 0.4) g.fillRect(x + 16, 448 - h + 16, 12, 15); } });
  const WX = -0.55; plane(s, 0.92, 1.1, flat(wt), WX, 2.2, -1.785);
  for (const [w, h, x, y] of [[1.06, 0.08, WX, 2.78], [1.06, 0.1, WX, 1.62], [0.08, 1.2, WX - 0.5, 2.2], [0.08, 1.2, WX + 0.5, 2.2], [0.04, 1.14, WX, 2.2]]) box(s, w, h, 0.08, '#fff2d4', x, y, -1.76, { line: 0.012 });
  halo(s, WX + 0.2, 2.48, -1.6, 1.2, '#a8c0ff', 0.25);
  // Pip's bed, lamp, drawings
  rbox(s, 1.35, 0.34, 1.0, 0.08, toon('#8a5638'), -1.85, 0.2, -1.25, true); rbox(s, 1.3, 0.2, 0.96, 0.09, toon('#f0b429'), -1.84, 0.45, -1.23, true); rbox(s, 0.4, 0.17, 0.7, 0.08, toon('#fff4e0'), -2.3, 0.62, -1.3, true);
  box(s, 0.1, 0.95, 1.02, toon('#8a5638'), -2.58, 0.55, -1.25, { line: 0.014 });
  const lamp = group(s, -1.12, 0, -1.55); rbox(lamp, 0.34, 0.62, 0.3, 0.03, toon('#d98c5c'), 0, 0.31, 0, true); cyl(lamp, 0.02, 0.02, 0.2, '#6a4a3a', 0, 0.72, 0); const sh = cyl(lamp, 0.1, 0.18, 0.2, glow('#ffd98a', 1.2), 0, 0.9, 0); sh.castShadow = false; halo(lamp, 0, 0.9, 0.2, 1.0, '#ffb45e', 0.36);
  const lampL = S.light('#ffbd78', 3.4, -1.1, 1.15, -1.1, s, 4.5);
  const crayon = (seed, col) => tex(256, 192, (g) => { const r = rng(seed); g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, 256, 192); g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; for (const x of [80, 170]) { const k = x === 80 ? 1 : 0.7; g.beginPath(); g.arc(x, 150 - 78 * k, 24 * k, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 150 - 54 * k); g.lineTo(x, 150); g.lineTo(x - 18, 176); g.moveTo(x, 150); g.lineTo(x + 18, 176); g.moveTo(x - 26, 124); g.lineTo(x + 26, 124); g.stroke(); } g.beginPath(); g.moveTo(106, 124); g.lineTo(150, 124); g.stroke(); });
  for (const [x, y, rz, c, q] of [[-2.15, 1.75, 0.07, '#d6303c', 3], [-1.6, 2.05, -0.09, '#2f6fd0', 8], [-2.35, 2.35, -0.04, '#2f9a55', 5]]) plane(s, 0.46, 0.345, flat(crayon(q, c)), x, y, -1.785, { rz });
  const rug = mesh(new THREE.CircleGeometry(1.15, 56), std('#b8486a'), s, -0.15, 0.008, 0.1); rug.rotation.x = -Math.PI / 2; rug.scale.y = 0.65; const rug2 = mesh(new THREE.RingGeometry(0.82, 0.9, 56), std('#f0d3a0'), s, -0.15, 0.012, 0.1); rug2.rotation.x = -Math.PI / 2; rug2.scale.y = 0.65;
  // the big wardrobe
  const wm = std('#ffffff', { map: woodTex('#7c4f78', '#452744', '#b982ac', 8, 19, [1, 1]) });
  box(s, 1.05, 2.5, 0.65, wm, 2.15, 1.25, -1.45, { line: 0.016 }); for (const sg of [-1, 1]) { box(s, 0.44, 2.22, 0.03, wm, 2.15 + sg * 0.235, 1.25, -1.11, { line: 0.01 }); ball(s, 0.035, std('#e8b04a', { metal: 0.5 }), 2.15 + sg * 0.06, 1.25, -1.07); for (let i = 0; i < 6; i++) box(s, 0.3, 0.028, 0.012, '#2e1830', 2.15 + sg * 0.25, 1.75 + i * 0.075, -1.09); }
  const clk = clockFace(0.26); clk.mesh.position.set(-0.55, 3.18, -1.76); s.add(clk.mesh); mesh(new THREE.TorusGeometry(0.27, 0.035, 12, 48), toon('#e8b04a'), s, -0.55, 3.18, -1.76);
  S.clock = clk.set;
  S.light('#9fb8ff', 2.4, -0.5, 2.5, -0.6, s, 4.5); S.light('#ffd2a8', 2.0, 1.6, 2.4, 1.2, s, 5);
  S.night = () => { S.mood(['#c2c8ff', '#5c3a4c', 1.3, '#ffe0bc', 1.25]); lampL.intensity = 3.4; };
  S.memory = () => { S.mood(['#ffe9c0', '#a8704a', 1.8, '#ffd28a', 1.8]); lampL.intensity = 1.5; };
  const base_ = S.reset; S.reset = () => { base_(); S.signHome(); S.sign.scale.setScalar(1); S.door(0); };
  return S;
}

// ---------- 4. bathroom with a real mirrored room behind the glass
export function bath() {
  const S = stage('#10202a'); extras(S); const s = S.scene;
  const tiles = std('#ffffff', { map: checkTex('#a9ded8', '#c9eee6', 8, [1.6, 1.8], 'rgba(40,90,90,.55)'), rough: 0.35 });
  const floorM = std('#ffffff', { map: checkTex('#f0e2c0', '#4a6a84', 6, [1.5, 1.8]), rough: 0.4 });
  function room(p) { const D = 4.2, cz = -0.9 + D / 2; plane(p, 3.4, D, floorM, 0, 0, cz, { rx: -Math.PI / 2 }); for (const sg of [-1, 1]) plane(p, D, 3.5, tiles, sg * 1.7, 1.75, cz, { ry: -sg * Math.PI / 2 }); plane(p, 3.4, D, std('#6f94a8'), 0, 3.5, cz, { rx: Math.PI / 2 }); }
  room(s);
  const mir = group(s, 0, 0, -1.8); mir.scale.z = -1; room(mir);
  const wallB = plane(mir, 3.4, 3.5, tiles, 0, 1.75, 2.6, { ry: Math.PI });
  box(mir, 0.95, 2.2, 0.06, toon('#c4603f'), -0.8, 1.1, 2.55, { line: 0.016 }); box(mir, 0.6, 0.06, 0.1, toon('#e8b04a'), 0.85, 1.7, 2.52); rbox(mir, 0.46, 0.8, 0.07, 0.03, toon('#f08a7a'), 0.85, 1.28, 2.48, true);
  const mx0 = -1.06, mx1 = 0.86, my0 = 0.98, my1 = 2.92;
  const bit = (x0, x1, y0, y1) => box(s, x1 - x0, y1 - y0, 0.07, tiles, (x0 + x1) / 2, (y0 + y1) / 2, -0.935);
  bit(-1.7, mx0, 0, 3.5); bit(mx1, 1.7, 0, 3.5); bit(mx0, mx1, my1, 3.5); bit(mx0, mx1, 0, my0);
  const brass = toon('#e8b04a', { lift: 0.2 });
  for (const [w, h, x, y] of [[0.09, my1 - my0 + 0.09, mx0, (my0 + my1) / 2], [0.09, my1 - my0 + 0.09, mx1, (my0 + my1) / 2], [mx1 - mx0 + 0.09, 0.09, (mx0 + mx1) / 2, my1], [mx1 - mx0 + 0.09, 0.09, (mx0 + mx1) / 2, my0]]) box(s, w, h, 0.09, brass, x, y, -0.89, { line: 0.012 });
  const gt = tex(512, 512, (g) => { g.fillStyle = 'rgba(150,215,240,.5)'; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, w] of [[30, 44], [92, 14], [330, 20]]) { g.beginPath(); g.moveTo(x + 140, 0); g.lineTo(x + 140 + w, 0); g.lineTo(x - 70 + w, 512); g.lineTo(x - 70, 512); g.fill(); } });
  plane(s, mx1 - mx0, my1 - my0, new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0.15, depthWrite: false }), (mx0 + mx1) / 2, (my0 + my1) / 2, -0.9);
  const white = std('#f4f8f6', { rough: 0.3 });
  rbox(s, 1.15, 0.17, 0.42, 0.07, white, -0.1, 0.76, -0.68, true); cyl(s, 0.12, 0.17, 0.7, white, -0.1, 0.35, -0.72); tube(s, [[-0.1, 0.85, -0.84], [-0.1, 1.0, -0.82], [-0.1, 0.98, -0.66]], 0.025, brass, 16);
  cyl(s, 0.055, 0.045, 0.15, toon('#f0b429'), 0.3, 0.92, -0.66); tube(s, [[0.29, 0.95, -0.66], [0.34, 1.12, -0.66]], 0.013, '#e35f57', 4);
  for (const x of [-1.38, 1.2]) sconce(S, s, x, 2.3, -0.86, '#fff0d0', 2.2);
  S.light('#d8f0ff', 3.2, 0, 3.0, 0.4, s, 6); S.light('#ffe6c4', 2.2, 0, 2.8, -2.2, s, 4.5);
  S.on = () => S.mood(['#dff2ff', '#506070', 1.35, '#ffe8c8', 1.0]);
  S.reflect = (id, kind, t, o) => { const p = S.who(id, kind); return p.set(t, { ...o, z: -1.8 - (o.z ?? 0), ry: Math.PI - (o.ry ?? 0), right: o.left, left: o.right, turn: -(o.turn || 0), tilt: -(o.tilt || 0), lx: -(o.lx || 0) }); };
  return S;
}

// ---------- 5. living room with kitchen counter
export function home() {
  const S = stage('#2a1c30'); extras(S); const s = S.scene;
  plane(s, 9, 8, std('#ffffff', { map: woodTex('#b9814f', '#74472a', '#e8b57e', 14, 25, [2, 2]), rough: 0.55 }), 0, 0, 1.5, { rx: -Math.PI / 2 });
  const wallM = std('#ffffff', { map: paperTex('#e8a87c', '#fff0d0', [3.4, 2.2]) });
  box(s, 8, 4.4, 0.2, wallM, 0, 2.2, -1.9); for (const sg of [-1, 1]) box(s, 0.2, 4.4, 6, wallM, sg * 3.4, 2.2, 1);
  // sofa on the left
  const sofa = toon('#2f8f88'); rbox(s, 1.9, 0.42, 0.8, 0.12, sofa, -0.85, 0.32, -1.3, true); rbox(s, 1.9, 0.8, 0.26, 0.12, sofa, -0.85, 0.82, -1.65, true); for (const sg of [-1, 1]) rbox(s, 0.28, 0.66, 0.82, 0.12, sofa, -0.85 + sg * 1.0, 0.45, -1.3, true);
  rbox(s, 0.46, 0.34, 0.14, 0.12, toon('#f0b429'), -1.45, 0.72, -1.42, true); rbox(s, 0.46, 0.34, 0.14, 0.12, toon('#e35f57'), -0.25, 0.72, -1.42, true);
  // framed pictures and the day clock
  for (const [x, y, w, h, c] of [[-1.55, 2.2, 0.5, 0.62, '#4f8fe0'], [-0.9, 2.35, 0.42, 0.42, '#e35f57']]) { box(s, w, h, 0.05, toon('#fff0d0'), x, y, -1.77, { line: 0.012 }); box(s, w - 0.12, h - 0.12, 0.02, toon(c), x, y, -1.74); }
  const clk = clockFace(0.36); clk.mesh.position.set(1.12, 2.68, -1.75); s.add(clk.mesh); mesh(new THREE.TorusGeometry(0.375, 0.05, 12, 56), toon('#7a3d50'), s, 1.12, 2.68, -1.75);
  S.clock = clk.set;
  // counter on the right with toaster, wall socket and a locked tin
  const cab = std('#c65f52'), top = std('#f4dcae', { rough: 0.4 });
  box(s, 1.75, 0.9, 0.62, cab, 2.05, 0.45, -1.48, { line: 0.012 }); box(s, 1.85, 0.08, 0.72, top, 2.04, 0.94, -1.46, { line: 0.012 }); for (const x of [1.62, 2.46]) { box(s, 0.62, 0.64, 0.02, '#a84a42', x, 0.45, -1.16); box(s, 0.16, 0.035, 0.04, '#e8b04a', x, 0.7, -1.14); }
  box(s, 0.2, 0.26, 0.03, '#fff8e8', 2.12, 1.4, -1.78, { line: 0.01 }); for (const x of [-0.035, 0.035]) box(s, 0.02, 0.06, 0.01, INK, 2.12 + x, 1.41, -1.76);
  const toaster = group(s, 1.52, 0.98, -1.32); rbox(toaster, 0.46, 0.32, 0.26, 0.1, toon('#dfe8f0'), 0, 0.17, 0, true); for (const x of [-0.1, 0.1]) box(toaster, 0.12, 0.02, 0.17, INK, x, 0.335, 0); box(toaster, 0.05, 0.09, 0.05, toon('#e35f57'), 0.255, 0.18, 0);
  const cord = S.prop(group(s)); let cordMesh;
  S.cord = (end) => { cord.visible = true; if (cordMesh) { cord.remove(cordMesh); cordMesh.geometry.dispose(); } cordMesh = tube(cord, [[1.72, 1.06, -1.42], [1.98, 0.99, -1.38], [end.x - 0.06, end.y - 0.18, end.z - 0.05], [end.x, end.y, end.z]], 0.016, '#22202c', 40); };
  const plug = S.prop(group(s)); rbox(plug, 0.1, 0.08, 0.08, 0.02, toon('#22202c'), 0, 0, 0, true); for (const x of [-0.025, 0.025]) box(plug, 0.014, 0.014, 0.07, '#d8d8e0', x, 0, -0.065);
  S.plug = (p) => { plug.visible = true; plug.position.copy(p); };
  const spark = S.prop(halo(s, 2.12, 1.4, -1.68, 0.6, '#bfe8ff', 0.95)); S.spark = (k) => { spark.visible = k > 0; spark.scale.setScalar(0.6 * k); };
  const tin = group(s, 2.5, 0.98, -1.36); cyl(tin, 0.17, 0.17, 0.34, toon('#4f8fe0'), 0, 0.17, 0, 32); const lid = group(tin, 0, 0.35, 0); outline(cyl(lid, 0.19, 0.19, 0.06, toon('#e8b04a'), 0, 0.02, 0, 32), 0.012); S.lid = (k) => { lid.position.y = 0.35 + k * 0.4; lid.rotation.z = -k * 0.5; };
  const lock = S.prop(group(tin, 0, 0.2, 0.185)); rbox(lock, 0.13, 0.11, 0.05, 0.02, toon('#ffd34d'), 0, 0, 0, true); mesh(new THREE.TorusGeometry(0.045, 0.014, 10, 24, Math.PI), toon('#b8c0cc'), lock, 0, 0.056, 0); S.lock = (k) => { lock.visible = k > 0; lock.scale.setScalar(k); };
  const sc = S.prop(group(s)); const steel = toon('#e8eef6', { lift: 0.3 });
  for (const sg of [-1, 1]) { const arm = group(sc); const bl = mesh(new THREE.ConeGeometry(0.035, 0.32, 8), steel, arm, 0, 0.15, 0); bl.scale.z = 0.35; outline(bl, 0.01); const ring = mesh(new THREE.TorusGeometry(0.058, 0.019, 10, 28), toon('#e35f57', { lift: 0.3 }), arm, sg * 0.04, -0.075, 0); arm.rotation.z = sg * 0.28; }
  S.scissors = (p, rz, k = 1) => { sc.visible = true; sc.position.copy(p); sc.rotation.set(0, 0, rz); sc.scale.setScalar(k); };
  // pillows strapped around Pip
  const pillows = [['#fff4e0', 0, 0.78, 0.3, 0.5, 0.4], ['#f0b429', -0.33, 0.86, 0.08, 0.3, 0.46], ['#e35f57', 0.33, 0.86, 0.08, 0.3, 0.46], ['#a8d8a0', -0.27, 0.46, 0.14, 0.34, 0.3], ['#c6a8e8', 0.27, 0.46, 0.14, 0.34, 0.3], ['#fff4e0', 0, 1.97, -0.02, 0.62, 0.22], ['#ffd0c0', -0.44, 1.52, -0.05, 0.22, 0.5], ['#bfe3f4', 0.44, 1.52, -0.05, 0.22, 0.5]].map(([c, x, y, z, w, h], i) => { const g = group(null); const m = mesh(new THREE.SphereGeometry(0.5, 32, 20), toon(c, { lift: 0.12 }), g, 0, 0, 0); m.scale.set(w, h, 0.24); outline(m, 0.03); g.position.set(x, y, z); g.userData.home = g.position.clone(); g.rotation.z = (i % 3 - 1) * 0.12; return g; });
  const belts = [0.84, 0.47].map((y) => { const b = mesh(new THREE.TorusGeometry(0.43, 0.024, 8, 56), toon('#7a3d20'), null, 0, y, 0.04); b.rotation.x = Math.PI / 2; b.scale.y = 0.62; return b; });
  S.pillows = (pip, k) => { for (const b of belts) { pip.upper.add(b); b.visible = k > 0.99; } pillows.forEach((g, i) => { pip.upper.add(g); const q = sat(k * 9 - i); g.visible = q > 0; const h = g.userData.home; g.position.copy(h).add(V(h.x * 3 * (1 - q), (1 - q) * 1.2, 0.5 * (1 - q))); g.scale.setScalar(back(q)); }); };
  const base_ = S.reset; S.reset = () => { base_(); for (const g of [...pillows, ...belts]) g.visible = false; S.lid(0); S.lock(0); };
  S.light('#ffd9a0', 4, -0.6, 2.9, 0.4, s, 6); S.light('#ffe6c4', 1.2, 2.1, 2.5, -0.1, s, 4); S.light('#a8c0ff', 1.6, -2.4, 2.2, 0.6, s, 4);
  const qt = tex(256, 256, (g) => { g.setLineDash([22, 20]); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); });
  const ghost = S.prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: qt, transparent: true, depthWrite: false }))); s.add(ghost); S.unseen = (p, k) => { ghost.visible = k > 0; ghost.position.copy(p); ghost.scale.set(0.62, 0.42, 1); ghost.material.opacity = 0.8 * k; ghost.material.rotation = 0; };
  S.late = () => S.mood(['#d8d0ff', '#6a4048', 1.3, '#ffdcb0', 1.2]);
  S.day = () => S.mood(['#fff2e0', '#a56a55', 1.7, '#fff0cf', 1.7]);
  return S;
}

// ---------- 6. the late bulletin
export function tv() {
  const S = stage('#0c0a16'); extras(S); const s = S.scene;
  const studio = tex(512, 640, (g) => { const k = g.createLinearGradient(0, 0, 0, 640); k.addColorStop(0, '#1d3d8c'); k.addColorStop(1, '#5a2f78'); g.fillStyle = k; g.fillRect(0, 0, 512, 640); g.strokeStyle = 'rgba(150,200,255,.28)'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.arc(256, 250, i * 62, 0, 7); g.stroke(); } rr(g, 108, 84, 296, 78, 18, '#e23a46', INK, 7); text(g, 'LATE NEWS', 256, 126, 44, '#fff'); });
  plane(s, 2.5, 3.1, flat(studio), 0, 1.75, -0.7);
  rbox(s, 1.9, 0.42, 0.5, 0.06, toon('#c9a24c'), 0, 0.62, 0.52, true);
  const frame = toon('#3a2a44'); for (const [w, h, x, y] of [[2.5, 0.2, 0, 3.07], [2.5, 0.34, 0, 0.25], [0.2, 3.0, -1.13, 1.65], [0.2, 3.0, 1.13, 1.65]]) box(s, w, h, 0.24, frame, x, y, 0.86, { line: 0.02 });
  ball(s, 0.05, glow('#ff4a50', 1.6), 0.9, 0.2, 1.0);
  box(s, 3.2, 0.12, 1.0, toon('#8a5638'), 0, -0.02, 0.9, { line: 0.016 }); box(s, 8, 5, 0.1, std('#ffffff', { map: paperTex('#5a3358', '#c9889c', [4, 3]) }), 0, 2, -1.1);
  const bc = canvas(900, 180), bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8;
  { const g = bc.getContext('2d'); rr(g, 6, 6, 888, 168, 22, '#ffd34d', INK, 12); text(g, 'NUMBERS = DAYS LEFT?', 450, 94, 70, INK); }
  const band = S.prop(plane(s, 1.9, 0.38, flat(bt, { transparent: true }), 0, 0.66, 0.8)); S.band = (k) => { band.visible = k > 0; band.scale.setScalar(back(sat(k))); };
  S.light('#ffe6c4', 3, 0.4, 2.6, 0.4, s, 4);
  S.on = () => S.mood(['#e6e8ff', '#505070', 1.45, '#fff0d8', 1.2]);
  return S;
}

// ---------- 7. the drawing
export function paper() {
  const S = stage('#241830'); extras(S); const s = S.scene;
  plane(s, 6, 8, std('#ffffff', { map: woodTex('#a86d4c', '#633b2a', '#d99a6c', 12, 33, [2, 2]), rough: 0.6 }), 0, 0, 0);
  const c = canvas(760, 1000), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const seg = (ax, ay, bx, by, col) => [[ax, ay], [bx, by], col];
  const circle = (x, y, r, col, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.45 - 1.6, b = (i + 1) / n * 6.45 - 1.6; return seg(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, col); });
  const fig = (x, y, k, col) => [...circle(x, y, 62 * k, col), seg(x, y + 62 * k, x, y + 250 * k, col), seg(x, y + 250 * k, x - 55 * k, y + 350 * k, col), seg(x, y + 250 * k, x + 55 * k, y + 350 * k, col), seg(x - 80 * k, y + 160 * k, x + 80 * k, y + 140 * k, col), seg(x - 22 * k, y - 12 * k, x - 20 * k, y - 8 * k, col), seg(x + 22 * k, y - 12 * k, x + 20 * k, y - 8 * k, col), seg(x - 24 * k, y + 24 * k, x + 24 * k, y + 24 * k, col)];
  const blue = '#2f6fd0', gold = '#e89a12', red = '#d6303c';
  const strokes = [...fig(250, 470, 1.25, red), ...fig(545, 600, 0.9, blue), seg(530, 400, 556, 372, gold), seg(556, 372, 556, 470, gold), seg(530, 470, 582, 470, gold)];
  const nBase = strokes.length; strokes.push(...circle(250, 250, 92, red, 26).map(([a, b, col]) => [[250 + (a[0] - 250) * 0.72, a[1]], [250 + (b[0] - 250) * 0.72, b[1]], col]));
  let key = -1; const tip = V(0, 0, 0);
  const page = group(s, 0, 0, 0.02); plane(page, 1.52, 2.0, flat(t), 0, 0, 0);
  const hand = S.prop(group(s)); const black = new THREE.MeshBasicMaterial({ color: '#17131e' }); const cr = group(hand); const body = cyl(cr, 0.045, 0.045, 0.34, toon(red, { lift: 0.3 }), 0, 0.23, 0, 16); outline(body, 0.012); const nib = mesh(new THREE.ConeGeometry(0.045, 0.09, 16), toon(red, { lift: 0.3 }), cr, 0, 0.015, 0); nib.rotation.x = Math.PI; ball(hand, 0.075, black, 0, 0.26, 0.02); const arm = cyl(hand, 0.03, 0.03, 1.5, black, 0, -0.4, 0); arm.position.set(0.5, -0.13, 0.02); arm.rotation.z = 0.92; arm.scale.y = 0.84; cr.rotation.z = 0; hand.rotation.set(0.2, 0, 0);
  /** phase: 0..1 figures, then 1..2 the zero over the big brother */
  S.draw = (p) => {
    const n = p <= 1 ? Math.floor(sat(p) * nBase) : nBase + Math.floor(sat(p - 1) * (strokes.length - nBase));
    if (n !== key) { key = n; const g = c.getContext('2d'); g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, 760, 1000); speckle(g, 760, 1000, 1200, 44, 0.04); g.lineCap = g.lineJoin = 'round';
      strokes.slice(0, n).forEach(([a, b, col], i) => { const zero = i >= nBase; g.strokeStyle = col; g.lineWidth = zero ? 34 : 15; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.globalAlpha = 0.45; g.lineWidth = zero ? 14 : 6; g.beginPath(); g.moveTo(a[0] + 7, a[1] - 5); g.lineTo(b[0] + 5, b[1] + 6); g.stroke(); g.globalAlpha = 1; });
      if (p > 0.6) { text(g, 'ME', 545, 950, 56, blue); text(g, 'LEO', 250, 950, 56, red); } t.needsUpdate = true; }
    const last = strokes[Math.max(0, Math.min(strokes.length - 1, n - 1))][1];
    tip.set((last[0] / 760 - 0.5) * 1.52, (0.5 - last[1] / 1000) * 2.0, 0.06); return tip;
  };
  S.hand = (p) => { hand.visible = true; hand.position.copy(p); };
  S.light('#ffd9a0', 2.6, -0.8, 0.9, 1.4, s, 5);
  S.on = () => { S.mood(['#ffeed8', '#6a4050', 1.5, '#ffdcb0', 1.2]); S.key.position.set(-2, 2, 4); };
  return S;
}

// ---------- 8. inside the wardrobe
export function wardrobe() {
  const S = stage('#07050c'); extras(S); const s = S.scene;
  const wood = std('#ffffff', { map: woodTex('#6c4268', '#371d38', '#a8729e', 8, 29, [1, 1]), rough: 0.7 });
  plane(s, 2.0, 1.8, wood, 0, 0, -0.05, { rx: -Math.PI / 2 }); plane(s, 2.0, 3.0, wood, 0, 1.5, -0.95);
  for (const sg of [-1, 1]) plane(s, 1.8, 3.0, wood, sg * 1.0, 1.5, -0.05, { ry: -sg * Math.PI / 2 });
  cyl(s, 0.02, 0.02, 2.0, '#c9a24c', 0, 2.78, -0.66).rotation.z = Math.PI / 2;
  const coat = (x, c, h) => { const m = mesh(new THREE.CylinderGeometry(0.07, 0.2, h, 18), toon(c), s, x, 2.62 - h / 2, -0.68); m.scale.z = 0.55; outline(m, 0.012); tube(s, [[x, 2.62, -0.68], [x, 2.76, -0.66]], 0.008, '#c9c9d4', 4); };
  coat(-0.82, '#3f6a8c', 1.25); coat(-0.55, '#a8586a', 1.05); coat(0.8, '#4a7a58', 1.2); coat(0.56, '#8a7a40', 0.95);
  rbox(s, 0.5, 0.28, 0.4, 0.04, toon('#a8744a'), -0.65, 0.16, -0.55, true); ball(s, 0.17, toon('#e35f57'), 0.68, 0.18, -0.45);
  const doors = [-1, 1].map((sg) => { const h = group(s, sg * 1.0, 0, 0.85); const half = -sg * 0.5; for (const x of [-0.46, 0.46]) box(h, 0.1, 3.0, 0.07, wood, half + x, 1.5, 0, { line: 0.01 }); box(h, 0.9, 1.25, 0.06, wood, half, 0.63, 0, { line: 0.01 }); box(h, 0.9, 0.12, 0.07, wood, half, 2.94, 0); for (let i = 0; i < 15; i++) box(h, 0.84, 0.062, 0.05, wood, half, 1.33 + i * 0.108, 0); ball(h, 0.04, toon('#e8b04a'), -sg * 0.9, 1.3, 0.07); return h; });
  S.doors = (open) => { doors[0].rotation.y = -1.9 * open; doors[1].rotation.y = 1.9 * open; };
  S.doorsHidden = (h) => { doors[0].visible = doors[1].visible = !h; };
  // the room outside
  plane(s, 8, 4, std('#ffffff', { map: woodTex('#a86d4c', '#633b2a', '#d99a6c', 14, 33, [2, 2]) }), 0, -0.004, 2.85, { rx: -Math.PI / 2 });
  plane(s, 8, 4.6, std('#ffffff', { map: paperTex('#5a77a8', '#b9d4f0', [3.4, 2.2]) }), 0, 2.3, 4.1, { ry: Math.PI });
  box(s, 1.0, 1.1, 0.06, glow('#34468c', 1), -1.15, 2.1, 4.05); halo(s, -0.95, 2.4, 3.9, 1.0, '#a8c0ff', 0.4); cyl(s, 0.1, 0.18, 0.22, glow('#ffd98a', 1.2), 1.3, 1.0, 3.7); halo(s, 1.3, 1.0, 3.6, 1.2, '#ffb45e', 0.45);
  for (const sg of [-1, 1]) box(s, 2.2, 3.4, 0.1, wood, sg * 2.14, 1.7, 0.84);
  box(s, 2.1, 0.5, 0.1, wood, 0, 3.27, 0.84);
  const inner = S.light('#8a9cff', 0.7, 0.2, 2.2, 0.5, s, 3), room_ = S.light('#ffd9a0', 0, 0.4, 2.4, 2.3, s, 5.5), leak = S.light('#ffe2a0', 0, 0, 1.9, 0.7, s, 2.4);
  S.dark = (k = 0) => { S.mood(['#6a72c0', '#140c20', 0.5, '#8c9cf0', 0.25]); S.key.castShadow = false; inner.intensity = 0.8; room_.intensity = 0; leak.intensity = 3 * k; };
  S.open = (k) => { S.mood(['#c9ccff', '#4a2c40', 0.6 + 0.6 * k, '#ffe0b8', 0.3 + 0.65 * k]); S.key.castShadow = false; S.key.position.set(0.5, 3, 4); inner.intensity = 0.5; room_.intensity = 2.1 * k; leak.intensity = 0.45 * k; };
  const outer = s.children.filter((o) => o.isMesh && o.position.z > 0.8 && o.position.z < 0.9);
  const base_ = S.reset; S.reset = () => { base_(); S.doors(0); S.doorsHidden(false); for (const o of outer) o.visible = true; };
  const hide = S.doorsHidden; S.doorsHidden = (h) => { hide(h); for (const o of outer) o.visible = !h; };
  return S;
}
