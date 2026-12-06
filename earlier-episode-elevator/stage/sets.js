import { THREE, INK, tex, canvas, text, rr, speckle, rng, std, glow, flat, toon, outline, outlineMat, mesh, box, rbox, cyl, ball, plane, tube, group, blob, halo, V, sat, mix, ease } from './lib.js';
import { Person } from './rig.js';

function stage(bg) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const hemi = new THREE.HemisphereLight('#ffffff', '#553333', 1.2); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffe2b8', 1.6); key.position.set(-2.6, 5.2, 4.2); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); const c = key.shadow.camera; c.left = c.bottom = -4.5; c.right = c.top = 4.5; c.near = 0.5; c.far = 16; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(key); scene.add(key.target);
  const S = { scene, hemi, key, actors: {}, dyn: [], points: [] };
  S.who = (id, kind = id, parent = scene) => { if (!S.actors[id]) S.actors[id] = new Person(kind, parent); return S.actors[id]; };
  S.light = (color, power, x, y, z, parent = scene, dist = 7) => { const l = new THREE.PointLight(color, power, dist, 1.8); l.position.set(x, y, z); parent.add(l); S.points.push(l); return l; };
  S.prop = (o) => { S.dyn.push(o); o.visible = false; return o; };
  S.reset = () => { for (const a of Object.values(S.actors)) a.visible = false; for (const o of S.dyn) o.visible = false; };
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

function dayBoard(w, h) {
  const c = canvas(768, 256), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let last = '';
  const set = (day, o = {}) => {
    const k = day + JSON.stringify(o); if (k === last) return; last = k; const g = c.getContext('2d');
    g.fillStyle = '#c99443'; g.fillRect(0, 0, 768, 256); rr(g, 18, 18, 732, 220, 28, '#191522', INK, 8);
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const cur = days.indexOf(day);
    days.forEach((d, i) => { g.beginPath(); g.arc(84 + i * 100, 206, 11, 0, 7); g.fillStyle = i === cur ? '#ffb532' : (o.strike === d ? '#ff3d45' : '#4a4052'); g.fill(); });
    g.save(); g.beginPath(); g.rect(20, 30, 728, 150); g.clip();
    const sy = o.flip != null ? 1 - Math.abs(Math.sin(o.flip * Math.PI)) * 0.8 : 1; g.translate(384, 108); g.scale(1, sy);
    const col = o.strike === day ? '#ff4a50' : '#ffbe3c'; g.shadowColor = col; g.shadowBlur = 26; text(g, o.text || day, 0, 4, o.size || 150, col); g.shadowBlur = 0;
    if (o.strike === day) { g.strokeStyle = '#ff4a50'; g.lineWidth = 18; g.beginPath(); g.moveTo(-190, 30); g.lineTo(190, -30); g.stroke(); }
    g.restore(); t.needsUpdate = true;
  };
  const m = new THREE.MeshBasicMaterial({ map: t }); m.color.setScalar(1.08);
  const mesh_ = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); return { mesh: mesh_, set };
}
function clockFace(r) {
  const c = canvas(256, 256), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let last;
  const set = (h, m) => { const k = h * 60 + Math.round(m * 4) / 4; if (k === last) return; last = k; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fillStyle = '#fff3d6'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); }
    const hand = (a, L, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
    hand((h % 12 + m / 60) * Math.PI / 6, 58, 13, INK); hand(m * Math.PI / 30, 90, 8, '#c4323a'); g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fillStyle = INK; g.fill(); t.needsUpdate = true; };
  set(12, 0);
  return { mesh: new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 })), set };
}

// ---------- 1. fourth-floor landing
export function hall() {
  const S = stage('#170f22'); const s = S.scene;
  const brass = std('#d9a24c', { metal: 0.5, rough: 0.36 }), brassD = std('#9c6a30', { metal: 0.5, rough: 0.45 });
  plane(s, 10, 9, std('#ffffff', { map: checkTex('#ecd5a8', '#9a4240', 8, [2.4, 2.2]), rough: 0.5 }), 0, 0, 1.6, { rx: -Math.PI / 2 });
  const paper = std('#ffffff', { map: paperTex('#1f6a6a', '#8fd0b8', [1.6, 2.4]) }), wain = std('#ffffff', { map: woodTex('#7a4630', '#3d2017', '#b9794a', 10, 5, [1, 1]) });
  for (const sg of [-1, 1]) {
    box(s, 2.6, 4.2, 0.2, paper, sg * 2.18, 2.1, -1.7);
    box(s, 2.6, 1.02, 0.06, wain, sg * 2.18, 0.51, -1.58); box(s, 2.6, 0.09, 0.1, brass, sg * 2.18, 1.06, -1.57); box(s, 2.6, 0.14, 0.1, '#33192a', sg * 2.18, 0.07, -1.56);
    box(s, 0.2, 4.2, 6, paper, sg * 3.25, 2.1, 1.2); box(s, 0.07, 1.02, 6, wain, sg * 3.13, 0.51, 1.2);
  }
  box(s, 1.76, 1.65, 0.2, paper, 0, 3.4, -1.7); box(s, 7, 0.16, 0.3, '#f0d3a0', 0, 4.16, -1.58);
  // lift alcove
  const inner = std('#ffffff', { map: woodTex('#a2603a', '#5a2c1c', '#e0a167', 6, 8, [1, 1]) });
  box(s, 1.8, 2.7, 0.1, inner, 0, 1.35, -3.0); for (const sg of [-1, 1]) box(s, 0.1, 2.7, 1.25, inner, sg * 0.93, 1.35, -2.38);
  box(s, 1.8, 0.1, 1.25, '#3b2630', 0, 2.62, -2.38); plane(s, 1.8, 1.4, std('#5d4a5c'), 0, 0.008, -2.35, { rx: -Math.PI / 2 });
  plane(s, 1.1, 1.75, std('#9fc4da', { metal: 0.15, rough: 0.7, emissive: '#2c4458' }), 0, 1.42, -2.93); box(s, 1.2, 0.05, 0.04, brass, 0, 2.31, -2.92); box(s, 1.2, 0.05, 0.04, brass, 0, 0.53, -2.92);
  plane(s, 0.75, 0.24, glow('#fff0cc', 1.05), 0, 2.56, -2.2, { rx: Math.PI / 2 });
  const carL = S.light('#ffd79a', 3, 0, 2.05, -1.95, s, 3.6);
  const doorTex = tex(256, 768, (g) => { const k = g.createLinearGradient(0, 0, 256, 0); k.addColorStop(0, '#a97630'); k.addColorStop(0.5, '#f0c874'); k.addColorStop(1, '#b8823a'); g.fillStyle = k; g.fillRect(0, 0, 256, 768); g.strokeStyle = '#6d4519'; g.lineWidth = 6; g.strokeRect(22, 30, 212, 708); g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(128, 300); g.lineTo(128 + Math.cos(-Math.PI * (i / 8)) * 100, 300 + Math.sin(-Math.PI * (i / 8)) * 220); g.stroke(); } for (const x of [66, 128, 190]) { g.beginPath(); g.moveTo(x, 340); g.lineTo(x, 710); g.stroke(); } g.beginPath(); g.arc(128, 300, 32, Math.PI, 0); g.stroke(); speckle(g, 256, 768, 1500, 2, 0.08); });
  const doors = [-1, 1].map(sg => { const d = box(s, 0.84, 2.56, 0.07, std('#ffffff', { map: doorTex, metal: 0.35, rough: 0.42, emissive: '#2a1a08' }), sg * 0.42, 1.28, -1.7); const e = new THREE.LineSegments(new THREE.EdgesGeometry(d.geometry), new THREE.LineBasicMaterial({ color: INK })); d.add(e); return d; });
  const frame = [box(s, 0.17, 2.74, 0.26, brass, -0.94, 1.37, -1.6), box(s, 0.17, 2.74, 0.26, brass, 0.94, 1.37, -1.6), box(s, 2.1, 0.19, 0.28, brass, 0, 2.66, -1.59)];
  for (const f of frame) f.add(new THREE.LineSegments(new THREE.EdgesGeometry(f.geometry), new THREE.LineBasicMaterial({ color: INK })));
  box(s, 1.68, 0.035, 0.34, brassD, 0, 0.02, -1.62);
  const board = dayBoard(1.32, 0.44); board.mesh.position.set(0, 3.09, -1.54); s.add(board.mesh); rbox(s, 1.44, 0.55, 0.08, 0.05, brassD, 0, 3.09, -1.61, true);
  rbox(s, 0.19, 0.4, 0.05, 0.03, brass, 1.19, 1.2, -1.56, true); const btn = cyl(s, 0.048, 0.048, 0.04, std('#fff3d0', { emissive: '#443311' }), 1.19, 1.2, -1.52); btn.rotation.x = Math.PI / 2;
  sconce(S, s, -1.42, 2.12, -1.58); sconce(S, s, 1.55, 2.12, -1.58);
  const clk = clockFace(0.3); clk.mesh.position.set(-2.12, 2.72, -1.55); s.add(clk.mesh); const rim = mesh(new THREE.TorusGeometry(0.31, 0.045, 12, 48), brass, s, -2.12, 2.72, -1.55);
  // flat 4B door, runner, plant
  const dt = tex(256, 512, (g) => { g.fillStyle = '#b4553f'; g.fillRect(0, 0, 256, 512); g.strokeStyle = '#6a2a24'; g.lineWidth = 8; g.strokeRect(34, 40, 188, 170); g.strokeRect(34, 260, 188, 210); rr(g, 92, 86, 72, 52, 8, '#ffd98a', INK, 5); text(g, '4B', 128, 114, 36, INK); speckle(g, 256, 512, 600, 1); });
  box(s, 0.92, 2.05, 0.08, std('#ffffff', { map: dt }), -2.18, 1.03, -1.57); ball(s, 0.04, brass, -1.84, 1.0, -1.5);
  pot(s, 1.75, -1.25, 1.35, 11); box(s, 2.0, 0.012, 3.6, std('#ffffff', { map: tex(256, 512, (g) => { g.fillStyle = '#6e2748'; g.fillRect(0, 0, 256, 512); g.strokeStyle = '#e8b45a'; g.lineWidth = 6; g.strokeRect(18, 18, 220, 476); g.lineWidth = 2; g.strokeRect(34, 34, 188, 444); for (let i = 0; i < 6; i++) { g.save(); g.translate(128, 66 + i * 76); g.rotate(Math.PI / 4); g.strokeRect(-20, -20, 40, 40); g.restore(); } speckle(g, 256, 512, 2000, 6, 0.08); }) }), 0, 0.006, 0.45);
  const env = S.prop(group(s, 0, 1.55, -1.45)); const et = tex(512, 320, (g) => { g.fillStyle = '#fff3d8'; g.fillRect(0, 0, 512, 320); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310); g.lineWidth = 5; g.beginPath(); g.moveTo(8, 8); g.lineTo(256, 130); g.lineTo(504, 8); g.stroke(); text(g, 'RENT DUE', 256, 212, 74, '#d12f3c'); text(g, 'TOMORROW', 256, 276, 40, INK); }); plane(env, 1.02, 0.64, flat(et), 0, 0, 0);
  S.doors = (open) => { doors[0].position.x = -0.42 - 0.8 * open; doors[1].position.x = 0.42 + 0.8 * open; };
  S.board = board.set; S.clock = clk.set; S.env = env; S.carLight = carL;
  S.night = () => { S.mood(['#9aa7e8', '#4a2638', 1.15, '#ffd9a8', 1.25]); s.background.set('#170f22'); };
  S.day = () => { S.mood(['#fff4e4', '#a56a55', 1.75, '#fff0cf', 1.9]); };
  S.cold = () => { S.mood(['#6f86d8', '#241a3a', 0.95, '#a9c4ff', 1.1]); };
  return S;
}

