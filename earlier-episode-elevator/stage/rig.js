import { THREE, INK, canvas, mesh, std, toon, outline, outlineMat, stick, group, V, blob, rng, box, cyl, ball, sat } from './lib.js';

const R = 0.35, HY = 1.52;
export const CAST = {
  nina: { coat: '#1f9e94', shade: '#12665f', hair: '#3a2038', accent: '#ffc531', badge: 'N' },
  other: { coat: '#1f9e94', shade: '#12665f', hair: '#3a2038', accent: '#ffc531', badge: 'И' },
  otto: { coat: '#2c3f73', shade: '#1a2748', hair: '#eeeae2', accent: '#e8b04a' },
  cousin: { coat: '#e8702a', shade: '#a8451a', hair: '#8a4a22', accent: '#fff1d0' },
  dentist: { coat: '#f1f6f8', shade: '#b8ccd6', hair: '#33313c', accent: '#7fd0d8' }
};

function shell(radius, thetaMax, o = {}) {
  const A = 144, T = 24, pos = [], nor = [], idx = [], edge = [];
  for (let i = 0; i <= A; i++) {
    const a = -Math.PI + 2 * Math.PI * i / A, tm = thetaMax(a);
    for (let j = 0; j <= T; j++) {
      const th = tm * j / T, r = radius * (1 + (o.flare || 0) * Math.max(0, th - 1.55));
      const x = Math.sin(th) * Math.sin(a), y = Math.cos(th), z = Math.sin(th) * Math.cos(a);
      pos.push(x * r, y * r, z * r); nor.push(x, y, z);
      if (j === T) edge.push(V(x * r, y * r, z * r));
    }
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < T; j++) { const p = i * (T + 1) + j, q = p + T + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx);
  edge.pop();
  return { g, edge };
}
function hairShell(head, color, thetaMax, o = {}) {
  const { g, edge } = shell(o.r || R * 1.075, thetaMax, o);
  const m = mesh(g, toon(color, { side: THREE.DoubleSide, lift: 0.14 }), head); outline(m, 0.016);
  const c = new THREE.CatmullRomCurve3(edge, true, 'catmullrom', 0.1);
  mesh(new THREE.TubeGeometry(c, 420, 0.010, 6, true), outlineMat(0), head, 0, 0, 0, false).material = new THREE.MeshBasicMaterial({ color: INK });
  return m;
}
const d2r = (d) => d * Math.PI / 180;
const ninaLine = (a) => {
  const x = Math.abs(a) * 180 / Math.PI;
  if (x < 56) { const s = ((a * 180 / Math.PI + 200) % 26) / 26; return d2r(47 + s * 14 + (a > 0.1 ? x * 0.12 : 0)); }
  if (x < 74) return d2r(60 + (x - 56) / 18 * 72);
  return d2r(133);
};

