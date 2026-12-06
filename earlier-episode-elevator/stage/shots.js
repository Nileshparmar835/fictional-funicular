import { THREE, INK, sat, ease, easeOut, back, mix, V, rr, text, stick } from './lib.js';

const L = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
// view helper: camera from -> to with eased travel, plus a handheld breath
function cam(p0, t0, p1, t1, u, o = {}) {
  const e = o.linear ? sat(u) : (o.out ? easeOut(u) : mix(sat(u), ease(u), 0.65));
  return { pos: L(p0, p1 || p0, e), tgt: L(t0, t1 || t0, e), fov: o.fov || 38, ...o };
}
function pill(g, s, x, y, k, color = '#ffb532') {
  if (k <= 0) return; g.save(); g.translate(x, y); const q = back(sat(k)); g.scale(q, q); g.font = '36px OS'; const w = g.measureText(s).width + 56;
  rr(g, -w / 2, -36, w, 72, 36, 'rgba(18,14,30,.92)', color, 6); text(g, s, 0, 3, 36, '#fff'); g.restore();
}
function lines(g, t, k, color = '255,255,255') {
  if (k <= 0) return; g.save(); g.strokeStyle = `rgba(${color},${0.5 * k})`; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = i * 2.39996 + Math.floor(t * 15) * 1.7, r = 430 + (i * 67) % 260, L_ = 90 + (i * 41) % 180; g.lineWidth = 2 + i % 4; g.beginPath(); g.moveTo(360 + Math.cos(a) * r, 640 + Math.sin(a) * r * 1.5); g.lineTo(360 + Math.cos(a) * (r + L_), 640 + Math.sin(a) * (r + L_) * 1.5); g.stroke(); }
  g.restore();
}
const flashAt = (v, at = 0, len = 0.22, k = 0.9) => v >= at && v < at + len ? k * Math.pow(1 - (v - at) / len, 2) : 0;