// ---------- 2. inside the lift; the mirror opens onto a real mirrored room
export function car() {
  const S = stage('#0e0a14'); const s = S.scene;
  const brass = std('#dcaa52', { metal: 0.55, rough: 0.34 });
  const wood = std('#ffffff', { map: woodTex('#9c5733', '#4d2316', '#dc9a60', 7, 12, [1, 1]), rough: 0.55 });
  const floorM = std('#ffffff', { map: checkTex('#e6cf9f', '#3d4a66', 6, [1.4, 1.2]), rough: 0.45 });
  const ceilM = std('#7b4a3a');
  function shellRoom(p, D = 2.2) {
    const cz = -0.9 + D / 2;
    plane(p, 2.7, D, floorM, 0, 0, cz, { rx: -Math.PI / 2 }); plane(p, 2.7, D, ceilM, 0, 2.92, cz, { rx: Math.PI / 2 });
    for (const sg of [-1, 1]) { plane(p, D, 2.92, wood, sg * 1.35, 1.46, cz, { ry: -sg * Math.PI / 2 }); box(p, 0.05, 0.06, D - 0.1, brass, sg * 1.28, 1.0, cz); for (const z of [-0.45, 0.35, 1.15]) box(p, 0.03, 2.5, 0.05, '#4a2218', sg * 1.34, 1.45, z); box(p, 0.06, 0.16, D, '#33192a', sg * 1.32, 0.08, cz); }
    const lp = plane(p, 1.1, 0.55, glow('#fff1d2', 1.45), 0, 2.91, 0.05, { rx: Math.PI / 2 }); box(p, 1.2, 0.03, 0.04, brass, 0, 2.9, -0.24); box(p, 1.2, 0.03, 0.04, brass, 0, 2.9, 0.34);
  }
  const real = group(s); shellRoom(real, 4.6);
  const front = S.prop(group(s)); for (const sg of [-1, 1]) { const d = box(front, 0.84, 2.5, 0.05, std('#c99443', { metal: 0.4, rough: 0.4 }), sg * 0.43, 1.25, 1.62); d.add(new THREE.LineSegments(new THREE.EdgesGeometry(d.geometry), new THREE.LineBasicMaterial({ color: INK }))); box(front, 0.5, 2.92, 0.05, wood, sg * 1.12, 1.46, 1.62); } box(front, 1.8, 0.42, 0.05, wood, 0, 2.72, 1.62); S.front = front;
  const mir = group(s, 0, 0, -1.8); mir.scale.z = -1; shellRoom(mir);
  // closed doors as seen in the reflection
  for (const sg of [-1, 1]) box(mir, 0.84, 2.5, 0.05, std('#c99443', { metal: 0.4, rough: 0.4 }), sg * 0.43, 1.25, 1.27);
  plane(mir, 2.7, 2.92, wood, 0, 1.46, 1.31, { ry: Math.PI });
  const mx0 = -0.98, mx1 = 0.56, my0 = 0.1, my1 = 2.5;
  const wallBit = (x0, x1, y0, y1) => box(s, x1 - x0, y1 - y0, 0.07, wood, (x0 + x1) / 2, (y0 + y1) / 2, -0.935);
  wallBit(-1.35, mx0, 0, 2.92); wallBit(mx1, 1.35, 0, 2.92); wallBit(mx0, mx1, my1, 2.92); wallBit(mx0, mx1, 0, my0);
  for (const f of [box(s, 0.07, my1 - my0 + 0.07, 0.08, brass, mx0, (my0 + my1) / 2, -0.89), box(s, 0.07, my1 - my0 + 0.07, 0.08, brass, mx1, (my0 + my1) / 2, -0.89), box(s, mx1 - mx0 + 0.07, 0.07, 0.08, brass, (mx0 + mx1) / 2, my1, -0.89), box(s, mx1 - mx0 + 0.07, 0.07, 0.08, brass, (mx0 + mx1) / 2, my0, -0.89)]) f.add(new THREE.LineSegments(new THREE.EdgesGeometry(f.geometry), new THREE.LineBasicMaterial({ color: INK })));
  const gt = tex(512, 768, (g) => { g.fillStyle = 'rgba(130,195,235,.55)'; g.fillRect(0, 0, 512, 768); g.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, w] of [[40, 46], [104, 14], [330, 22]]) { g.beginPath(); g.moveTo(x + 150, 0); g.lineTo(x + 150 + w, 0); g.lineTo(x - 90 + w, 768); g.lineTo(x - 90, 768); g.fill(); } });
  const glass = plane(s, mx1 - mx0, my1 - my0, new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0.17, depthWrite: false }), (mx0 + mx1) / 2, (my0 + my1) / 2, -0.9);
  const rt = canvas(512, 768), rtex = new THREE.CanvasTexture(rt); rtex.colorSpace = THREE.SRGBColorSpace;
  const ripple = S.prop(plane(s, mx1 - mx0, my1 - my0, new THREE.MeshBasicMaterial({ map: rtex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), (mx0 + mx1) / 2, (my0 + my1) / 2, -0.865));
  S.ripple = (x, y, p, a = 1) => { ripple.visible = true; const g = rt.getContext('2d'); g.clearRect(0, 0, 512, 768); const cx = (x - mx0) / (mx1 - mx0) * 512, cy = (my1 - y) / (my1 - my0) * 768; for (let i = 0; i < 7; i++) { const r = ((p + i / 7) % 1) * 380 + 20; g.strokeStyle = `rgba(150,225,255,${(1 - r / 400) * 0.85 * a})`; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, cy, r, r, 0, 0, 7); g.stroke(); } rtex.needsUpdate = true; };
  const fingers = [0, 1, 2, 3].map(() => S.prop(mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 10), new THREE.MeshBasicMaterial({ color: '#17131e' }), s)));
  S.finger = (i) => { fingers[i].visible = true; return fingers[i]; };
  // day buttons
  const pc = canvas(256, 760), ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8; let pk = '';
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  S.panel = (lit = [], press = -1) => { const k = lit.join() + '|' + press; if (k === pk) return; pk = k; const g = pc.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#b98534'); gr.addColorStop(0.5, '#f5d287'); gr.addColorStop(1, '#bd8a3a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 760); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 244, 748);
    days.forEach((d, i) => { const y = 66 + i * 104, on = lit.includes(i), dn = press === i; g.beginPath(); g.arc(128, y, dn ? 42 : 46, 0, 7); if (on) { g.shadowColor = '#fff2a0'; g.shadowBlur = 40; } g.fillStyle = on ? '#fff08a' : '#3a3040'; g.fill(); g.shadowBlur = 0; g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); text(g, d, 128, y + 3, 32, on ? INK : '#f6ead2'); }); ptex.needsUpdate = true; };
  S.panel();
  const PX = 0.955, PY = 1.38, PH = 1.5;
  rbox(s, 0.56, PH + 0.1, 0.05, 0.04, std('#9c6a30', { metal: 0.5, rough: 0.4 }), PX, PY, -0.9, true);
  const pm = new THREE.MeshBasicMaterial({ map: ptex }); pm.color.setScalar(0.95); plane(s, 0.5, PH, pm, PX, PY, -0.855);
  S.buttonPos = (i) => V(PX, PY + PH / 2 - (66 + i * 104) / 760 * PH, -0.85);
  const board = dayBoard(1.0, 0.333); board.mesh.position.set(-0.21, 2.705, -0.885); s.add(board.mesh); S.board = board.set;
  S.light('#ffd9a0', 4.2, 0, 2.6, 0.35, s, 6); S.light('#ffe6c4', 3.0, 0, 2.55, -2.0, s, 4.5); S.light('#ff9d6c', 0.7, -1.0, 0.7, 0.7, s, 4);
  S.key.castShadow = true; S.key.position.set(-0.8, 5, 3.4);
  S.warm = () => { S.mood(['#ffe8cf', '#5a3040', 1.2, '#ffe0b0', 0.9]); S.points[0].color.set('#ffd9a0'); S.points[1].color.set('#ffe6c4'); S.points[2].color.set('#ff9d6c'); };
  S.cold = () => { S.mood(['#a9b4e4', '#33224a', 0.9, '#cbd8ff', 0.7]); S.points[0].color.set('#c9d2f4'); S.points[1].color.set('#bccaff'); S.points[2].color.set('#b03a68'); };
  // reflections are separate performers living behind the glass
  S.reflect = (t, o) => { const p = S.who('refl', 'other'); return p.set(t, { ...o, z: -1.8 - (o.z ?? 0), ry: Math.PI - (o.ry ?? Math.PI) }); };
  S.refl2 = (t, o) => { const p = S.who('reflN', 'nina'); return p.set(t, o); };
  return S;
}