function drawFace(g, o, who) {
  const W = 600, H = 520, cx = 300; g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK;
  const m = o.mood || 'calm', lx = (o.lx || 0) * 16, ly = (o.ly || 0) * 12, ey = 268;
  const line = (pts, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  const el = (x, y, a, b, fill, lw) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } g.fillStyle = INK; };
  if (o.blush ?? (who === 'nina' || who === 'other' || who === 'cousin')) { g.globalAlpha = 0.55; for (const s of [-1, 1]) el(cx + s * 136, 322, 30, 17, '#ff9d9a'); g.globalAlpha = 1; }
  for (const s of [-1, 1]) {
    const x = cx + s * 78;
    const blink = o.blink || (m === 'laugh');
    if (m === 'disgust' && !o.blink) { line([[x - s * 25, ey - 18], [x + s * 18, ey], [x - s * 25, ey + 16]], 11); }
    else if (blink || (o.wink && s === 1)) { line([[x - 27, ey + 6], [x, ey - 20], [x + 27, ey + 6]], 11); }
    else if (m === 'surprise' || m === 'panic') { el(x, ey, 36, 40, '#fff', 8); el(x + lx * 0.7, ey + ly * 0.7, m === 'panic' ? 10 : 15, m === 'panic' ? 12 : 18, INK); el(x + lx * .7 - 4, ey + ly * .7 - 6, 4, 4, '#fff'); }
    else if (m === 'smug' || m === 'deadpan' || m === 'evil') {
      g.save(); g.beginPath(); g.rect(x - 60, ey - (m === 'evil' ? 4 + s * 0 : 2) , 120, 70); g.clip(); el(x + lx, ey + ly * 0.4, 21, 24, INK); g.restore();
      const tilt = m === 'evil' ? 9 : 0; line([[x - 30, ey - 3 - s * -tilt * -1], [x + 30, ey - 3 + s * -tilt * -1]], 10);
      if (m !== 'deadpan') el(x + lx - 5, ey + 7, 4, 4, '#fff');
    } else { el(x + lx, ey + ly, 20, 27, INK); el(x + lx - 6, ey + ly - 9, 6.5, 7, '#fff'); if (who !== 'otto' && who !== 'dentist') line([[x + s * 18 + lx, ey - 15 + ly], [x + s * 34 + lx, ey - 27 + ly]], 7); }
    // brows: inner end offset, outer end offset, lift
    const B = { calm: [0, 0, 0], smile: [-4, 0, -6], grin: [-4, 2, -8], laugh: [-6, 0, -10], surprise: [-4, 0, -34], panic: [-22, 4, -24], disgust: [14, -8, -4], smug: [6, -10, -2], deadpan: [4, 4, 10], frown: [-16, 6, -6], angry: [20, -12, 0], evil: [22, -18, -2], think: [0, 0, -4] }[m] || [0, 0, 0];
    const lift = B[2] + (m === 'think' && s === 1 ? -20 : 0);
    line([[x - s * 30, ey - 54 + B[0] + lift], [x, ey - 66 + (B[0] + B[1]) / 2 + lift], [x + s * 32, ey - 54 + B[1] + lift]], who === 'otto' ? 17 : 11);
  }
  const my = 356;
  const open = (w, h, teeth) => { g.beginPath(); g.moveTo(cx - w, my - 8); g.quadraticCurveTo(cx, my + 2, cx + w, my - 8); g.quadraticCurveTo(cx + w * 0.7, my + h, cx, my + h); g.quadraticCurveTo(cx - w * 0.7, my + h, cx - w, my - 8); g.closePath(); g.fillStyle = '#6c1f31'; g.fill(); g.save(); g.clip(); if (teeth) { g.fillStyle = '#fff'; g.fillRect(cx - w, my - 14, w * 2, 22); } el(cx, my + h, w * 0.62, h * 0.42, '#ef7078'); g.restore(); g.lineWidth = 9; g.stroke(); g.fillStyle = INK; };
  if (who === 'dentist') {
    g.fillStyle = '#9fdce4'; g.beginPath(); g.roundRect(cx - 120, 318, 240, 96, 34); g.fill(); g.lineWidth = 9; g.stroke(); line([[cx - 80, 352], [cx + 80, 352]], 5); line([[cx - 120, 330], [cx - 230, 280]], 6); line([[cx + 120, 330], [cx + 230, 280]], 6);
  } else if (o.talk > 0.06) open(30 + o.talk * 10, 12 + o.talk * 42, false);
  else if (m === 'grin') open(66, 52, true);
  else if (m === 'laugh') open(58, 64, true);
  else if (m === 'evil') { g.beginPath(); g.moveTo(cx - 104, my - 34); g.quadraticCurveTo(cx, my + 8, cx + 104, my - 34); g.quadraticCurveTo(cx + 64, my + 48, cx, my + 50); g.quadraticCurveTo(cx - 64, my + 48, cx - 104, my - 34); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.stroke(); line([[cx - 76, my + 4], [cx, my + 24], [cx + 76, my + 4]], 4); for (const d of [-42, 0, 42]) line([[cx + d, my - 8], [cx + d, my + 42]], 3); }
  else if (m === 'surprise') { el(cx, my + 12, 24, 31, '#6c1f31', 9); }
  else if (m === 'panic') { g.beginPath(); g.moveTo(cx - 48, my + 20); for (let i = 1; i <= 6; i++) g.lineTo(cx - 48 + i * 16, my + (i % 2 ? 0 : 20)); g.lineWidth = 9; g.stroke(); }
  else if (m === 'disgust') line([[cx - 46, my + 16], [cx - 14, my - 10], [cx + 8, my + 12], [cx + 46, my - 4]], 10);
  else if (m === 'smile') line([[cx - 40, my - 4], [cx, my + 28], [cx + 40, my - 4]], 10);
  else if (m === 'smug') line([[cx - 34, my + 8], [cx + 8, my + 22], [cx + 46, my - 10]], 10);
  else if (m === 'frown' || m === 'angry') line([[cx - 34, my + 18], [cx, my - 6], [cx + 34, my + 18]], 10);
  else if (m === 'deadpan') line([[cx - 30, my + 6], [cx + 30, my + 6]], 10);
  else if (m === 'think') line([[cx + 4, my + 8], [cx + 26, my], [cx + 46, my + 8]], 10);
  else line([[cx - 22, my + 2], [cx, my + 12], [cx + 22, my + 2]], 10);
  if (who === 'otto') {
    g.fillStyle = '#f4f1ea'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, 322); g.bezierCurveTo(cx + 50, 290, cx + 90, 360, cx + 156, 316); g.bezierCurveTo(cx + 140, 392, cx + 46, 388, cx, 352); g.bezierCurveTo(cx - 46, 388, cx - 140, 392, cx - 156, 316); g.bezierCurveTo(cx - 90, 360, cx - 50, 290, cx, 322); g.fill(); g.stroke(); g.fillStyle = INK;
    el(cx, 306, 18, 13, '#f2b9a8', 6);
  }
}