export const SHOTS = [
// 0
{ name: 'midnight board', set: 'hall', fn(S, u, v, t) {
  S.night(); const o = ease((v - 0.22) / 0.95); S.doors(o); S.board('MON'); S.clock(v < 0.72 ? 11 : 12, v < 0.72 ? 59.4 + v * 0.8 : 0); S.carLight.intensity = 1.5 + o * 2.5;
  S.who('nina').set(t, { x: -0.05, z: -0.15, ry: Math.PI + 0.12, mood: 'calm' });
  return { ...cam([0.55, 2.1, 2.5], [0, 2.62, -1.6], [0.15, 1.8, 3.35], [0, 1.9, -1.6], u, { fov: 40 }), dof: 0.25, focus: 4.4, exp: 1.0, flash: flashAt(v, 0.72, 0.18, 0.35), zoom: 0.5 * flashAt(v, 0, 0.3, 1) };
} },
// 1
{ name: 'Nina steps in', set: 'hall', fn(S, u, v, t) {
  S.night(); S.doors(1); S.board('MON'); S.clock(12, 0); S.carLight.intensity = 3.5;
  const z = mix(-0.15, -2.25, ease(u * 1.1)); S.who('nina').set(t, { x: mix(-0.1, 0.05, u), z, ry: Math.PI - 0.15 + 0.5 * ease((u - 0.55) * 2.4), walk: u < 0.9 ? 1 : 0, mood: 'smile', turn: 0.9 * ease((u - 0.3) * 2) });
  return { ...cam([1.75, 1.55, 3.0], [0, 1.3, -1.2], [1.1, 1.5, 2.2], [0, 1.25, -1.9], u), dof: 0.5, focusAt: [0, 1.3, z] };
} },
// 2
{ name: 'button / mirror', set: 'car', fn(S, u, v, t) {
  S.warm(); S.board('MON'); const p = v > 0.3; S.panel(p ? [2] : [], p && v < 0.45 ? 2 : -1);
  S.who('nina').set(t, { x: 0.25, z: -0.45, ry: 2.22, right: [[0.3, 1.18, 0.3], [-0.02, 1.57, 0.66]], mood: 'calm', turn: -0.1 });
  // the reflection is not quite doing what she does
  S.who('refl', 'other').set(t, { x: -0.32, z: -1.55, ry: 0.12, mood: v > 0.34 ? 'smug' : 'calm', pose: 'rest', lx: -0.3 });
  return { ...cam([-0.42, 1.8, 3.15], [0.27, 1.5, -0.9], [-0.25, 1.73, 2.65], [0.33, 1.52, -0.9], u), dof: 0.15, focus: 3.6 };
} },
// 3
{ name: 'ride up', set: 'cut', fn(S, u, v, t) {
  const y = mix(0.0, 1.45, Math.pow(sat(u), 1.6)); S.cab(y); S.who('rider', 'nina', S.scene).set(t, { x: -1.92, y: y + 0.09, z: -0.25, s: 0.92, mood: 'smile' });
  S.who('stir', 'other').set(t, { x: 0.62, y: S.H, z: -0.55, ry: 2.35, right: [[0.36, 0.96, 0.2], [0.22 + Math.cos(t * 7) * 0.1, 1.18, 0.46 + Math.sin(t * 7) * 0.08]], mood: 'smile' });
  return { ...cam([0.2, 1.7, 14.5], [-0.15, 1.45, 0], [0.0, 3.0, 13.4], [-0.35, 2.8, 0], u, { fov: 31 }), dof: 0, zoom: 0.25 * sat(u - 0.6) };
} },
// 4
{ name: 'the skipped floor', set: 'cut', fn(S, u, v, t) {
  const y = mix(1.5, 4.4, ease(u)); S.cab(y); S.who('rider', 'nina', S.scene).set(t, { x: -1.92, y: y + 0.09, z: -0.25, s: 0.92, mood: 'surprise' });
  S.who('stir', 'other').set(t, { x: 0.62, y: S.H, z: -0.55, ry: 2.35, right: [[0.36, 0.96, 0.2], [0.22 + Math.cos(t * 7) * 0.1, 1.18, 0.46 + Math.sin(t * 7) * 0.08]], mood: 'smile' });
  return { ...cam([0.35, 3.6, 10.2], [-0.15, 3.35, 0], [0.45, 4.0, 8.6], [0.05, 3.72, 0], u, { fov: 31 }), blur: [0, 0.01 * Math.sin(u * Math.PI)], over: (g) => pill(g, 'TUESDAY  ·  SKIPPED', 360, 205, v * 6, '#ff4a50') };
} },
// 5
{ name: 'doors open Wednesday', set: 'hall', fn(S, u, v, t) {
  S.day(); const o = easeOut(v / 0.34); S.doors(o); S.board('WED', { flip: sat(v / 0.3) }); S.clock(8, 0); S.carLight.intensity = 1.6;
  S.who('nina').set(t, { x: 0, z: mix(-2.2, -0.9, easeOut(u)), ry: 0, mood: v > 0.35 ? 'surprise' : 'calm', walk: u < 0.7 ? 0.5 : 0 });
  return { ...cam([0, 1.7, 4.3], [0, 1.85, -1.6], [0, 1.65, 3.2], [0, 1.78, -1.6], u, { out: true }), flash: flashAt(v, 0, 0.3, 0.95), dof: 0.2, focus: 4.4 };
} },
// 6
{ name: 'phone', set: 'kitchen', fn(S, u, v, t) {
  S.day(); S.grow(0); S.fridge(0); S.calendar(0);
  const p = S.phone('wed'); p.position.set(0.5, 1.56 + 0.012 * Math.sin(t * 5), 1.3); p.rotation.set(-0.05, -0.12 + 0.07 * u, 0.045 - 0.09 * u); p.visible = true;
  return { ...cam([0.52, 1.6, 3.05], [0.52, 1.52, 1.3], [0.49, 1.58, 2.7], [0.5, 1.53, 1.3], u), dof: 1, focus: 1.55, zoom: 0.4 * flashAt(v, 0, 0.2, 1) };
} },
// 7
{ name: 'milk', set: 'kitchen', fn(S, u, v, t) {
  S.day(); S.grow(0); S.fridge(easeOut(u * 2.2)); S.calendar(0);
  const n = S.who('nina'); n.set(t, { x: -1.02, z: -0.38, ry: 0.3, mood: u > 0.5 ? 'disgust' : 'think', right: u < 0.4 ? 'hold' : [[0.36, 1.0, 0.24], [0.14, 1.24, 0.44]], left: 'rest', tilt: 0.06 });
  const m = S.milk; m.visible = true; const h = n.localToWorld(n.hand(1).clone()); m.position.copy(h).add(V(-0.02, 0.08, 0.06)); m.rotation.set(0, 0.15, u > 0.4 ? 0.28 : 0);
  if (u > 0.45) S.smoke(t, m.position.x + 0.02, m.position.y + 0.18, m.position.z, '#a8d84a', 0.13, 8, 0.55);
  return { ...cam([0.25, 1.62, 3.4], [-1.1, 1.3, -0.7], [-0.1, 1.58, 2.8], [-1.15, 1.34, -0.7], u), dof: 0.7, focusAt: [-1.05, 1.4, -0.3] };
} },
// 8
{ name: 'smell', set: 'kitchen', fn(S, u, v, t) {
  S.day(); S.grow(0); S.fridge(1); S.calendar(0);
  const n = S.who('nina'); n.set(t, { x: -0.75, z: 0.1, ry: 0.18, mood: 'disgust', right: [[0.38, 0.98, 0.24], [0.27, 1.34, 0.42]], left: 'nose', tilt: -0.16, lean: -0.08 });
  const m = S.milk; m.visible = true; n.updateMatrixWorld(true); m.position.copy(n.upper.localToWorld(n.hand(1).clone())).add(V(0.06, 0.05, 0.08)); m.rotation.set(0, -0.1, 0.12);
  S.smoke(t, m.position.x, m.position.y + 0.17, m.position.z, '#a8d84a', 0.17, 10, 0.5);
  return { ...cam([-0.4, 1.62, 2.15], [-0.62, 1.45, 0.1], [-0.45, 1.6, 1.9], [-0.64, 1.46, 0.1], u), dof: 1, focus: 1.9 };
} },
// 9
{ name: 'lobby', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('WED'); S.clock(8, 14);
  S.who('otto').set(t, { x: -0.38, z: -0.95, s: 1.04, mood: 'smile', turn: 0.25 * ease(u * 2), right: 'hold', left: 'hold' });
  const x = mix(1.75, 0.82, easeOut(u * 1.15)); S.who('nina').set(t, { x, z: 0.3, ry: -0.95, walk: u < 0.8 ? 1 : 0, mood: 'surprise', right: u > 0.7 ? 'shrug' : 'rest' });
  S.book.visible = true;
  return { ...cam([1.1, 2.0, 5.0], [0.12, 1.4, -0.8], [0.65, 1.85, 4.3], [0.1, 1.36, -0.8], u), dof: 0.25, focus: 5 };
} },
// 10
{ name: 'Otto agrees', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('WED'); S.clock(8, 15);
  S.who('otto').set(t, { x: -0.18, z: -0.92, s: 1.04, mood: u > 0.5 ? 'smile' : 'calm', nod: 0.18 * Math.max(0, Math.sin((v - 0.45) * 11)) * (v > 0.45 ? 1 : 0), pose: 'rest', right: u > 0.35 ? 'point' : 'rest' });
  return { ...cam([0.45, 1.82, 2.35], [-0.12, 1.66, -0.9], [0.1, 1.74, 1.75], [-0.14, 1.68, -0.9], u), dof: 0.9, focusAt: [-0.18, 1.58, -0.6] };
} },
// 11
{ name: 'lovely', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('WED'); S.clock(8, 15);
  S.who('otto').set(t, { x: -0.12, z: -0.9, s: 1.04, mood: 'smile', talk: v < 1.1, right: 'chin', left: [[0.4, 0.9, 0.2], [0.2, 0.95, 0.4]], tilt: 0.12 });
  S.hearts(t, -0.1, 1.9, -0.6);
  return { ...cam([-0.45, 1.5, 1.7], [-0.1, 1.64, -0.9], [-0.3, 1.52, 1.35], [-0.1, 1.66, -0.9], u), dof: 1, focusAt: [-0.12, 1.58, -0.55], warm: 0.5 };
} },
// 12
{ name: 'Nina puzzled', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('WED'); S.clock(8, 15);
  S.who('nina').set(t, { x: 0.95, z: 0.45, ry: -0.35, mood: v > 0.25 ? 'surprise' : 'think', right: 'chin', tilt: -0.12 * ease(u * 3) });
  return { ...cam([0.35, 1.65, 2.75], [0.9, 1.45, 0.45], [0.45, 1.62, 2.4], [0.92, 1.47, 0.45], u), dof: 1, focus: 2.1, zoom: 0.35 * flashAt(v, 0.25, 0.2, 1) };
} },
// 13
{ name: 'the soup', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('WED'); S.soup.visible = true; S.note.visible = true;
  S.steam(t, -0.02, 1.2, -0.27);
  S.who('otto').set(t, { x: -0.4, z: -0.98, s: 1.04, mood: 'smile', right: 'point', turn: 0.2 });
  return { ...cam([0.55, 1.72, 2.35], [0.17, 1.17, -0.3], [0.45, 1.5, 1.55], [0.2, 1.12, -0.25], u), dof: 0.9, focusAt: [0.2, 1.1, -0.2] };
} },
// 14
{ name: 'never cooked', set: 'kitchen', fn(S, u, v, t) {
  S.day(); S.grow(0); S.fridge(0); S.calendar(0); S.cups.visible = true;
  const n = S.who('nina'); n.set(t, { x: 0.72, z: -0.5, ry: -0.2, mood: v < 0.5 ? 'calm' : 'panic', right: [[0.38, 0.95, 0.22], [0.36, 1.1, 0.46]], left: v > 0.5 ? 'fear' : 'rest' });
  const b = S.burnt; b.visible = true; n.updateMatrixWorld(true); b.position.copy(n.upper.localToWorld(n.hand(1).clone())).add(V(0.24, 0.03, 0.08)); b.rotation.set(0.25, 0.15, 0.04 * Math.sin(t * 20) * (v > 0.5 ? 1 : 0));
  S.smoke(t * 1.2, b.position.x, b.position.y + 0.12, b.position.z + 0.1, '#4a4452', 0.42, 14, 1.15);
  S.cleanPot.visible = true;
  return { ...cam([0.3, 2.05, 4.3], [0.95, 1.45, -0.6], [0.75, 1.9, 3.55], [1.05, 1.48, -0.55], u), dof: 0.35, focusAt: [0.9, 1.3, -0.5], shake: v > 0.5 && v < 0.8 ? 0.012 : 0 };
} },
// 15
{ name: 'deadpan', set: 'kitchen', fn(S, u, v, t) {
  S.day(); S.grow(0); S.fridge(0); S.calendar(0);
  S.who('nina').set(t, { x: 0.55, z: 0.45, ry: 0, mood: 'deadpan', pose: 'rest', blink: v > 0.5 && v < 0.62 });
  S.smoke(t, 0.92, 1.25, 0.25, '#4a4452', 0.34, 10, 0.95);
  return { ...cam([0.55, 1.58, 2.55], [0.55, 1.47, 0.45], [0.55, 1.57, 2.25], [0.55, 1.5, 0.45], u, { linear: true }), dof: 1, focus: 1.9 };
} },
// 16
{ name: 'calendar', set: 'kitchen', fn(S, u, v, t) {
  S.night(); S.grow(0); S.fridge(0); S.calendar(ease((v - 0.25) / 0.65));
  return { ...cam([-0.95, 2.45, 1.75], [-1.34, 2.5, -1.75], [-1.38, 2.5, 1.15], [-1.34, 2.49, -1.75], u), dof: 0.15, focus: 3.0, exp: 1.12, zoom: 0.45 * flashAt(v, 0, 0.22, 1) };
} },
// 17
{ name: 'test nerves', set: 'kitchen', fn(S, u, v, t) {
  S.night(); S.grow(0); S.fridge(0); S.calendar(1);
  const n = S.who('nina'); n.set(t, { x: -0.42, z: -0.35, ry: 0.12, mood: 'panic', pose: 'hold', lx: Math.sin(t * 9) * 0.6, tilt: 0.08 * Math.sin(t * 13) });
  const q = S.lplate; q.visible = true; q.position.set(-0.4 + 0.008 * Math.sin(t * 31), 0.98, 0.1); q.rotation.set(-0.08, 0.1, 0.06 * Math.sin(t * 17));
  return { ...cam([0.05, 1.95, 4.2], [-0.75, 1.7, -0.8], [-0.45, 1.8, 3.15], [-0.7, 1.65, -0.8], u), dof: 0.35, focusAt: [-0.42, 1.4, -0.3], exp: 1.08 };
} },
// 18
{ name: 'midnight again', set: 'hall', fn(S, u, v, t) {
  S.night(); const o = ease((v - 0.45) / 0.55); S.doors(o); S.board('MON'); S.clock(v < 0.4 ? 11 : 12, v < 0.4 ? 59.5 : 0); S.carLight.intensity = 1.5 + o * 2.5;
  S.who('nina').set(t, { x: 0.73, z: -1.0, ry: 2.42, mood: 'smile', right: v < 0.6 ? [[0.38, 1.08, 0.28], [0.1, 1.2, 0.69]] : 'rest', turn: -0.75 * ease((v - 0.5) * 3) });
  return { ...cam([1.55, 1.7, 4.4], [0.3, 1.9, -1.55], [1.15, 1.65, 3.8], [0.48, 1.86, -1.55], u), dof: 0.2, focusAt: [0.8, 1.4, -0.9] };
} },
// 19
{ name: 'test day skipped', set: 'cutTest', fn(S, u, v, t) {
  const y = mix(0.1, 5.2, ease(u)); S.cab(y); S.who('rider', 'nina', S.scene).set(t, { x: -1.92, y: y + 0.09, z: -0.25, s: 0.92, mood: 'smile', pose: 'cheer' });
  S.who('drv', 'other').set(t, { x: 0.74, y: S.H + 0.2, z: -0.34, ry: -0.08, pose: [[0.3, 0.95, 0.24], [0.18, 1.12, 0.42]], mood: 'grin' });
  return { ...cam([0.2, 2.9, 14.2], [-0.2, 2.5, 0], [0.2, 5.0, 12.6], [-0.35, 4.6, 0], u, { fov: 31 }), blur: [0, 0.03 * Math.sin(u * Math.PI)], over: (g) => pill(g, 'DRIVING TEST  ·  SKIPPED', 360, 205, (v - 0.08) * 6, '#ff4a50') };
} },
// 20
{ name: 'licence', set: 'kitchen', fn(S, u, v, t) {
  S.gold(); S.grow(0); S.fridge(0); S.calendar(1);
  const c = S.license; c.visible = true; const e = easeOut(v / 0.42); c.position.set(mix(-0.35, 0.35, e), 0.84 + 0.012, mix(0.3, 0.13, e)); c.rotation.set(-Math.PI / 2, 0, mix(0.9, 0.06, e));
  return { ...cam([0.39, 2.95, 1.65], [0.35, 0.84, 0.13], [0.34, 2.5, 1.32], [0.35, 0.84, 0.13], u), fov: 34, dof: 0.7, focusAt: [0.35, 0.85, 0.13], exp: 0.9, flash: flashAt(v, 0, 0.25, 0.85) };
} },
// 21
{ name: 'cheer', set: 'kitchen', fn(S, u, v, t) {
  S.gold(); S.grow(0); S.fridge(0); S.calendar(1); S.confetti(t);
  const hop = Math.abs(Math.sin(v * 8)) * 0.14; S.who('nina').set(t, { x: 0.35, y: hop, z: -0.55, mood: 'laugh', pose: 'cheer' });
  const c = S.license; c.visible = true; c.position.set(0.35, 0.852, 0.13); c.rotation.set(-Math.PI / 2, 0, 0.06);
  return { ...cam([0.35, 1.75, 3.7], [0.35, 1.45, -0.5], [0.35, 1.8, 4.1], [0.35, 1.5, -0.5], u, { out: true }), dof: 0.4, focusAt: [0.35, 1.4, -0.5], zoom: 0.4 * flashAt(v, 0, 0.2, 1) };
} },
// 22
{ name: 'skip spree', set: 'car', fn(S, u, v, t) {
  S.warm(); const n = Math.floor(v / 0.2); const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; S.board(days[(n * 2) % 7]);
  const idx = (n * 2) % 7; S.panel([idx], (v % 0.2) < 0.1 ? idx : -1);
  const hit = (v % 0.2) < 0.11; const np = { x: 0.45, z: -0.45, ry: 1.12, mood: 'grin', right: hit ? [[0.42, 1.16, 0.1], [0.5, 1.48, 0.24]] : [[0.42, 1.08, 0.12], [0.4, 1.3, 0.32]], left: [[0.42, 1.18, -0.2], [0.46, 1.52, -0.34]], turn: -0.9, tilt: 0.1 * Math.sin(t * 15) };
  S.who('nina').set(t, np); S.who('refl', 'other').set(t, { x: 0.45, z: -1.35, ry: Math.PI - 1.12, mood: 'smile', right: 'rest', left: 'rest', turn: 0.9 });
  return { ...cam([0.1, 1.75, 3.2], [0.42, 1.5, -0.6], [0.35, 1.68, 2.6], [0.48, 1.5, -0.6], u), dof: 0.1, focus: 3, flash: (v % 0.4) < 0.07 ? 0.28 : 0, shake: 0.009, over: (g) => lines(g, t, 0.55) };
} },
// 23
{ name: 'dentist', set: 'dentist', fn(S, u, v, t) {
  S.who('other').set(t, { x: 0.38, y: 0.16, z: -0.14, sit: true, mood: 'grin', pose: [[0.42, 0.86, 0.1], [0.47, 0.82, 0.36]], tilt: 0.07 * Math.sin(t * 6) });
  const d = S.who('dentist'); d.set(t, { x: -0.58, z: 0.1, ry: 0.85, mood: 'calm', right: [[0.38, 1.12, 0.26], [0.2, 1.32, 0.58]], lean: 0.06 });
  const q = S.drill; q.visible = true; d.updateMatrixWorld(true); q.position.copy(d.upper.localToWorld(d.hand(1).clone())).add(V(0.1 + 0.012 * Math.sin(t * 60), 0.03, 0.05)); q.rotation.set(0, -0.25, 0.1);
  return { ...cam([0.75, 1.9, 3.9], [0.02, 1.33, -0.3], [0.45, 1.78, 3.2], [0.04, 1.33, -0.3], u), dof: 0.3, focusAt: [0.1, 1.3, -0.1], whipIn: v, over: (g) => pill(g, 'DENTIST  ·  SKIPPED ✓', 360, 215, (v - 0.12) * 6, '#4fe08a') };
} },
// 24
{ name: 'rent day', set: 'hall', fn(S, u, v, t) {
  S.night(); const o = 1 - 0.72 * ease((v - 0.3) / 0.65); S.doors(o); S.board('MON'); S.clock(23, 59); S.carLight.intensity = 0.9;
  S.who('nina').set(t, { x: 0, z: -2.0, mood: 'grin', right: 'wave', wink: v > 0.55 });
  const e = S.env; e.visible = true; e.position.set(-0.33 + 0.02 * Math.sin(t * 9), 0.74 + 0.04 * Math.sin(t * 6), mix(0.4, 0.25, u)); e.rotation.set(-0.05, 0.16, -0.12 + 0.05 * Math.sin(t * 7)); e.scale.setScalar(0.72 * back(v * 5));
  return { ...cam([0.15, 1.65, 4.0], [-0.08, 1.45, -1.4], [0.05, 1.6, 3.5], [-0.05, 1.45, -1.4], u), dof: 0.15, focus: 4, whipIn: v };
} },
// 25
{ name: 'cousin', set: 'slides', fn(S, u, v, t) {
  S.slide(Math.floor(v * 3));
  S.who('cousin').set(t, { x: -0.55, z: -0.9, ry: 0.5, mood: 'grin', talk: true, right: [[0.4, 1.2, 0.0], [0.62, 1.45, -0.22]], left: 'hips', turn: -0.2 });
  return { ...cam([-0.35, 1.75, 4.0], [0.02, 1.68, -1.2], [-0.3, 1.72, 3.4], [-0.05, 1.68, -1.2], u), dof: 0.2, focus: 4.2, exp: 1.05, whipIn: v };
} },
// 26
{ name: 'slide 900', set: 'slides', fn(S, u, v, t) {
  S.slide(3 + Math.floor(v * 9));
  S.who('cousin').set(t, { x: -0.72, z: -1.05, ry: 0.35, mood: 'laugh', right: [[0.4, 1.2, 0.0], [0.6, 1.5, -0.2]], left: 'hips' });
  S.who('other').set(t, { x: 0.58, y: 0.1, z: 0.12, ry: -0.3, sit: true, mood: 'grin', pose: 'clap' });
  return { ...cam([1.0, 1.95, 4.4], [0.1, 1.38, -0.5], [1.35, 2.05, 5.0], [0.05, 1.4, -0.5], u), dof: 0.2, focus: 4.8, exp: 1.05, over: (g) => pill(g, 'HOUR 3', 360, 190, (v - 0.2) * 6) };
} },
// 27
{ name: 'plants grow', set: 'kitchen', fn(S, u, v, t) {
  S.gold(); S.grow(ease(u * 1.15)); S.fridge(0); S.calendar(1);
  S.who('nina').set(t, { x: 1.52, y: 0, z: -0.55, ry: -0.5, mood: v < 0.5 ? 'surprise' : 'laugh', right: 'rest', left: [[0.42, 1.14, 0.2], [0.55, 1.4, 0.34]], turn: -0.15, nod: -0.14 });
  return { ...cam([0.7, 1.9, 3.3], [0.75, 1.78, -1.5], [0.7, 2.1, 4.35], [0.78, 1.9, -1.5], u), dof: 0.15, focus: 5, flash: flashAt(v, 0, 0.22, 0.7) };
} },
// 28
{ name: 'friends call', set: 'kitchen', fn(S, u, v, t) {
  S.gold(); S.grow(1); S.fridge(0); S.calendar(1);
  const p = S.phone('friends', ease(v / 1.0)); p.visible = true; const buzz = (v % 0.45) < 0.2 ? 0.006 * Math.sin(t * 80) : 0; p.position.set(0.5 + buzz, 1.56, 1.3); p.rotation.set(-0.04, 0.12 - 0.1 * u, -0.05 + buzz * 3);
  return { ...cam([0.5, 1.6, 2.9], [0.51, 1.52, 1.3], [0.5, 1.58, 2.72], [0.5, 1.53, 1.3], u), dof: 1, focus: 1.45, zoom: 0.3 * flashAt(v, 0, 0.2, 1) };
} },
// 29
{ name: 'best life', set: 'kitchen', fn(S, u, v, t) {
  S.gold(); S.grow(1); S.fridge(0); S.calendar(1);
  S.who('nina').set(t, { x: 0.35, z: -0.52, mood: 'smug', right: [[0.46, 1.16, 0.0], [0.17, 1.74, -0.17]], left: [[0.46, 1.16, 0.0], [0.17, 1.74, -0.17]], lean: -0.09, tilt: 0.1 });
  const c = S.license; c.visible = true; c.position.set(0.7, 0.852, 0.14); c.rotation.set(-Math.PI / 2, 0, -0.3);
  return { ...cam([0.35, 1.7, 2.6], [0.35, 1.52, -0.5], [0.35, 2.05, 5.0], [0.35, 1.55, -0.5], u), dof: 0.35, focusAt: [0.35, 1.45, -0.45] };
} },
// 30
{ name: 'one night', set: 'lobby', fn(S, u, v, t) {
  S.cold(); S.doors(1 - ease(u * 2)); S.board('THU'); S.clock(23, 40 + u); S.book.visible = true;
  S.who('otto').set(t, { x: -0.45, z: -0.95, s: 1.04, mood: 'frown', right: v > 0.4 ? 'wave' : 'rest', turn: 0.35 });
  const x = mix(1.68, 0.86, ease(u * 1.1)); S.who('nina').set(t, { x, z: mix(-1.35, 0.3, ease(u * 1.1)), ry: mix(-0.1, -1.15, ease(u)), walk: u < 0.85 ? 0.8 : 0, mood: 'calm' });
  return { ...cam([-0.7, 2.15, 5.3], [0.35, 1.35, -0.9], [-0.3, 1.95, 4.5], [0.2, 1.35, -0.8], u), dof: 0.2, focus: 5, fadeIn: v };
} },
// 31
{ name: 'visitor book', set: 'lobby', fn(S, u, v, t) {
  S.cold(); S.doors(0); S.board('THU'); S.clock(23, 41); S.book.visible = true;
  const slide = ease((v - 0.3) / 0.8); S.book.position.set(0.08 + 0.16 * slide, 0.975, 0.03 + 0.13 * slide); S.book.rotation.y = 0.22 * (1 - slide);
  S.who('otto').set(t, { x: -0.18, z: -0.95, s: 1.04, mood: 'frown', right: [[0.4, 1.0, 0.3], [0.28 + 0.1 * slide, 0.97, 0.62 + 0.18 * slide]], left: [[0.38, 0.98, 0.3], [0.24, 0.96, 0.6]], nod: 0.14, ly: 0.7 });
  const r = { ...cam([0.2, 2.05, 3.4], [0.0, 1.45, -0.5], [0.24, 2.2, 2.2], [0.12, 1.24, -0.2], u), dof: 0.5, focusAt: [0.15, 1.15, -0.2] }; S.book.position.y = 0.975; return r;
} },
// 32
{ name: 'signatures', set: 'ledger', fn(S, u, v, t) {
  S.page(0.4 + 4.8 * ease(u * 1.05), 0);
  return { ...cam([-0.1, 6.4, 1.9], [0.0, 0, 0.02], [0.08, 5.5, 1.45], [0.04, 0, 0.1], u), fov: 38, dof: 0.35, focus: 5.8, flash: flashAt(v, 0, 0.16, 0.35), up: [0, 0, -1] };
} },
// 33
{ name: 'Nina reads', set: 'lobby', fn(S, u, v, t) {
  S.cold(); S.doors(0); S.board('THU'); S.clock(23, 42);
  S.who('nina').set(t, { x: 0.95, z: 0.42, ry: -0.25, mood: v < 0.7 ? 'think' : 'frown', ly: 0.8, nod: 0.16 - 0.14 * ease((v - 0.95) * 3), pose: 'hold' });
  S.who('otto').set(t, { x: -0.1, z: -0.95, s: 1.04, mood: 'frown', turn: 0.4 });
  return { ...cam([0.4, 1.42, 2.9], [0.86, 1.45, 0.4], [0.7, 1.45, 2.15], [0.94, 1.5, 0.42], u), dof: 1, focus: 2, vig: 1.35 };
} },
// 34
{ name: 'every N', set: 'ledger', fn(S, u, v, t) {
  S.page(5, 0); const a = S.at(1010, 762);
  return { ...cam([a.x - 0.08, 4.35, a.z + 0.92], [a.x, 0, a.z], [a.x - 0.03, 3.75, a.z + 0.75], [a.x, 0, a.z], u, { linear: true }), fov: 31, dof: 0.5, focus: 4.1, vig: 1.5, up: [0, 0, -1] };
} },
// 35
{ name: 'backwards', set: 'ledger', fn(S, u, v, t) {
  S.page(5, sat((v - 0.08) / 0.55)); const a = S.at(1010, 762);
  return { ...cam([a.x - 0.03, 3.75, a.z + 0.75], [a.x, 0, a.z], [a.x, 3.3, a.z + 0.62], [a.x, 0, a.z], u, { out: true }), fov: 31, dof: 0.35, focus: 3.45, vig: 1.6, up: [0, 0, -1] };
} },
// 36
{ name: 'run', set: 'hall', fn(S, u, v, t) {
  S.cold(); const o = 1; S.doors(o); S.board('SAT'); S.clock(23, 58); S.carLight.intensity = 4;
  const z = mix(1.5, -1.75, ease(u * 0.98)); S.who('nina').set(t, { x: mix(-1.35, -0.05, ease(u * 1.1)), z, ry: 2.62, walk: u < 0.93 ? 1.5 : 0, lean: 0.14, mood: 'panic', turn: 0.5 });
  return { ...cam([-2.15, 1.75, 4.3], [-0.55, 1.2, 0], [-0.55, 1.65, 2.5], [0, 1.3, -1.8], u), dof: 0.5, focusAt: [mix(-1.35, -0.05, u), 1.3, z], blur: [0.02 * Math.sin(u * Math.PI), 0], shake: 0.016, over: (g) => lines(g, t, 0.45 * Math.sin(u * Math.PI)) };
} },
// 37
{ name: 'face the mirror', set: 'car', fn(S, u, v, t) {
  S.cold(); S.board('SAT'); S.panel(); const z = mix(0.75, 0.12, easeOut(u * 1.2)); const x = -0.38;
  S.who('nina').set(t, { x, z, ry: Math.PI + 0.06, walk: u < 0.65 ? 0.7 : 0, mood: 'panic' });
  S.reflect(t, { x, z, ry: Math.PI + 0.06, walk: u < 0.65 ? 0.7 : 0, mood: 'panic' });
  return { ...cam([0.98, 1.86, 3.45], [-0.3, 1.45, -1.2], [0.9, 1.8, 2.85], [-0.28, 1.45, -1.4], u), dof: 0.2, focus: 4 };
} },
// 38
{ name: 'already smiling', set: 'car', fn(S, u, v, t) {
  S.cold(); S.board('SAT'); S.panel(); const x = -0.38;
  S.who('nina').set(t, { x: x - 0.08, z: 0.14, ry: Math.PI + 0.06, mood: 'panic' });
  S.reflect(t, { x: x + 0.14, z: 0.1, ry: Math.PI + 0.06, mood: v < 0.45 ? 'smile' : 'evil', tilt: 0.14 * ease((v - 0.35) * 1.8), blink: false });
  return { ...cam([0.46, 1.76, 2.15], [-0.22, 1.52, -1.75], [0.32, 1.68, 1.35], [-0.24, 1.55, -1.8], u), dof: 0.8, focusAt: [-0.24, 1.55, -1.9], vig: 1.35 };
} },
// 39
{ name: 'the grin', set: 'car', fn(S, u, v, t) {
  S.cold(); S.board('SAT'); S.panel();
  S.reflect(t, { x: -0.24, z: 0.1, mood: 'evil', tilt: 0.15, blink: false });
  return { ...cam([-0.2, 1.55, -0.02], [-0.24, 1.4, -1.9], [-0.22, 1.54, -0.3], [-0.24, 1.41, -1.9], u, { linear: true }), fov: 40, dof: 0.5, focusAt: [-0.24, 1.5, -1.55], vig: 1.55, flash: flashAt(v, 0, 0.12, 0.25) };
} },
// 40
{ name: 'not smiling', set: 'car', fn(S, u, v, t) {
  S.cold(); S.front.visible = true; S.board('SAT'); S.panel();
  S.who('nina').set(t, { x: -0.1, z: 0.45, ry: Math.PI, mood: 'panic', pose: 'fear', blink: false, lx: 0.1 * Math.sin(t * 30) });
  return { ...cam([-0.1, 1.56, -0.84], [-0.1, 1.46, 0.45], [-0.1, 1.55, -0.74], [-0.1, 1.49, 0.45], u), fov: 54, dof: 0.8, focus: 1.1, shake: 0.006 };
} },
// 41
{ name: 'never skipped', set: 'cutReveal', fn(S, u, v, t) {
  reveal(S, t); const H = S.H;
  return { ...cam([0.7, 3 * H + 1.55, 9.8], [0.35, 3 * H + 1.2, 0], [0.2, 2 * H + 1.5, 9.8], [0.3, 2 * H + 1.15, 0], ease((u - 0.25) * 1.4), { fov: 31 }), dof: 0, flash: flashAt(v, 0, 0.3, 0.6), over: (g) => pill(g, 'TUESDAY', 360, 205, (v - 0.25) * 5) };
} },
// 42
{ name: 'her Tuesdays', set: 'cutReveal', fn(S, u, v, t) {
  reveal(S, t); const H = S.H;
  return { ...cam([0.2, 2 * H + 1.5, 9.8], [0.3, 2 * H + 1.15, 0], [0.55, H + 1.5, 9.6], [0.3, H + 1.15, 0], ease(u * 1.05), { fov: 31 }), blur: [0, -0.012 * Math.sin(u * Math.PI)], over: (g) => pill(g, 'TUESDAY', 360, 205, 1) };
} },
// 43
{ name: 'given away', set: 'cutReveal', fn(S, u, v, t) {
  reveal(S, t); const H = S.H;
  return { ...cam([0.4, H + 1.5, 9.4], [0.3, H + 1.15, 0], [0.1, 2 * H + 0.4, 22.5], [-0.3, 2 * H + 0.05, 0], ease((u - 0.42) / 0.5), { fov: 31 }), over: (g) => pill(g, 'GIVEN AWAY', 360, 190, (v - 0.45) * 5, '#ff4a50') };
} },
// 44
{ name: 'reaches out', set: 'car', fn(S, u, v, t) {
  S.cold(); S.board('SAT'); S.panel(); const x = -0.55; const out = ease((v - 0.3) / 0.85);
  S.who('nina').set(t, { x: x - 0.05, z: 0.36 + 0.2 * out, ry: Math.PI - 0.12, mood: 'panic', pose: 'fear' });
  const r = S.who('refl', 'other'); r.set(t, { x: -0.05, z: -1.45 + 0.2 * out, ry: 0.28, mood: 'evil', blink: false, right: [[mix(0.36, 0.12, out), mix(0.86, 1.02, out), mix(0.02, 0.8, out)], [mix(0.36, -0.2, out), mix(0.64, 1.14, out), mix(0.07, 1.58, out)]] });
  const arm = r.arms[1]; arm.h.scale.setScalar(1 + 1.5 * out); arm.a.scale.x = arm.a.scale.z = arm.b.scale.x = arm.b.scale.z = 1 + 0.9 * out;
  if (out > 0.2) for (let i = 0; i < 4; i++) { const f = S.finger(i); const h = r.localToWorld(arm.h.position.clone()); const a_ = -0.75 + i * 0.5; stick(f, h, V(h.x + Math.sin(a_) * 0.2, h.y + Math.cos(a_) * 0.2, h.z + 0.07)); }
  if (v > 0.55) S.ripple(0.02, 1.2, v * 1.5, sat((v - 0.55) * 4) * 0.8);
  return { ...cam([0.9, 1.8, 2.85], [-0.2, 1.38, -0.9], [0.75, 1.72, 2.45], [-0.16, 1.38, -0.85], u), dof: 0.15, focus: 3.2, vig: 1.3, shake: 0.004 };
} },
// 45
{ name: 'every day', set: 'car', fn(S, u, v, t) {
  S.cold(); const n = Math.min(7, Math.floor(v / 0.145) + 1); S.panel([...Array(n).keys()], (v % 0.145) < 0.09 ? n - 1 : -1); S.board(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][n - 1]);
  const b = S.buttonPos(n - 1); const hx = b.x - 0.03, hy = b.y - 0.02;
  S.who('refl', 'other').set(t, { x: 0.46, z: -0.86, ry: 0.85, s: 1, mood: 'evil', pose: 'rest', right: [[0.3, hy - 0.2, 0.2], [(hx - 0.46) * Math.cos(0.85) - (-0.76 + 0.86) * Math.sin(0.85), hy, (hx - 0.46) * Math.sin(0.85) + (-0.76 + 0.86) * Math.cos(0.85)]] });
  return { ...cam([0.72, 1.5, 1.45], [0.8, 1.42, -0.9], [0.8, 1.45, 1.15], [0.82, 1.4, -0.9], u), fov: 40, dof: 0.4, focus: 2.1, flash: (v % 0.145) < 0.035 ? 0.16 : 0 };
} },
// 46
{ name: 'swap', set: 'car', fn(S, u, v, t) {
  S.cold(); S.panel([0, 1, 2, 3, 4, 5, 6]); S.board('ALL', { text: 'EVERY' , size: 128});
  const sw = v > 0.55;
  S.who('nina').set(t, { x: -0.5, z: sw ? -2.0 : 0.35, ry: sw ? 0 : Math.PI, mood: 'panic', pose: 'fear' });
  S.who('other').set(t, { x: 0.05, z: sw ? 0.1 : -1.65, ry: 0, mood: 'grin', pose: 'cheer' });
  S.ripple(-0.2, 1.4, v * 2.4, 1);
  return { ...cam([0.35, 1.7, 3.3], [-0.2, 1.45, -1.0], [0.15, 1.65, 2.5], [-0.2, 1.45, -1.0], u), dof: 0, flash: Math.max(0, 1 - Math.abs(v - 0.57) / 0.34) * 0.98, zoom: 0.7 * sat(1 - Math.abs(v - 0.57) / 0.45), shake: 0.014 };
} },
// 47
{ name: 'inside the mirror', set: 'car', fn(S, u, v, t) {
  S.warm(); S.panel(); S.board('SUN'); const hit = Math.abs(Math.sin(v * 9.5));
  trapped(S, t, -0.48, -1.2 - 0.12 * (1 - hit), hit);
  S.who('other').set(t, { x: 0.42, z: 0.42, ry: 0.32, mood: 'smile', right: 'wave', turn: -0.1 });
  return { ...cam([0.12, 1.75, 3.6], [-0.05, 1.42, -0.9], [0.0, 1.7, 3.0], [-0.1, 1.45, -1.0], u), dof: 0.1, focus: 4, shake: hit > 0.93 ? 0.014 : 0 };
} },
// 48
{ name: 'ever since', set: 'car', fn(S, u, v, t) {
  S.cold(); S.panel(); S.board('SUN'); const hit = Math.abs(Math.sin(v * 8));
  trapped(S, t, -0.28, -1.13 - 0.12 * (1 - hit), hit);
  if (hit > 0.7) S.ripple(-0.28, 1.35, v * 1.4, 0.6);
  const x = mix(0.62, 1.5, ease(u * 1.1)); S.who('other').set(t, { x, z: 0.85, ry: 1.25, walk: 0.8, mood: 'smile' });
  return { ...cam([0.0, 1.65, 2.35], [-0.24, 1.45, -1.2], [-0.2, 1.58, 1.0], [-0.28, 1.47, -1.2], u), dof: 0.45, focusAt: [-0.28, 1.5, -1.1], vig: 1.35 };
} },
// 49
{ name: 'Otto delighted', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('MON'); S.clock(8, 0); S.soup.visible = true; S.steam(t, -0.02, 1.2, -0.27);
  const o = S.who('otto'); o.set(t, { x: -0.5, z: -0.92, s: 1.04, mood: 'laugh', pose: [[0.4, 0.9, 0.24], [0.17, 1.0, 0.52]], tilt: 0.1 * Math.sin(t * 5) });
  o.updateMatrixWorld(true); S.bowl.visible = true; S.bowl.position.set(-0.5, o.upper.position.y + 1.07, -0.34);
  S.who('other').set(t, { x: 0.72, z: 0.22, ry: -0.6, mood: 'smile', right: 'wave', turn: 0.35 });
  S.hearts(t * 1.4, -0.45, 1.95, -0.6);
  return { ...cam([0.5, 1.95, 4.35], [0.06, 1.45, -0.6], [0.35, 1.85, 3.75], [0.08, 1.46, -0.6], u), dof: 0.25, focus: 4.4, flash: flashAt(v, 0, 0.3, 0.8), warm: 0.7 };
} },
// 50
{ name: 'lovelier', set: 'lobby', fn(S, u, v, t) {
  S.warm(); S.doors(0); S.board('MON'); S.clock(8, 0);
  S.who('other').set(t, { x: 0.8, z: 0.35, ry: mix(-0.9, 0.0, ease((v - 0.12) * 2.4)), mood: v < 0.62 ? 'smile' : 'evil', right: 'chin', blink: v > 0.35 && v < 0.45, tilt: 0.12 * ease((v - 0.6) * 3) });
  S.who('otto').set(t, { x: -0.45, z: -0.95, s: 1.04, mood: 'smile' });
  const dk = ease((v - 0.65) * 2.5);
  return { ...cam([0.82, 1.52, 2.75], [0.8, 1.38, 0.35], [0.8, 1.48, 2.05], [0.8, 1.39, 0.35], u), dof: 1, focus: 1.8, vig: 1 + 0.8 * dk, warm: 0.6 * (1 - dk) };
} },
// 51
{ name: 'doors close', set: 'hall', fn(S, u, v, t) {
  S.cold(); const o = 1 - ease((v - 0.55) / 0.72); S.doors(o); S.board(v < 1.2 ? 'MON' : 'TUE', v < 1.2 ? {} : { strike: 'TUE' }); S.clock(12, 0); S.carLight.intensity = 2.4;
  const hit = Math.abs(Math.sin(v * 11)); S.who('trapped', 'nina').set(t, { x: 0, y: 0.5, z: -2.86, s: 0.74, mood: 'panic', pose: [[0.42, 1.05, 0.04], [0.34, 1.22 + 0.2 * hit, 0.12]], blink: false });
  return { ...cam([0, 1.65, 1.75], [0, 1.72, -2.4], [0, 1.85, 3.5], [0, 2.1, -2.4], u, { out: true }), dof: 0.1, focus: 4.4, fade: sat((v - 1.66) / 0.14), vig: 1.35 };
} }
];