// ---------- 3. Nina's kitchen
export function kitchen() {
  const S = stage('#241830'); const s = S.scene;
  plane(s, 9, 8, std('#ffffff', { map: woodTex('#b9814f', '#74472a', '#e8b57e', 14, 21, [2, 2]), rough: 0.55 }), 0, 0, 1.5, { rx: -Math.PI / 2 });
  const wallM = std('#ffffff', { map: paperTex('#f2b892', '#fff2d8', [3.4, 2.2]) });
  box(s, 8, 4.4, 0.2, wallM, 0, 2.2, -1.9); for (const sg of [-1, 1]) box(s, 0.2, 4.4, 6, wallM, sg * 3.4, 2.2, 1);
  box(s, 8, 0.16, 0.26, '#fff0d2', 0, 4.1, -1.8);
  const tiles = std('#ffffff', { map: checkTex('#bfe3d3', '#e7f4ea', 8, [3.4, 0.8], 'rgba(60,90,90,.5)'), rough: 0.35 });
  plane(s, 5.0, 0.72, tiles, 0.5, 1.3, -1.79);
  const cab = std('#3c8f8a'), cabD = std('#2a6d6c'), top = std('#f4dcae', { rough: 0.4 }), brass = std('#d9a24c', { metal: 0.5, rough: 0.35 });
  for (let i = 0; i < 7; i++) { const x = -1.2 + i * 0.62; box(s, 0.6, 0.86, 0.62, cab, x, 0.43, -1.5); box(s, 0.47, 0.6, 0.02, cabD, x, 0.4, -1.18); box(s, 0.43, 0.56, 0.025, cab, x, 0.4, -1.18); box(s, 0.14, 0.03, 0.04, brass, x, 0.74, -1.17); }
  box(s, 4.4, 0.08, 0.72, top, 0.66, 0.9, -1.48);
  // window
  const wc = canvas(512, 512), wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; let wk = '';
  S.sky = (m) => { if (m === wk) return; wk = m; const g = wc.getContext('2d'); const k = g.createLinearGradient(0, 0, 0, 512); const c = m === 'night' ? ['#171c4d', '#4b4d92'] : m === 'gold' ? ['#ffb45e', '#ffe6a6'] : ['#5cb4f0', '#d9f4ff']; k.addColorStop(0, c[0]); k.addColorStop(1, c[1]); g.fillStyle = k; g.fillRect(0, 0, 512, 512); const r = rng(8); if (m === 'night') { g.fillStyle = '#fff7d0'; for (let i = 0; i < 60; i++) g.fillRect(r() * 512, r() * 300, 3, 3); g.beginPath(); g.arc(380, 110, 44, 0, 7); g.fill(); } else { g.fillStyle = '#ffffff'; for (const [x, y, q] of [[110, 130, 40], [152, 118, 52], [200, 134, 38], [372, 216, 30], [408, 206, 40], [446, 220, 28]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } } for (let i = 0; i < 9; i++) { const x = i * 62 - 10, h = 80 + r() * 120; g.fillStyle = m === 'night' ? '#10122f' : i % 2 ? '#c97a62' : '#a95e5c'; g.fillRect(x, 512 - h, 58, h); g.fillStyle = m === 'night' ? '#ffc766' : '#ffe9c4'; for (let y = 512 - h + 14; y < 500; y += 30) for (const q of [10, 34]) if (r() > 0.35) g.fillRect(x + q, y, 12, 15); } wt.needsUpdate = true; };
  S.sky('day'); plane(s, 1.42, 1.34, new THREE.MeshBasicMaterial({ map: wt }), 0.35, 2.36, -1.785);
  const wf = std('#fff4dd'); for (const [w, h, x, y] of [[1.58, 0.09, 0.35, 3.06], [1.58, 0.11, 0.35, 1.66], [0.09, 1.45, -0.4, 2.36], [0.09, 1.45, 1.1, 2.36], [0.05, 1.4, 0.35, 2.36], [1.45, 0.05, 0.35, 2.36]]) { const m = box(s, w, h, 0.09, wf, x, y, -1.76); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: INK }))); }
  box(s, 1.75, 0.06, 0.24, wf, 0.35, 1.6, -1.68);
  for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const m = mesh(new THREE.CapsuleGeometry(0.075, 1.38, 6, 12), toon('#e35f57'), s, 0.35 + sg * (0.88 + i * 0.12), 2.4, -1.66 + (i % 2) * 0.03); outline(m, 0.012); }
  const sill = [pot(s, -0.12, -1.66, 0.42, 5, 1.63), pot(s, 0.82, -1.66, 0.46, 9, 1.63)];
  const big = pot(s, 1.95, -0.9, 1.15, 17); const vase = [flower(s, -0.15, 1.65, -1.62, '#ffcf3a'), flower(s, 0.86, 1.68, -1.62, '#ff6f91'), flower(s, 1.98, 0.55, -0.88, '#ffb02e'), flower(s, 1.7, 0.45, -0.75, '#ff5f6d')];
  S.grow = (k) => { for (const p of [...sill, big]) p.userData.leaves.scale.setScalar(mix(0.75, 1.85, k)); vase.forEach((f, i) => { f.visible = k > 0.15; f.scale.setScalar(Math.max(0.01, sat(k * 1.5 - i * 0.12) * 1.15)); }); };
  // fridge
  const mint = std('#bfe8d8', { rough: 0.35 }), fx = -1.92;
  box(s, 0.9, 2.05, 0.08, mint, fx, 1.03, -1.76); for (const sg of [-1, 1]) box(s, 0.07, 2.05, 0.6, mint, fx + sg * 0.42, 1.03, -1.47); box(s, 0.9, 0.12, 0.62, mint, fx, 2.06, -1.46); box(s, 0.9, 0.12, 0.62, mint, fx, 0.06, -1.46);
  plane(s, 0.8, 1.86, std('#eefcff', { emissive: '#6f8f98' }), fx, 1.06, -1.71); for (const y of [0.55, 1.0, 1.45]) box(s, 0.78, 0.025, 0.5, std('#a8d4e4'), fx, y, -1.46);
  for (const [x, y, c] of [[-0.22, 1.12, '#f6a53a'], [0.04, 1.1, '#7fc35a'], [0.24, 0.65, '#e8505b'], [-0.2, 1.58, '#8f6ad1'], [0.18, 1.56, '#f3d34a']]) outline(cyl(s, 0.075, 0.075, 0.22, toon(c), fx + x, y, -1.45), 0.01);
  const fdoor = group(s, fx - 0.45, 0, -1.15); const fd = rbox(fdoor, 0.9, 2.08, 0.1, 0.05, mint, 0.45, 1.05, 0, true); box(fdoor, 0.05, 0.55, 0.06, brass, 0.78, 1.28, 0.09);
  S.fridge = (o) => { fdoor.rotation.y = -o * 1.95; fridgeL.intensity = o * 2.2; };
  const fridgeL = S.light('#d8f4ff', 0, fx, 1.5, -0.9, s, 2.6);
  // stove + pans
  box(s, 0.66, 0.05, 0.6, '#2a2a34', 1.9, 0.96, -1.47); for (const x of [1.74, 2.06]) mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 28), std('#111118'), s, x, 0.995, -1.4).rotation.x = Math.PI / 2;
  const cleanPot = group(s, 1.74, 1.07, -1.4); outline(cyl(cleanPot, 0.13, 0.12, 0.15, toon('#c9d3de'), 0, 0, 0), 0.012); box(cleanPot, 0.36, 0.025, 0.04, '#37323f', 0, 0.06, 0); S.cleanPot = cleanPot;
  // calendar
  const cc = canvas(768, 560), ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8; let ck = '';
  S.calendar = (p) => { const k = 'c' + Math.round(p * 40); if (k === ck) return; ck = k; const g = cc.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 768, 560); g.fillStyle = '#d8434a'; g.fillRect(0, 0, 768, 128); text(g, 'NEXT WEEK', 384, 70, 62, '#fff'); const d = ['MON', 'TUE', 'WED']; d.forEach((n, i) => { const x = 18 + i * 248; rr(g, x, 150, 236, 392, 16, i === 1 ? '#ffe8a8' : '#f4ead8', INK, 7); text(g, n, x + 118, 204, 62, INK); });
    text(g, 'DRIVING', 384, 320, 46, '#c3212f'); text(g, 'TEST', 384, 378, 62, '#c3212f'); text(g, '9 AM', 384, 456, 42, INK); if (p > 0.3) { text(g, 'ride at', 136, 330, 40, '#1f5f9f'); text(g, '12:00', 136, 392, 56, '#1f5f9f'); } else { text(g, 'laundry', 136, 356, 38, '#8a7a90'); }
    g.strokeStyle = '#1f7fd1'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.ellipse(136, 356, 104, 150, -0.08, -1.6, -1.6 + 6.5 * sat(p)); if (p > 0) g.stroke(); ct.needsUpdate = true; };
  S.calendar(0); const cal = box(s, 0.98, 0.72, 0.03, '#c9b79c', -1.34, 2.53, -1.78); plane(s, 0.94, 0.69, new THREE.MeshStandardMaterial({ map: ct, emissive: '#ffffff', emissiveMap: ct, emissiveIntensity: 0.18 }), -1.34, 2.53, -1.755);
  // table and chair
  const table = group(s, 0.35, 0, 0.05); const tw = std('#ffffff', { map: woodTex('#d99a58', '#8a542c', '#ffd199', 5, 33), rough: 0.45 });
  const tt = rbox(table, 1.45, 0.09, 0.8, 0.03, tw, 0, 0.78, 0, true); for (const x of [-0.62, 0.62]) for (const z of [-0.3, 0.3]) outline(cyl(table, 0.04, 0.032, 0.76, toon('#8a542c'), x, 0.38, z), 0.01);
  S.table = table;
  const lamp = group(s, 0.35, 0, -0.3); cyl(lamp, 0.01, 0.01, 1.0, '#222', 0, 3.75, 0); outline(cyl(lamp, 0.09, 0.34, 0.26, toon('#ffb12f'), 0, 3.2, 0), 0.015); ball(lamp, 0.085, glow('#fff0c0', 1.8), 0, 3.08, 0); halo(lamp, 0, 3.05, 0.1, 1.2, '#ffcc77', 0.3); const lampL = S.light('#ffc980', 3, 0, 2.9, 0.1, lamp, 5);
  // ---- props
  const milk = S.prop(group(s)); const mt = tex(256, 384, (g) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#3f8fd8'; g.fillRect(0, 190, 256, 194); text(g, 'MILK', 128, 120, 74, INK); text(g, 'BEST BY', 128, 258, 36, '#fff'); text(g, 'TUE', 128, 322, 72, '#ffe873'); });
  const mb = box(milk, 0.2, 0.3, 0.16, [std('#ffffff'), std('#ffffff'), std('#ffffff'), std('#ffffff'), std('#ffffff', { map: mt, emissive: '#222222' }), std('#ffffff')], 0, 0, 0); mb.add(new THREE.LineSegments(new THREE.EdgesGeometry(mb.geometry), new THREE.LineBasicMaterial({ color: INK })));
  const gable = mesh(new THREE.CylinderGeometry(0.0, 0.135, 0.09, 4), std('#fffdf4'), milk, 0, 0.195, 0); gable.rotation.y = Math.PI / 4; gable.scale.z = 0.8; outline(gable, 0.006); S.milk = milk;
  const phone = S.prop(group(s)); rbox(phone, 0.36, 0.72, 0.035, 0.05, std('#221d2b', { rough: 0.3 }), 0, 0, 0, true); const ph = canvas(360, 720), pht = new THREE.CanvasTexture(ph); pht.colorSpace = THREE.SRGBColorSpace; pht.anisotropy = 8; let phk = '';
  S.phone = (mode, p = 1) => { const k = mode + Math.round(p * 20); if (k === phk) return phone; phk = k; const g = ph.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#3a2c7a'); gr.addColorStop(1, '#e0708f'); g.fillStyle = gr; g.fillRect(0, 0, 360, 720);
    if (mode === 'wed') { text(g, '8:02', 180, 170, 104, '#fff'); rr(g, 22, 270, 316, 112, 22, '#fff', INK, 5); text(g, 'WEDNESDAY', 180, 327, 43, INK); rr(g, 22, 410, 316, 130, 22, 'rgba(255,255,255,.85)'); text(g, 'Missed: all of', 180, 452, 32, INK); text(g, 'TUESDAY', 180, 500, 40, '#c3212f'); }
    else { text(g, 'FRIENDS', 180, 66, 40, '#fff'); [['LAST NIGHT!! ❤', '#fff', 0], ['you are SO fun now', '#ffe26a', 1], ['when did you', '#b8f0c4', 2], ['get so nice??', '#b8f0c4', 3], ['DINNER AGAIN?', '#fff', 4]].forEach(([m, c, i]) => { if (p * 5.4 < i) return; const y = 130 + i * 112; rr(g, i % 2 ? 34 : 14, y, 312, 90, 30, c, INK, 5); text(g, m, (i % 2 ? 34 : 14) + 156, y + 47, 29, INK); }); }
    pht.needsUpdate = true; return phone; };
  const pm_ = new THREE.MeshBasicMaterial({ map: pht }); plane(phone, 0.325, 0.65, pm_, 0, 0, 0.034);
  const fingers = group(phone); const blk = new THREE.MeshBasicMaterial({ color: '#17131e' }); mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.75, 10), blk, fingers, 0.4, -0.55, -0.02).rotation.z = 0.7; ball(fingers, 0.075, blk, 0.2, -0.27, 0.03); mesh(new THREE.CapsuleGeometry(0.026, 0.09, 4, 10), blk, fingers, 0.15, -0.2, 0.06).rotation.z = 0.9;
  const lic = S.prop(group(s)); const lt = tex(820, 520, (g) => { g.fillStyle = '#ffe9ef'; g.fillRect(0, 0, 820, 520); g.fillStyle = '#2b6fb8'; g.fillRect(0, 0, 820, 116); text(g, 'DRIVER LICENCE', 410, 62, 60, '#fff'); rr(g, 34, 148, 270, 330, 18, '#bfe1f5', INK, 8);
    g.save(); g.beginPath(); g.rect(38, 152, 262, 322); g.clip(); g.fillStyle = '#1f9e94'; g.beginPath(); g.ellipse(169, 500, 112, 118, 0, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#fbf6ee'; g.beginPath(); g.arc(169, 296, 96, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a2038'; g.beginPath(); g.arc(169, 286, 106, Math.PI * 0.93, Math.PI * 2.07); g.quadraticCurveTo(190, 236, 62, 316); g.fill(); g.stroke(); g.fillStyle = INK; for (const x of [138, 200]) { g.beginPath(); g.ellipse(x, 296, 8, 12, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(112, 326); g.quadraticCurveTo(169, 352, 226, 326); g.quadraticCurveTo(210, 372, 169, 372); g.quadraticCurveTo(128, 372, 112, 326); g.fill(); g.stroke(); g.beginPath(); g.arc(212, 430, 30, 0, 7); g.fillStyle = '#ffd34d'; g.fill(); g.stroke(); g.save(); g.translate(212, 432); g.scale(-1, 1); text(g, 'N', 0, 0, 42, INK); g.restore(); g.restore();
    text(g, 'NAME', 340, 176, 28, '#7a6a80', 'left'); text(g, 'NINA', 340, 222, 62, INK, 'left'); text(g, 'ISSUED', 340, 300, 28, '#7a6a80', 'left'); text(g, 'TUESDAY', 340, 346, 62, INK, 'left'); g.save(); g.translate(575, 440); g.rotate(-0.12); rr(g, -190, -48, 380, 96, 14, null, '#1f9a52', 10); text(g, 'PASSED ✓', 0, 4, 62, '#1f9a52'); g.restore(); });
  const lb = box(lic, 0.62, 0.39, 0.016, '#fff6ee', 0, 0, 0); lb.add(new THREE.LineSegments(new THREE.EdgesGeometry(lb.geometry), new THREE.LineBasicMaterial({ color: INK }))); plane(lic, 0.6, 0.38, new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.22 }), 0, 0, 0.012); S.license = lic;
  const lplate = S.prop(group(s)); const lpt = tex(256, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); text(g, 'L', 132, 140, 210, '#d8232f'); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); }); plane(lplate, 0.3, 0.3, flat(lpt, { side: THREE.DoubleSide }), 0, 0, 0); S.lplate = lplate;
  const burnt = S.prop(group(s)); outline(cyl(burnt, 0.19, 0.15, 0.09, toon('#4a4654'), 0, 0, 0), 0.012); box(burnt, 0.3, 0.03, 0.05, '#2c2833', -0.3, 0.02, 0); for (let i = 0; i < 5; i++) ball(burnt, 0.055, std('#17120f'), Math.cos(i * 1.3) * 0.08, 0.06, Math.sin(i * 1.3) * 0.08, [1, 0.8, 1]); S.burnt = burnt;
  const cups = S.prop(group(s)); const nt = tex(256, 128, (g) => { g.fillStyle = '#ffe9c2'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#e0453a'; g.fillRect(0, 34, 256, 60); for (const x of [64, 192]) text(g, 'NOODLES', x, 66, 22, '#fff'); });
  for (const [x, y, z, r] of [[-0.17, 0.92, 0.0, 0.1], [0.01, 0.92, 0.18, -0.06], [-0.13, 1.1, 0.01, 0.3], [0.78, 0.92, 0.12, 0.05]]) { const c = cyl(cups, 0.085, 0.064, 0.19, std('#ffffff', { map: nt }), x, y, z); c.rotation.z = r; outline(c, 0.008); } S.cups = cups;
  const puffs = []; for (let i = 0; i < 16; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { const k = g.createRadialGradient(64, 64, 6, 64, 64, 62); k.addColorStop(0, 'rgba(255,255,255,.95)'); k.addColorStop(0.6, 'rgba(255,255,255,.55)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false })); s.add(m); puffs.push(S.prop(m)); }
  S.smoke = (t, x, y, z, color, size = 0.3, n = 9, rise = 0.9) => { for (let i = 0; i < n; i++) { const m = puffs[i], p = (t * 0.55 + i / n) % 1; m.visible = true; m.position.set(x + Math.sin(i * 7 + t * 2) * 0.12 * p, y + p * rise, z + Math.cos(i * 3) * 0.06); m.scale.setScalar(size * (0.45 + p)); m.material.color.set(color); m.material.opacity = Math.min(1, (1 - p) * 1.1); } };
  const conf = []; const r = rng(5); for (let i = 0; i < 90; i++) { const m = plane(s, 0.05, 0.085, new THREE.MeshBasicMaterial({ color: ['#ffd23f', '#ff5d8f', '#4cc9f0', '#80ed99', '#c77dff'][i % 5], side: THREE.DoubleSide }), 0, 0, 0); m.userData.p = [r() * 3 - 1.5, r(), r() * 1.6 - 0.6, r() * 6]; conf.push(S.prop(m)); }
  S.confetti = (t) => { for (const m of conf) { const [x, q, z, a] = m.userData.p; m.visible = true; m.position.set(0.35 + x + Math.sin(t * 3 + a) * 0.08, 3.1 - ((t * 0.9 + q * 2.4) % 2.6), z); m.rotation.set(t * 5 + a, t * 3 + a, a); } };
  S.lampL = lampL;
  S.day = () => { S.mood(['#fff6e8', '#a7715a', 1.6, '#fff0cc', 1.9]); S.sky('day'); lampL.intensity = 1.2; S.key.position.set(-2.8, 4.8, 3.4); };
  S.gold = () => { S.mood(['#fff0d4', '#b06a45', 1.55, '#ffc26c', 2.4]); S.sky('gold'); lampL.intensity = 2; S.key.position.set(3.2, 3.8, 2.8); };
  S.night = () => { S.mood(['#8f9ce0', '#46283c', 0.95, '#b8c6ff', 0.75]); S.sky('night'); lampL.intensity = 4.5; S.key.position.set(-1.6, 5, 3.2); };
  return S;
}

// ---------- 4. porter's lobby
export function lobby() {
  const S = stage('#140f1c'); const s = S.scene;
  const brass = std('#d9a24c', { metal: 0.5, rough: 0.35 });
  plane(s, 10, 9, std('#ffffff', { map: checkTex('#d9c7a6', '#2f4a4a', 8, [2.4, 2.1]), rough: 0.35 }), 0, 0, 1.5, { rx: -Math.PI / 2 });
  const wallM = std('#ffffff', { map: paperTex('#7c3346', '#e0a36b', [3.6, 2.4]) }), wain = std('#ffffff', { map: woodTex('#6c3d29', '#311a12', '#b0754a', 24, 15, [2, 1]) });
  box(s, 9, 4.4, 0.2, wallM, 0, 2.2, -2.05); box(s, 9, 1.2, 0.08, wain, 0, 0.6, -1.92); box(s, 9, 0.09, 0.13, brass, 0, 1.23, -1.9); box(s, 9, 0.18, 0.3, '#f0d3a0', 0, 4.1, -1.9);
  for (const sg of [-1, 1]) box(s, 0.2, 4.4, 6, wallM, sg * 3.5, 2.2, 1);
  // key rack
  const rack = group(s, -0.95, 2.28, -1.9); rbox(rack, 1.15, 0.85, 0.07, 0.04, wain, 0, 0, 0, true);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -0.43 + i * 0.172, y = 0.24 - j * 0.25; ball(rack, 0.016, brass, x, y + 0.06, 0.06); if ((i * 3 + j) % 7 !== 2) { mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 18), brass, rack, x, y + 0.015, 0.065); box(rack, 0.012, 0.09, 0.012, brass, x, y - 0.055, 0.065); box(rack, 0.035, 0.012, 0.012, brass, x + 0.015, y - 0.09, 0.065); } }
  const clk = clockFace(0.27); clk.mesh.position.set(0.12, 2.86, -1.92); s.add(clk.mesh); mesh(new THREE.TorusGeometry(0.28, 0.04, 12, 48), brass, s, 0.12, 2.86, -1.92); S.clock = clk.set;
  const board = dayBoard(0.86, 0.29); board.mesh.position.set(0.12, 2.23, -1.9); s.add(board.mesh); rbox(s, 0.95, 0.37, 0.05, 0.03, brass, 0.12, 2.23, -1.94, true); S.board = board.set;
  // lift doors on the right
  const lift = group(s, 1.62, 0, -1.9); const dm = std('#d3a04a', { metal: 0.45, rough: 0.4, emissive: '#231606' });
  const dl = [-1, 1].map(sg => rbox(lift, 0.55, 2.25, 0.06, 0.02, dm, sg * 0.28, 1.13, 0.05, true)); for (const [w, h, x, y] of [[0.12, 2.44, -0.64, 1.22], [0.12, 2.44, 0.64, 1.22], [1.42, 0.15, 0, 2.38]]) rbox(lift, w, h, 0.18, 0.02, brass, x, y, 0.07, true);
  plane(lift, 1.14, 2.28, std('#b4764a', { emissive: '#7a4c28' }), 0, 1.14, 0.0);
  S.doors = (o) => { dl[0].position.x = -0.28 - 0.52 * o; dl[1].position.x = 0.28 + 0.52 * o; };
  // porter's desk
  const desk = group(s, -0.3, 0, -0.35); const dw = std('#ffffff', { map: woodTex('#8b4a2c', '#431f12', '#cf8a55', 9, 40), rough: 0.45 });
  box(desk, 1.75, 0.88, 0.6, dw, 0, 0.44, 0); for (const x of [-0.58, 0, 0.58]) { const f = box(desk, 0.46, 0.6, 0.02, '#4a2416', x, 0.45, 0.305); box(desk, 0.4, 0.54, 0.025, dw, x, 0.45, 0.31); }
  const tp = rbox(desk, 1.92, 0.08, 0.72, 0.025, std('#e3b06a', { rough: 0.35 }), 0, 0.92, 0, true);
  const lampg = group(desk, -0.66, 0.96, -0.08); cyl(lampg, 0.13, 0.15, 0.035, brass, 0, 0.015, 0); cyl(lampg, 0.016, 0.016, 0.34, brass, 0, 0.19, 0); const shade = mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.15, 32), toon('#1f8f63', { lift: 0.35 }), lampg, 0, 0.4, 0.02); outline(shade, 0.012); ball(lampg, 0.075, glow('#fff0b8', 1.9), 0, 0.325, 0.02, [1.5, 0.55, 1.5]); halo(lampg, 0, 0.32, 0.12, 0.85, '#ffd27a', 0.45); const lampL = S.light('#ffc973', 1.1, -0.15, 0.22, 0.5, lampg, 3);
  const book = S.prop(group(desk, 0.08, 0.975, 0.1)); const bt = tex(512, 340, (g) => { g.fillStyle = '#fff2d2'; g.fillRect(0, 0, 512, 340); g.strokeStyle = '#a58a6a'; g.lineWidth = 3; for (let y = 60; y < 330; y += 36) { g.beginPath(); g.moveTo(22, y); g.lineTo(232, y); g.moveTo(280, y); g.lineTo(490, y); g.stroke(); } g.strokeStyle = '#243a78'; g.lineWidth = 4; const r = rng(3); for (let y = 52; y < 330; y += 36) for (const x of [40, 296]) { g.beginPath(); g.moveTo(x, y); for (let i = 1; i < 14; i++) g.lineTo(x + i * 11, y - r() * 15); g.stroke(); } g.fillStyle = '#7a5a40'; g.fillRect(253, 0, 7, 340); });
  const bc = rbox(book, 0.76, 0.04, 0.52, 0.015, std('#8c2f3a'), 0, 0, 0, true); plane(book, 0.7, 0.46, new THREE.MeshStandardMaterial({ map: bt, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.15 }), 0, 0.025, 0, { rx: -Math.PI / 2 }); S.book = book;
  const soup = S.prop(group(desk, 0.28, 0.96, 0.08)); const pm = toon('#d8453c'); outline(cyl(soup, 0.17, 0.15, 0.19, pm, 0, 0.1, 0), 0.013); outline(cyl(soup, 0.185, 0.185, 0.03, toon('#f2a640'), 0, 0.2, 0), 0.01); for (const sg of [-1, 1]) outline(mesh(new THREE.TorusGeometry(0.045, 0.015, 8, 20), pm, soup, sg * 0.19, 0.14, 0), 0.007); S.soup = soup;
  const nt = tex(512, 384, (g) => { g.fillStyle = '#fffbea'; g.fillRect(0, 0, 512, 384); text(g, 'for Otto', 256, 92, 70, '#40304a'); sig(g, 118, 190, 0.92, '#c32f55', 9); text(g, '♥', 434, 296, 70, '#c32f55'); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 374); });
  const note = S.prop(group(desk, 0.66, 1.075, 0.22)); const nm = plane(note, 0.32, 0.24, new THREE.MeshStandardMaterial({ map: nt, emissive: '#ffffff', emissiveMap: nt, emissiveIntensity: 0.28, side: THREE.DoubleSide }), 0, 0, 0); note.rotation.set(-0.14, -0.2, 0.03); S.note = note;
  const held = S.prop(group(s)); outline(cyl(held, 0.17, 0.1, 0.12, toon('#d8453c'), 0, 0, 0), 0.012); cyl(held, 0.155, 0.155, 0.012, std('#f4a73b', { emissive: '#5a3208' }), 0, 0.062, 0); S.bowl = held;
  const steams = []; for (let i = 0; i < 10; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(64, 64, (g) => { const k = g.createRadialGradient(32, 32, 2, 32, 32, 31); k.addColorStop(0, 'rgba(255,255,255,.9)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false })); s.add(m); steams.push(S.prop(m)); }
  S.steam = (t, x, y, z) => steams.forEach((m, i) => { const p = (t * 0.6 + i / 10) % 1; m.visible = true; m.position.set(x + Math.sin(i * 5 + t * 3) * 0.07 * (0.4 + p), y + p * 0.55, z); m.scale.setScalar(0.1 + p * 0.17); m.material.opacity = Math.sin(p * Math.PI) * 0.55; });
  const hearts = []; for (let i = 0; i < 7; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g) => { g.font = '100px OS'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('♥', 64, 68); g.fillStyle = '#ff6b8e'; g.fillText('♥', 64, 68); }), transparent: true, depthWrite: false })); s.add(m); hearts.push(S.prop(m)); }
  S.hearts = (t, x, y, z) => hearts.forEach((m, i) => { const p = (t * 0.45 + i / 7) % 1; m.visible = true; m.position.set(x + Math.sin(i * 2.7) * 0.5 + Math.sin(t * 2 + i) * 0.04, y + p * 0.65, z); m.scale.setScalar(0.1 * Math.sin(p * Math.PI) + 0.03); });
  pot(s, -2.45, -1.5, 1.5, 23); sconce(S, s, -2.05, 2.5, -1.9); sconce(S, s, 2.65, 2.5, -1.9);
  S.warm = () => { S.mood(['#ffeedd', '#603644', 1.3, '#ffdfb0', 1.55]); lampL.intensity = 1.1; };
  S.cold = () => { S.mood(['#6e86dc', '#251a3c', 0.85, '#9fbcff', 0.95]); lampL.intensity = 2.0; };
  return S;
}