function coatTex(who) {
  const c = CAST[who];
  const t = new THREE.CanvasTexture(canvas(1024, 512, (g, W, H) => {
    const cx = 512; g.fillStyle = c.coat; g.fillRect(0, 0, W, H);
    g.strokeStyle = c.shade; g.lineWidth = 7; g.lineCap = 'round';
    const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    for (const x of [150, 874, 8, 1016]) L(x, 60, x, 470);
    L(cx, 60, cx, 500);
    const dot = (x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); };
    if (who === 'nina' || who === 'other') {
      g.strokeStyle = INK; g.lineWidth = 5; L(cx, 70, cx - 62, 125, cx - 18, 175, cx, 150); L(cx, 70, cx + 62, 125, cx + 18, 175, cx, 150);
      for (const y of [215, 285, 355]) dot(cx + 28, y, 13, c.accent);
      g.fillStyle = c.shade; g.fillRect(0, 392, W, 30); for (const x of [cx - 118, cx + 66]) { g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, 315, 54, 52); }
    } else if (who === 'otto') {
      g.fillStyle = '#f4efe4'; g.beginPath(); g.moveTo(cx - 55, 40); g.lineTo(cx + 55, 40); g.lineTo(cx, 170); g.fill();
      g.fillStyle = '#b5323c'; g.beginPath(); g.moveTo(cx - 36, 68); g.lineTo(cx, 85); g.lineTo(cx + 36, 68); g.lineTo(cx + 36, 108); g.lineTo(cx, 92); g.lineTo(cx - 36, 108); g.fill();
      for (const y of [195, 260, 325]) for (const x of [cx - 52, cx + 52]) dot(x, y, 14, c.accent);
      g.fillStyle = c.accent; g.fillRect(0, 400, W, 14);
    } else if (who === 'cousin') {
      g.strokeStyle = c.accent; g.lineWidth = 22; for (const y of [190, 270]) { g.beginPath(); for (let x = 0; x <= W; x += 64) g.lineTo(x, y + (x / 64 % 2 ? 28 : -12)); g.stroke(); }
    } else { g.strokeStyle = INK; g.lineWidth = 5; L(cx, 60, cx - 70, 150, cx - 8, 240); L(cx, 60, cx + 70, 150, cx + 8, 240); g.fillStyle = '#7fd0d8'; g.fillRect(cx + 70, 200, 50, 14); }
  }));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const POSE = {
  rest: [[0.33, 0.86, 0.02], [0.36, 0.64, 0.07]],
  wave: [[0.43, 1.12, 0.05], [0.55, 1.45, 0.12]],
  point: [[0.40, 0.98, 0.14], [0.64, 1.08, 0.30]],
  hold: [[0.35, 0.84, 0.16], [0.15, 0.90, 0.40]],
  phone: [[0.36, 0.86, 0.18], [0.17, 1.10, 0.42]],
  chin: [[0.34, 0.86, 0.24], [0.12, 1.17, 0.37]],
  cheer: [[0.47, 1.24, 0.02], [0.52, 1.66, 0.08]],
  fear: [[0.40, 0.96, 0.16], [0.36, 1.26, 0.34]],
  press: [[0.38, 1.00, 0.18], [0.44, 1.14, 0.50]],
  shrug: [[0.38, 0.88, 0.06], [0.62, 1.04, 0.14]],
  nose: [[0.38, 0.98, 0.26], [0.07, 1.42, 0.42]],
  hips: [[0.42, 0.86, 0.0], [0.24, 0.76, 0.14]],
  glass: [[0.34, 1.02, 0.18], [0.33, 1.36, 0.46]],
  clap: [[0.34, 0.88, 0.20], [0.05, 1.04, 0.40]]
};