function trapped(S, t, x, z, hit) {
  const p = S.who('nina'); p.set(t, { x, z, ry: 0, mood: 'panic', blink: false, pose: [[0.42, 1.08, 0.1], [0.31, 1.3 + 0.2 * (1 - hit), 0.27]] });
}
function reveal(S, t) {
  const H = S.H; S.cab(0.0);
  S.who('rider', 'nina', S.scene).set(t, { x: -1.92, y: 0.09, z: -0.25, s: 0.92, mood: 'surprise', pose: 'fear' });
  S.who('wedO', 'otto').set(t, { x: 1.5, y: H, z: -0.35, s: 0.98, ry: -0.65, mood: 'laugh', pose: 'hold' });
  S.who('soupO', 'other').set(t, { x: 0.12, y: H, z: -0.3, ry: 0.65, mood: 'grin', pose: [[0.4, 0.92, 0.24], [0.22, 1.05, 0.55]] });
  S.who('drv', 'other').set(t, { x: 0.74, y: 2 * H + 0.2, z: -0.34, ry: -0.1, pose: [[0.3, 0.95, 0.24], [0.18, 1.12 + 0.04 * Math.sin(t * 8), 0.42]], mood: 'grin' });
  S.who('plantO', 'other').set(t, { x: 0.75, y: 3 * H, z: -0.35, ry: 0.4, mood: 'smile', right: [[0.4, 1.06, 0.16], [0.52, 1.18 + 0.05 * Math.sin(t * 6), 0.3]], left: 'wave' });
}