// hand lettering: NINA with both N's written backwards
export function sig(g, x, y, k, color, w = 8, mirrored = true) {
  g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  const P = (a) => { g.beginPath(); g.moveTo(...a[0]); for (let i = 1; i < a.length; i++) g.quadraticCurveTo((a[i - 1][0] + a[i][0]) / 2 + (i % 2 ? 4 : -3), (a[i - 1][1] + a[i][1]) / 2 + 2, ...a[i]); g.stroke(); };
  const N = (ox) => { g.save(); g.translate(ox + 36, 0); if (mirrored) g.scale(-1, 1); P([[-34, 90], [-30, 2]]); P([[-30, 4], [32, 88]]); P([[32, 90], [36, -4]]); g.restore(); };
  N(0); P([[104, 6], [96, 90]]); N(128); P([[224, 90], [260, 2], [294, 92]]); P([[240, 58], [282, 55]]);
  P([[-6, 120], [120, 108], [320, 112]]); g.restore();
}

// ---------- 5. the visitor book, from above
export function ledger() {
  const S = stage('#1a1018'); const s = S.scene;
  plane(s, 12, 12, std('#ffffff', { map: woodTex('#5e3220', '#2b140c', '#93593a', 12, 51, [2, 2]), rough: 0.55 }), 0, -0.1, 0, { rx: -Math.PI / 2 });
  rbox(s, 3.3, 0.09, 3.7, 0.03, std('#8c2f3a'), 0, -0.05, 0.05, true).rotation.set(0, 0, 0);
  const cover = s.children[s.children.length - 1]; cover.geometry.dispose(); cover.geometry = new THREE.BoxGeometry(3.25, 0.08, 3.65);
  const W = 1536, H = 1728; const c = canvas(W, H), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; let last = '';
  const rows = [['TUE 8', 'soup'], ['TUE 15', 'driving test'], ['FRI 18', 'dentist'], ['TUE 22', 'rent'], ['SAT 26', 'slideshow']];
  S.page = (reveal = 5, circle = 0) => { const k = Math.round(reveal * 12) + ':' + Math.round(circle * 40); if (k === last) return; last = k; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#fff3d4'); gr.addColorStop(0.5, '#e9d4aa'); gr.addColorStop(0.53, '#fff6dc'); gr.addColorStop(1, '#f7e7c2'); g.fillStyle = gr; g.fillRect(0, 0, W, H); speckle(g, W, H, 5000, 12, 0.045);
    text(g, 'VISITOR BOOK', W / 2, 150, 104, '#5b2a30'); g.fillStyle = '#5b2a30'; g.fillRect(300, 232, W - 600, 8); text(g, 'DAY', 380, 320, 52, '#8a6a58'); text(g, 'SIGNED', 960, 320, 52, '#8a6a58');
    rows.forEach(([d, why], i) => { const y = 400 + i * 245; g.strokeStyle = '#b79c78'; g.lineWidth = 4; g.beginPath(); g.moveTo(220, y + 190); g.lineTo(W - 220, y + 190); g.stroke(); text(g, d, 390, y + 90, 78, '#33263c'); text(g, why, 390, y + 156, 40, '#8a6a58'); const p = sat(reveal - i); if (p > 0) { g.save(); g.beginPath(); g.rect(700, y - 20, 620 * p, 230); g.clip(); sig(g, 790 + (i % 2) * 30, y + 38 + (i % 3) * 4, 1.28, '#1d3484', 10); g.restore(); } });
    if (circle > 0) for (const [rx, ry, d] of [[836, 600 - 0, 0], [1000, 600, 0.45]]) { const q = sat((circle - d) / 0.5); if (q <= 0) continue; const i = 0; const y = 400 + 1 * 245; g.strokeStyle = '#e01f33'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.ellipse(rx + 30, y + 100, 66, 90, -0.14, -2, -2 + 6.7 * q); g.stroke(); }
    t.needsUpdate = true; };
  S.page();
  const pg = plane(s, 3.1, 3.49, new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12, roughness: 0.9 }), 0, 0.0, 0.05, { rx: -Math.PI / 2 });
  // canvas pixel -> world on the page
  S.at = (px, py) => V((px / W - 0.5) * 3.1, 0.02, 0.05 + (py / H - 0.5) * 3.49);
  const blk = new THREE.MeshBasicMaterial({ color: '#17131e' }); const finger = S.prop(group(s)); mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 10), blk, finger, 0.62, 0.35, 0.9).rotation.set(0.95, 0, -0.62); ball(finger, 0.095, blk, 0, 0.06, 0); S.finger = finger;
  S.light('#ffc87a', 5, -1.2, 1.4, -0.9, s, 5); S.light('#7f9cff', 2.2, 1.9, 1.2, 1.4, s, 5);
  S.mood(['#c8c0e8', '#30202c', 1.05, '#ffdcb0', 1.15]); S.key.position.set(-2, 5, 1);
  return S;
}