export class Person extends THREE.Group {
  constructor(who, parent) {
    super(); this.who = who; const c = CAST[who]; if (parent) parent.add(this);
    this.shadowBlob = blob(this, 0, 0.02, 0.42, 0.5);
    this.upper = group(this);
    const black = new THREE.MeshBasicMaterial({ color: '#17131e' });
    const limb = () => { const m = mesh(new THREE.CylinderGeometry(0.024, 0.024, 1, 10), black, this); return m; };
    const joint = (r) => mesh(new THREE.SphereGeometry(r, 14, 10), black, this);
    this.legs = [-1, 1].map(s => ({ s, a: limb(), b: limb(), k: joint(0.024), f: joint(0.05) }));
    for (const l of this.legs) l.f.scale.set(1.35, 0.72, 1.9);
    this.arms = [-1, 1].map(s => { const o = { s, a: limb(), b: limb(), e: joint(0.024), h: joint(0.047) }; return o; });
    const prof = [[0.001, 0.50], [0.12, 0.51], [0.21, 0.555], [0.262, 0.66], [0.272, 0.80], [0.252, 0.95], [0.21, 1.07], [0.15, 1.16], [0.08, 1.21], [0.001, 1.225]];
    const pts = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(...p))).getPoints(48).map(p => new THREE.Vector2(Math.max(0.001, p.x), p.y));
    this.body = mesh(new THREE.LatheGeometry(pts, 56, -Math.PI, Math.PI * 2), toon('#ffffff', { map: coatTex(who), lift: 0.12 }), this.upper); outline(this.body, 0.017);
    this.head = group(this.upper, 0, HY, 0);
    const skull = mesh(new THREE.SphereGeometry(R, 64, 48), toon('#ece6dc', { lift: 0.06 }), this.head); outline(skull, 0.018);
    this.faceCanvas = canvas(600, 520); this.faceTex = new THREE.CanvasTexture(this.faceCanvas); this.faceTex.colorSpace = THREE.SRGBColorSpace; this.faceTex.anisotropy = 8;
    const fm = new THREE.MeshToonMaterial({ map: this.faceTex, transparent: true, depthWrite: false }); fm.emissive = new THREE.Color('#ffffff'); fm.emissiveMap = this.faceTex; fm.emissiveIntensity = 0.12;
    const a = d2r(75); mesh(new THREE.SphereGeometry(R * 1.006, 64, 48, Math.PI / 2 - a, 2 * a, d2r(25), d2r(130)), fm, this.head, 0, 0, 0, false);
    if (who === 'nina' || who === 'other') {
      hairShell(this.head, c.hair, ninaLine, { flare: 0.16 });
      const bun = ball(this.head, 0.14, toon(c.hair, { lift: 0.14 }), -0.2, 0.34, -0.1); outline(bun, 0.017);
      const clip = mesh(new THREE.CapsuleGeometry(0.028, 0.12, 6, 12), toon('#ff5d4a', { lift: 0.3 }), this.head, 0.23, 0.27, 0.22); clip.rotation.set(-0.5, 0.4, -0.85); outline(clip, 0.012);
      const scarf = mesh(new THREE.TorusGeometry(0.135, 0.056, 14, 40), toon(c.accent, { lift: 0.18 }), this.upper, 0, 1.175, 0.0); scarf.rotation.x = Math.PI / 2 + 0.08; outline(scarf, 0.014);
      const tail = mesh(new THREE.CapsuleGeometry(0.047, 0.2, 6, 12), toon(c.accent, { lift: 0.18 }), this.upper, -0.12, 1.02, 0.21); tail.rotation.set(-0.28, 0, -0.16); tail.scale.z = 0.5; outline(tail, 0.014);
      const bt = new THREE.CanvasTexture(canvas(128, 128, (g) => { g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fillStyle = '#ffd34d'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.font = '84px OS'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('N', 64, 68); if (who === 'other') { g.clearRect(20, 20, 88, 90); g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fillStyle = '#ffd34d'; g.fill(); g.save(); g.translate(128, 0); g.scale(-1, 1); g.fillStyle = INK; g.fillText('N', 64, 68); g.restore(); } })); bt.colorSpace = THREE.SRGBColorSpace;
      const badge = mesh(new THREE.CircleGeometry(0.075, 32), new THREE.MeshBasicMaterial({ map: bt, transparent: true }), this.upper, 0.115, 0.975, 0.262, false); badge.rotation.set(-0.2, 0.43, 0);
    } else if (who === 'otto') {
      hairShell(this.head, c.hair, (a) => { const x = Math.abs(a) * 180 / Math.PI; if (x < 62) return d2r(20); if (x < 95) return d2r(98 + ((x % 11) / 11) * 12); return d2r(112 + ((x % 17) / 17) * 9); });
      const cap = group(this.head, 0, 0.245, -0.01); cap.rotation.x = -0.09;
      const t = cyl(cap, 0.35, 0.285, 0.17, toon('#2c3f73'), 0, 0.075, 0, 48); outline(t, 0.017);
      const b = cyl(cap, 0.292, 0.292, 0.065, toon('#e8b04a', { lift: 0.25 }), 0, -0.005, 0, 48); outline(b, 0.014);
      const v = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 48, 1, false, -1.05, 2.1), toon('#16182a'), cap, 0, -0.045, 0.05); v.rotation.x = 0.2; outline(v, 0.012);
      ball(cap, 0.045, toon('#ffe08a', { lift: 0.4 }), 0, 0.06, 0.325, [1, 1, 0.4]);
    } else if (who === 'cousin') {
      const r = rng(31); for (let i = 0; i < 46; i++) { const th = r() * 1.15, a = r() * 6.28; if (th > 0.7 && Math.cos(a) > 0.35) continue; const s = ball(this.head, 0.085 + r() * 0.035, toon(c.hair, { lift: 0.14 }), Math.sin(th) * Math.sin(a) * R * 1.05, Math.cos(th) * R * 1.05, Math.sin(th) * Math.cos(a) * R * 1.05); outline(s, 0.013); }
    } else {
      hairShell(this.head, c.hair, (a) => { const x = Math.abs(a) * 180 / Math.PI; return d2r(x < 60 ? 44 : x < 90 ? 76 : 100); });
      const cap = cyl(this.head, 0.24, 0.3, 0.13, toon('#7fd0d8'), 0, 0.31, 0, 40); outline(cap, 0.015);
    }
    this.faceKey = '';
    this.scale.setScalar(1);
  }
  face(o) {
    const k = JSON.stringify([o.mood, Math.round((o.lx || 0) * 20), Math.round((o.ly || 0) * 20), !!o.blink, Math.round((o.talk || 0) * 8), !!o.wink, o.blush]);
    if (k === this.faceKey) return; this.faceKey = k; drawFace(this.faceCanvas.getContext('2d'), { ...o, talk: Math.round((o.talk || 0) * 8) / 8 }, this.who); this.faceTex.needsUpdate = true;
  }
  /** t seconds; o: x,y,z,ry,s,mood,look,pose,right,left,walk,talk,tilt,turn,blink,lean,sit */
  set(t, o = {}) {
    this.visible = true;
    this.position.set(o.x || 0, o.y || 0, o.z || 0); this.rotation.set(0, o.ry || 0, 0); this.scale.setScalar(o.s || 1);
    const w = o.walk || 0, ph = t * 11, seed = this.who.length;
    const bob = Math.sin(t * 3.1 + seed) * 0.008 + w * Math.abs(Math.sin(ph)) * 0.045;
    const sit = o.sit ? 0.2 : 0;
    this.upper.position.y = bob - sit; this.upper.rotation.set(o.lean || 0, 0, w * Math.sin(ph) * 0.03);
    this.head.rotation.set((o.nod || 0), (o.turn || 0) + Math.sin(t * 1.3 + seed) * 0.025, (o.tilt || 0) + Math.sin(t * 2.2 + seed) * 0.018);
    const talk = o.talk ? Math.max(0, 0.45 + 0.55 * Math.sin(t * 24) * Math.sin(t * 7.3)) : 0;
    const blink = o.blink ?? (((t + seed * 0.43) % 2.9) < 0.1);
    this.face({ mood: o.mood, lx: o.lx, ly: o.ly, talk, blink: blink && !['surprise', 'panic', 'evil'].includes(o.mood), wink: o.wink, blush: o.blush });
    for (const l of this.legs) {
      const sw = Math.sin(ph + (l.s > 0 ? Math.PI : 0)) * w, lift = Math.max(0, Math.cos(ph + (l.s > 0 ? Math.PI : 0))) * w * 0.12;
      const hip = V(l.s * 0.1, 0.58 + bob - sit, 0), foot = V(l.s * 0.125, 0.04 + lift, sw * 0.22);
      let knee = V().addVectors(hip, foot).multiplyScalar(0.5); knee.z += 0.012 + lift * 0.8; knee.x += l.s * 0.006;
      if (o.sit) { knee = V(l.s * 0.14, 0.42, 0.34); foot.set(l.s * 0.15, 0.06, 0.38); }
      stick(l.a, hip, knee); stick(l.b, knee, foot); l.k.position.copy(knee); l.f.position.copy(foot); l.f.position.z += 0.04;
    }
    for (const a of this.arms) {
      const spec = (a.s > 0 ? o.right : o.left) ?? o.pose ?? 'rest';
      const P = typeof spec === 'string' ? POSE[spec] : spec;
      const sw = w * Math.sin(ph + (a.s > 0 ? 0 : Math.PI)) * 0.16;
      const wig = spec === 'wave' ? Math.sin(t * 13) * 0.1 : spec === 'clap' ? Math.abs(Math.sin(t * 14)) * 0.13 : spec === 'cheer' ? Math.sin(t * 12 + a.s) * 0.05 : Math.sin(t * 3.7 + a.s) * 0.008;
      const sh = V(a.s * 0.19, 1.07 + bob - sit, 0.02), el = V(a.s * P[0][0], P[0][1] + bob - sit, P[0][2] + sw * 0.4);
      const hd = V(a.s * (P[1][0] + (spec === 'wave' || spec === 'clap' ? wig : 0)), P[1][1] + bob - sit + (spec === 'wave' || spec === 'clap' ? 0 : wig), P[1][2] + sw);
      stick(a.a, sh, el); stick(a.b, el, hd); a.e.position.copy(el); a.h.position.copy(hd); a.h.scale.setScalar(1); a.a.scale.x = a.a.scale.z = a.b.scale.x = a.b.scale.z = 1;
    }
    return this;
  }
  hand(side = 1) { return this.arms[side > 0 ? 1 : 0].h.position; }
}