// ---------- 6. cut-away building: days stacked as floors
export function cutaway(kind) {
  const S = stage('#141230'); const s = S.scene;
  const H = 2.6;
  const specs = kind === 'reveal' ? [['WEDNESDAY', 'wed'], ['TUESDAY', 'soup'], ['TUESDAY', 'drive'], ['TUESDAY', 'plants']] : [['MONDAY', 'mon'], ['TUESDAY', kind === 'test' ? 'drive' : 'stir'], ['WEDNESDAY', 'wed']];
  const col = { mon: '#33406e', stir: '#5a2f66', drive: kind === 'test' ? '#5a2f66' : '#58b7e6', wed: '#f6c58d', soup: '#a8475c', plants: '#3f9a8c' };
  const slabM = std('#e9ba6a', { rough: 0.55, emissive: '#2a1a05' });
  const slab = (y) => { const m = box(s, 5.3, 0.3, 1.9, slabM, 0, y, -0.3); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: INK }))); };
  const floors = [];
  specs.forEach(([day, what], i) => {
    const y = i * H; slab(y - 0.15); const f = group(s, 0, y, 0); floors.push(f);
    const wm = std('#ffffff', { map: paperTex(col[what], '#ffffff', [2.4, 1.4]) });
    box(s, 3.6, H - 0.3, 0.12, wm, 0.65, y + (H - 0.3) / 2, -1.2); box(s, 0.14, H - 0.3, 1.8, '#c98d54', 2.52, y + (H - 0.3) / 2, -0.3);
    plane(s, 3.6, 1.8, std('#ffffff', { map: woodTex(what === 'wed' ? '#c28a58' : '#6a4048', '#35202c', '#d9a676', 14, 60 + i) }), 0.65, y + 0.003, -0.3, { rx: -Math.PI / 2 });
    const lt = tex(640, 128, (g) => { rr(g, 4, 4, 632, 120, 20, '#fff0cc', INK, 8); text(g, day, 320, 68, 70, INK); });
    plane(s, 1.4, 0.28, flat(lt, { transparent: true }), 0.65, y - 0.15, 0.665);
    sconce(S, s, 2.02, y + 1.72, -1.14, what === 'stir' ? '#d48cff' : '#ffc56e', what === 'wed' ? 2.4 : 2.0);
    if (what === 'wed') { plane(f, 0.9, 0.9, glow('#bfe8ff', 1.1), -0.05, 1.35, -1.13); for (const [w, h, x, yy] of [[1.0, 0.07, -0.05, 1.82], [1.0, 0.07, -0.05, 0.88], [0.06, 0.95, -0.52, 1.35], [0.06, 0.95, 0.42, 1.35], [0.05, 0.9, -0.05, 1.35]]) box(f, w, h, 0.06, '#fff4dd', x, yy, -1.1); pot(f, 1.65, -0.7, 0.9, 3); }
    if (what === 'mon') { box(f, 0.9, 1.75, 0.08, '#8c4636', 0.1, 0.9, -1.1); pot(f, 1.55, -0.7, 1.0, 13); }
    if (what === 'stir' || what === 'soup') { box(f, 1.15, 0.8, 0.6, '#3c6d78', 1.25, 0.4, -0.78); box(f, 1.2, 0.07, 0.66, '#f4dcae', 1.25, 0.84, -0.78); const p = group(f, 1.05, 0.88, -0.65); outline(cyl(p, 0.2, 0.17, 0.22, toon('#d8453c'), 0, 0.11, 0), 0.016); halo(p, 0, 0.3, 0.1, 0.7, '#ffb36b', 0.35); }
    if (what === 'drive') { const c = group(f, 0.8, 0, -0.35); const red = toon('#e0453a'); outline(rbox(c, 1.75, 0.5, 0.8, 0.14, red, 0, 0.47, 0), 0.02); for (const [x, h] of [[-0.68, 0.62], [0.52, 0.62]]) outline(box(c, 0.08, h, 0.08, red, x, 0.98, 0.36), 0.014); outline(rbox(c, 1.34, 0.1, 0.8, 0.04, red, -0.08, 1.88, 0), 0.016); for (const x of [-0.58, 0.58]) { const w = cyl(c, 0.23, 0.23, 0.18, toon('#25202c'), x, 0.23, 0.38); w.rotation.x = Math.PI / 2; outline(w, 0.016); const hb = cyl(c, 0.1, 0.1, 0.2, toon('#d9dde6'), x, 0.23, 0.39); hb.rotation.x = Math.PI / 2; } const lt2 = tex(128, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); text(g, 'L', 66, 70, 108, '#d8232f'); }); plane(c, 0.24, 0.24, flat(lt2), 0.0, 0.5, 0.47); }
    if (what === 'plants') { pot(f, 1.5, -0.65, 1.45, 31); pot(f, 0.0, -0.9, 1.05, 37); flower(f, 1.9, 0.5, -0.5, '#ffcf3a'); flower(f, 0.35, 0.35, -0.6, '#ff6f91'); }
  });
  const top = specs.length * H; slab(top - 0.15); const roof = box(s, 5.6, 0.25, 2.1, '#6a3552', 0, top + 0.12, -0.3);
  // shaft
  const shaftH = specs.length * H + 0.4;
  box(s, 1.42, shaftH, 0.1, '#1c1730', -1.92, shaftH / 2 - 0.3, -1.1); for (const x of [-2.62, -1.2]) box(s, 0.16, shaftH, 1.7, '#c98d54', x, shaftH / 2 - 0.3, -0.35);
  for (let i = 0; i < specs.length * 7; i++) box(s, 1.3, 0.035, 0.05, '#4c3d66', -1.92, i * H / 7, -1.02);
  const cab = group(s, -1.92, 0, -0.35); const br = std('#f0bd5e', { metal: 0.45, rough: 0.35, emissive: '#4a2c08' });
  box(cab, 1.18, 0.09, 1.0, br, 0, 0.05, 0); box(cab, 1.18, 0.12, 1.0, br, 0, 2.15, 0); box(cab, 1.1, 2.1, 0.06, std('#d98f52', { emissive: '#6a3e18' }), 0, 1.1, -0.47); for (const x of [-0.56, 0.56]) { const m = box(cab, 0.07, 2.1, 0.07, br, x, 1.1, 0.46); outline(m, 0.0); } halo(cab, 0, 1.4, 0.3, 2.2, '#ffd28a', 0.28);
  const cable = box(s, 0.04, 14, 0.04, '#0d0a16', -1.92, 0, -0.35);
  S.light('#ffd79a', 3.5, 0, 1.6, 0.5, cab, 3.2);
  S.cab = (y) => { cab.position.y = y; cable.position.y = y + 2.2 + 7; };
  // night city behind
  const sky = tex(512, 1024, (g) => { const k = g.createLinearGradient(0, 0, 0, 1024); k.addColorStop(0, '#0d0f2e'); k.addColorStop(1, '#44316a'); g.fillStyle = k; g.fillRect(0, 0, 512, 1024); const r = rng(77); g.fillStyle = '#fff2c8'; for (let i = 0; i < 240; i++) g.fillRect(r() * 512, r() * 1024, 2, 2); });
  plane(s, 26, 40, new THREE.MeshBasicMaterial({ map: sky, fog: false }), 0, 4, -6);
  S.floor = (i) => floors[i]; S.H = H; S.floors = floors;
  S.mood(['#d9d4ff', '#5a3850', 1.2, '#ffe0c0', 1.2]); S.key.position.set(-3, 11, 9); S.key.target.position.set(0, 4, 0); const k = S.key.shadow.camera; k.left = -6; k.right = 6; k.top = 9; k.bottom = -9; k.far = 30; S.key.shadow.mapSize.set(1536, 1536);
  return S;
}

// ---------- 7. dentist
export function dentist() {
  const S = stage('#182a36'); const s = S.scene;
  plane(s, 9, 8, std('#ffffff', { map: checkTex('#dfeef0', '#9cc6cc', 8, [2.2, 2]), rough: 0.35 }), 0, 0, 1.2, { rx: -Math.PI / 2 });
  box(s, 8, 4.4, 0.2, std('#ffffff', { map: checkTex('#d6f0ee', '#c3e6e6', 8, [4, 2.2], 'rgba(70,110,120,.45)'), rough: 0.35 }), 0, 2.2, -1.9);
  box(s, 8, 0.12, 0.08, '#3f9ab0', 0, 1.35, -1.76);
  const poster = tex(384, 480, (g) => { rr(g, 6, 6, 372, 468, 24, '#fff7e0', INK, 10); g.beginPath(); g.moveTo(100, 130); g.bezierCurveTo(60, 190, 110, 360, 140, 370); g.bezierCurveTo(160, 370, 165, 280, 192, 280); g.bezierCurveTo(220, 280, 224, 370, 244, 370); g.bezierCurveTo(274, 360, 324, 190, 284, 130); g.bezierCurveTo(250, 90, 220, 130, 192, 124); g.bezierCurveTo(164, 130, 134, 90, 100, 130); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 10; g.stroke(); g.fillStyle = INK; for (const x of [155, 229]) { g.beginPath(); g.arc(x, 188, 10, 0, 7); g.fill(); } g.beginPath(); g.arc(192, 212, 30, 0.2, 2.95); g.stroke(); text(g, 'SMILE!', 192, 428, 62, '#2f87a8'); });
  plane(s, 0.82, 1.02, flat(poster, { transparent: true }), -0.98, 2.4, -1.77);
  const teal = toon('#3fb4b8'), steel = std('#c9d6e0', { metal: 0.5, rough: 0.3 });
  const chair = group(s, 0.38, 0, -0.25); outline(cyl(chair, 0.34, 0.44, 0.1, toon('#6d8794'), 0, 0.05, 0), 0.014); cyl(chair, 0.1, 0.12, 0.34, steel, 0, 0.25, 0); outline(rbox(chair, 0.82, 0.16, 0.7, 0.07, teal, 0, 0.47, 0.02), 0.015); const bk = rbox(chair, 0.76, 1.15, 0.15, 0.07, teal, 0, 1.08, -0.38); bk.rotation.x = -0.2; outline(bk, 0.015); const hr = rbox(chair, 0.42, 0.24, 0.15, 0.07, teal, 0, 1.82, -0.52); hr.rotation.x = -0.2; outline(hr, 0.015); const fr = rbox(chair, 0.66, 0.11, 0.46, 0.05, teal, 0, 0.34, 0.56); fr.rotation.x = 0.36; outline(fr, 0.014); for (const x of [-0.47, 0.47]) outline(rbox(chair, 0.11, 0.09, 0.55, 0.035, toon('#2a8890'), x, 0.76, 0.02), 0.011);
  tube(s, [[1.35, 0.0, -1.3], [1.35, 2.5, -1.3], [0.9, 2.8, -0.85], [0.66, 2.38, -0.4]], 0.04, steel); const lampH = group(s, 0.64, 2.32, -0.37); const lh = cyl(lampH, 0.12, 0.25, 0.16, toon('#e6eef2'), 0, 0, 0); outline(lh, 0.013); ball(lampH, 0.1, glow('#fffbe0', 2), 0, -0.07, 0, [1.7, 0.4, 1.7]); halo(lampH, 0, -0.1, 0.1, 1.2, '#fff4c8', 0.38); S.light('#fff4d4', 1.2, 0, -0.3, 0.3, lampH, 4);
  const tray = group(s, 1.2, 0, 0.2); cyl(tray, 0.025, 0.025, 0.95, steel, 0, 0.48, 0); outline(rbox(tray, 0.5, 0.045, 0.34, 0.015, steel, 0, 0.97, 0), 0.01); for (let i = 0; i < 4; i++) cyl(tray, 0.012, 0.012, 0.24, steel, -0.15 + i * 0.1, 1.02, 0).rotation.x = Math.PI / 2; cyl(tray, 0.24, 0.28, 0.05, toon('#6d8794'), 0, 0.025, 0);
  const drill = S.prop(group(s)); mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 14), steel, drill, 0, 0, 0).rotation.z = Math.PI / 2; cyl(drill, 0.006, 0.014, 0.16, std('#8b96a8', { metal: 0.8, rough: 0.2 }), 0.22, 0, 0).rotation.z = -Math.PI / 2; outline(drill.children[0], 0.011); S.drill = drill;
  S.mood(['#e4f4fc', '#5f7f8a', 1.25, '#ffffff', 1.15]);
  return S;
}

// ---------- 8. the cousin's slideshow
export function slides() {
  const S = stage('#0d0a1c'); const s = S.scene;
  plane(s, 9, 8, std('#ffffff', { map: woodTex('#5d3a48', '#2a1826', '#8a5a66', 14, 71, [2, 2]) }), 0, 0, 1.2, { rx: -Math.PI / 2 });
  box(s, 8, 4.4, 0.2, std('#ffffff', { map: paperTex('#3a2f6a', '#8f7fd0', [3.6, 2.2]) }), 0, 2.2, -1.9);
  const c = canvas(768, 576), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let last = -1;
  S.slide = (n) => { if (n === last) return; last = n; const g = c.getContext('2d'); const bg = ['#8fd4f4', '#ffd7a0', '#bde8a8', '#f4b8cc'][n % 4]; g.fillStyle = bg; g.fillRect(0, 0, 768, 576); g.fillStyle = '#e8c27a'; g.fillRect(0, 410, 768, 166); const x = 250 + (n % 3) * 90; g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#c2573c';
    // a chair, photographed again and again
    g.fillRect(x, 230, 170, 30); g.strokeRect(x, 230, 170, 30); g.fillRect(x, 330, 200, 36); g.strokeRect(x, 330, 200, 36); for (const q of [10, 160]) { g.beginPath(); g.moveTo(x + q, 230); g.lineTo(x + q, 480); g.stroke(); } g.beginPath(); g.moveTo(x + 192, 366); g.lineTo(x + 192, 480); g.stroke();
    rr(g, 20, 20, 728, 108, 18, '#fffaf0', INK, 8); text(g, 'A CHAIR I SAW', 384, 77, 62, INK); text(g, 'slide ' + (412 + n) + ' of 900', 384, 535, 46, INK); t.needsUpdate = true; };
  S.slide(0); const scr = plane(s, 1.9, 1.43, new THREE.MeshBasicMaterial({ map: t }), 0.2, 2.2, -1.74); box(s, 2.04, 1.57, 0.05, '#f3eee2', 0.2, 2.2, -1.78); box(s, 2.2, 0.09, 0.12, '#2b2433', 0.2, 3.02, -1.74);
  S.light('#a6d8ff', 1.8, 0.2, 2.2, -0.7, s, 4.5); S.light('#ff9a6c', 2.2, -2.2, 1.6, 0.2, s, 4);
  const sofa = group(s, 0.6, 0, 0.1); const so = toon('#8a4a9c'); outline(rbox(sofa, 1.5, 0.34, 0.75, 0.12, so, 0, 0.27, 0), 0.016); outline(rbox(sofa, 1.5, 0.75, 0.2, 0.1, so, 0, 0.72, -0.42), 0.016); for (const x of [-0.85, 0.85]) outline(rbox(sofa, 0.26, 0.6, 0.8, 0.12, so, x, 0.4, 0), 0.016);
  const proj = group(s, -0.75, 0, 0.55); outline(cyl(proj, 0.24, 0.24, 0.05, toon('#8a5a3c'), 0, 0.68, 0), 0.012); cyl(proj, 0.03, 0.05, 0.68, '#5a3826', 0, 0.34, 0); outline(rbox(proj, 0.36, 0.2, 0.28, 0.05, toon('#c9ced8'), 0, 0.82, 0), 0.013); const lens = cyl(proj, 0.065, 0.065, 0.12, glow('#e8f6ff', 1.8), 0.1, 0.84, -0.18); lens.rotation.x = Math.PI / 2; for (const x of [-0.08, 0.11]) outline(mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 28), toon('#4a4458'), proj, x, 1.02, 0.02), 0.008);
  const from = V(-0.65, 0.86, 0.36), to = V(0.2, 2.2, -1.72); const d = V().subVectors(to, from); const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.05, d.length(), 32, 1, true), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.042, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide })); cone.position.copy(from).addScaledVector(d, 0.5); cone.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); s.add(cone);
  S.mood(['#9a8fe0', '#2a1a30', 1.05, '#c8d8ff', 0.85]);
  return S;
}
