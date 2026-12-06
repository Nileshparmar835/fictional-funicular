import { THREE, INK, sat, ease, easeOut, back, mix, V, rr, text } from './lib.js';

const L = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
function cam(p0, t0, p1, t1, u, o = {}) {
  const e = o.linear ? sat(u) : (o.out ? easeOut(u) : mix(sat(u), ease(u), 0.65));
  return { pos: L(p0, p1 || p0, e), tgt: L(t0, t1 || t0, e), fov: o.fov || 38, ...o };
}
function pill(g, s, x, y, k, color = '#ffb532') {
  if (k <= 0) return; g.save(); g.translate(x, y); const q = back(sat(k)); g.scale(q, q); g.font = '36px OS'; const w = g.measureText(s).width + 56;
  rr(g, -w / 2, -36, w, 72, 36, 'rgba(18,14,30,.92)', color, 6); text(g, s, 0, 3, 36, '#fff'); g.restore();
}
function speed(g, t, k, color = '255,255,255') {
  if (k <= 0) return; g.save(); g.strokeStyle = `rgba(${color},${0.5 * k})`; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = i * 2.39996 + Math.floor(t * 15) * 1.7, r = 430 + (i * 67) % 260, l = 90 + (i * 41) % 180; g.lineWidth = 2 + i % 4; g.beginPath(); g.moveTo(360 + Math.cos(a) * r, 640 + Math.sin(a) * r * 1.5); g.lineTo(360 + Math.cos(a) * (r + l), 640 + Math.sin(a) * (r + l) * 1.5); g.stroke(); }
  g.restore();
}
/** looking through the wardrobe slats */
function slats(g, t, sweep = -9) {
  g.save();
  for (let y = -20; y < 1280; y += 92) { const k = g.createLinearGradient(0, y, 0, y + 44); k.addColorStop(0, 'rgba(6,3,10,0)'); k.addColorStop(0.3, 'rgba(6,3,10,.82)'); k.addColorStop(0.7, 'rgba(6,3,10,.82)'); k.addColorStop(1, 'rgba(6,3,10,0)'); g.fillStyle = k; g.fillRect(0, y, 720, 44); }
  if (sweep > -2) { g.globalCompositeOperation = 'screen'; const x = sweep * 720; for (let y = 24; y < 1280; y += 92) { const k = g.createLinearGradient(x - 260, 0, x + 260, 0); k.addColorStop(0, 'rgba(255,214,130,0)'); k.addColorStop(0.5, 'rgba(255,224,150,.42)'); k.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = k; g.fillRect(x - 260, y, 520, 46); } }
  g.restore();
}
const flashAt = (v, at = 0, len = 0.22, k = 0.9) => v >= at && v < at + len ? k * Math.pow(1 - (v - at) / len, 2) : 0;

const leo = (S, t, o, id = 'leo') => S.who(id, 'leo').set(t, o);
const pip = (S, t, o, id = 'pip') => S.who(id, 'pip').set(t, { s: 0.74, ...o });
const vale = (S, t, o) => S.who('vale').set(t, { s: 0.95, ...o });
const one = (S, t, p, o = {}) => S.over('p1', p, '1', t, { h: 2.4, k: 0.6, ...o });
const zero = (S, t, p, o = {}) => S.over('l0', p, '0', t, { h: 2.34, k: 0.7, color: '#ff3f4c', ...o });
const six = (S, t, p, o = {}) => S.over('v6', p, '6', t, { h: 2.4, k: 0.72, ...o });
const SEARCH = ['s1', 's2', 's3', 's4', 's5', 's6'];
const noSign = (S) => { S.sign.visible = false; };

export const SHOTS = [
// ===== midnight
{ name: 'midnight', set: 'block', fn(S, u, v, t) {
  S.clock(v < 0.55 ? 11 : 12, v < 0.55 ? 59.3 + v : 0); S.people(t, () => 0);
  return { ...cam([0.5, 7.5, 5.6], [0, 7.95, -0.3], [0.05, 7.95, 4.1], [0, 7.98, -0.3], u, { fov: 34 }), exp: 1.0, flash: flashAt(v, 0.55, 0.3, 0.6), shake: v > 0.55 && v < 0.9 ? 0.02 : 0, zoom: 0.5 * flashAt(v, 0, 0.3, 1) };
} },
{ name: 'every window', set: 'block', fn(S, u, v, t) {
  S.clock(12, 0); const order = [4, 9, 1, 11, 2, 7, 3, 8, 0]; S.people(t, (i) => sat((v - 0.05 - order.indexOf(i) * 0.085) * 6));
  return { ...cam([0, 4.6, 12.2], [0, 3.9, 0], [0, 3.8, 16.2], [0, 3.55, 0], u, { fov: 31, out: true }), flash: flashAt(v, 0, 0.16, 0.5), whipIn: v };
} },
{ name: 'over their heads', set: 'street', fn(S, u, v, t) {
  S.calm(); S.still();
  [['s3', 212, -0.72, -0.35, 0.35], ['vale', 6, 0.08, 0.3, -0.05], ['s5', 33, 0.82, -0.5, -0.4]].forEach(([w, n, x, z, ry], i) => { const p = S.who(w).set(t + i, { x, z, ry, s: 0.95, mood: 'surprise', ly: -1, nod: -0.16, pose: i === 0 ? 'head' : 'rest', right: i === 1 ? 'chin' : undefined }); S.over('nb' + i, p, n, t, { h: 2.36, k: 0.58, pop: sat((v + 0.15 - i * 0.15) * 5) }); });
  return { ...cam([0.1, 1.45, 4.9], [0.05, 1.7, 0], [0.0, 1.8, 4.4], [0.05, 1.85, 0], u), dof: 0.35, focus: 4.6 };
} },
// ===== Pip
{ name: 'my little brother', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(12, 1);
  pip(S, t, { x: -0.2, z: 0.15, ry: 0.15, mood: 'calm', ly: u > 0.5 ? -0.6 : 0.4, pose: 'hold' });
  leo(S, t, { x: mix(-1.4, -0.76, easeOut(u * 1.4)), z: -0.1, ry: 0.75, walk: u < 0.6 ? 0.8 : 0, mood: 'surprise' });
  return { ...cam([0.35, 1.95, 5.9], [0.07, 1.35, -0.6], [0.2, 1.8, 5.35], [0.06, 1.3, -0.5], u), dof: 0.2, focus: 4.6 };
} },
{ name: 'got a one', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(12, 1);
  const p = pip(S, t, { x: -0.2, z: 0.15, ry: 0.12, mood: v > 0.45 ? 'smile' : 'calm', ly: -0.7, pose: 'rest' });
  one(S, t, p, { pop: sat((v - 0.3) * 4) });
  return { sh: 40, capY: 1060, ...cam([0.15, 1.45, 2.9], [-0.2, 1.38, 0.15], [-0.08, 1.38, 2.45], [-0.2, 1.4, 0.15], u), dof: 0.9, focusAt: [-0.2, 1.2, 0.35], flash: flashAt(v, 0.34, 0.2, 0.35), zoom: 0.45 * flashAt(v, 0.34, 0.24, 1) };
} },
// ===== mirror
{ name: 'your own number', set: 'bath', fn(S, u, v, t) {
  S.on(); const o = { x: -0.34, z: 0.25, ry: Math.PI, mood: 'think', ly: -1, nod: -0.2 + 0.05 * Math.sin(v * 7), turn: 0.22 * Math.sin(v * 5), left: v > 0.5 ? 'head' : 'rest' };
  leo(S, t, o); S.reflect('refL', 'leo', t, o);
  return { ...cam([1.45, 1.9, 2.5], [-0.55, 1.78, -1.5], [1.3, 1.95, 2.2], [-0.52, 1.84, -1.5], u), dof: 0.45, focusAt: [-0.34, 1.55, -2.05] };
} },
{ name: 'not even a mirror', set: 'bath', fn(S, u, v, t) {
  S.on(); const o = { x: -0.46, z: 0.25, ry: Math.PI, mood: 'frown', ly: -0.8, nod: -0.1 };
  leo(S, t, o); S.reflect('refL', 'leo', t, o);
  // Pip steps into the doorway behind the camera: we only meet him in the glass
  const k = easeOut(v / 0.45); const r = S.reflect('refP', 'pip', t, { x: mix(-1.35, -1.5, k), z: mix(1.9, 1.0, k), ry: Math.PI - 0.3, walk: v < 0.4 ? 0.8 : 0, mood: 'smile', s: 0.9 }); one(S, t, r, { pop: sat((v - 0.2) * 5), k: 0.68 });
  return { ...cam([1.3, 1.9, 2.35], [-0.58, 1.74, -1.5], [1.22, 1.86, 2.1], [-0.6, 1.74, -1.5], u), dof: 0.25, focusAt: [-0.46, 1.5, -2.05] };
} },
// ===== the guess
{ name: 'late news', set: 'tv', fn(S, u, v, t) {
  S.on(); const a = S.who('anchor').set(t, { x: 0, z: 0.05, mood: 'frown', talk: true, right: [[0.36, 0.92, 0.3], [0.14, 0.9, 0.5]], left: [[0.36, 0.92, 0.3], [0.14, 0.9, 0.5]] });
  S.over('an', a, '85', t, { h: 2.24, k: 0.62 }); S.band((v - 0.25) * 5);
  return { ...cam([0.25, 1.75, 5.9], [0, 1.62, 0.5], [0.05, 1.68, 5.4], [0, 1.6, 0.5], u), zoom: 0.4 * flashAt(v, 0, 0.25, 1), flash: flashAt(v, 0, 0.18, 0.4) };
} },
{ name: 'days left', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(12, 20);
  leo(S, t, { x: -0.42, z: 0.2, ry: 0.35, mood: 'panic', turn: 0.65 * easeOut(v * 4), lx: 0.9, right: 'fear', left: 'fear' });
  const p = pip(S, t, { x: 0.38, z: 0.42, ry: -0.2, mood: 'smile', pose: 'rest' }); one(S, t, p);
  return { ...cam([0.15, 1.6, 4.1], [0, 1.4, 0.2], [0.1, 1.55, 3.5], [0.02, 1.42, 0.2], u), dof: 0.35, focus: 3.5, shake: 0.008 * (1 - u) };
} },
{ name: 'until midnight', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(0 + 0, 20 + v * 26);
  leo(S, t, { x: -0.6, z: -0.15, ry: 0.2, mood: 'frown', ly: -1, nod: -0.1 });
  return { ...cam([1.15, 2.33, 2.2], [1.08, 2.53, -1.75], [1.12, 2.58, 0.9], [1.1, 2.62, -1.75], u), dof: 0.7, focusAt: [1.12, 2.68, -1.75], over: (g) => pill(g, 'UNTIL MIDNIGHT', 360, 205, v * 4, '#ff4a50') };
} },
{ name: 'save him', set: 'home', fn(S, u, v, t) {
  S.day(); S.clock(8, 0); const k = easeOut(v / 0.35);
  const p = pip(S, t, { x: 0.22, z: 0.5, ry: -0.1, mood: v > 0.35 ? 'surprise' : 'calm' }); one(S, t, p);
  leo(S, t, { x: mix(-1.1, -0.28, k), z: 0.28, ry: 0.75, walk: v < 0.3 ? 1 : 0, lean: 0.16 * k, mood: 'angry', right: 'reach', left: 'hug' });
  return { ...cam([0.3, 1.6, 3.9], [0, 1.3, 0.4], [0.05, 1.52, 3.3], [0, 1.33, 0.4], u), dof: 0.45, focus: 3.0, over: (g) => speed(g, t, 1 - u * 1.6) };
} },
// ===== childproofing
{ name: 'toaster', set: 'home', fn(S, u, v, t) {
  S.day(); S.clock(9, 0); const q = back(sat((v - 0.45) * 3.4)), k = sat(q);
  const a = [[0.52, 1.15, -0.05], [0.98, 1.38, -0.55]], b = [[0.46, 1.22, 0.14], [0.56, 1.6, 0.34]];
  const n = leo(S, t, { x: 0.98, z: -0.68, ry: 0.35, mood: v > 0.5 ? 'grin' : 'angry', right: [L(a[0], b[0], k), L(a[1], b[1], k)], left: v > 0.5 ? 'hips' : 'rest', lx: v > 0.5 ? 0 : 0.8 });
  n.updateMatrixWorld(true); const hand = n.localToWorld(n.hand(1).clone()); const socket = V(2.12, 1.4, -1.66);
  const plug = socket.clone().lerp(hand.clone().add(V(0.03, 0.06, 0.02)), sat((v - 0.45) * 5)); S.plug(plug); S.cord(plug); S.spark(v > 0.45 && v < 0.72 ? 1 - (v - 0.45) * 3 : 0);
  return { ...cam([1.25, 1.85, 3.2], [1.45, 1.38, -1.2], [1.4, 1.72, 2.75], [1.47, 1.4, -1.2], u), dof: 0.45, focus: 3.8, shake: v > 0.45 && v < 0.65 ? 0.015 : 0, flash: flashAt(v, 0.47, 0.14, 0.4), whipIn: v };
} },
{ name: 'scissors', set: 'home', fn(S, u, v, t) {
  S.day(); S.clock(9, 5); const drop = ease((v - 0.4) / 0.55);
  S.lid(v < 0.95 ? 1 : 1 - easeOut((v - 0.95) * 8)); S.lock(back(sat((v - 1.1) * 7)));
  if (v < 0.96) S.scissors(V(2.48, mix(1.84, 1.2, drop), -1.3), mix(2.6, Math.PI, drop), 1.25);
  leo(S, t, { x: 1.78, z: -0.98, ry: 0.55, mood: v > 1.05 ? 'smug' : 'think', lx: 0.8, right: v < 0.96 ? [[0.42, 1.28, 0.05], [0.72, mix(1.86, 1.45, drop), -0.1]] : 'hips' });
  return { ...cam([1.85, 2.0, 2.0], [2.12, 1.52, -1.3], [2.0, 1.86, 1.6], [2.18, 1.48, -1.32], u), dof: 0.45, focusAt: [2.4, 1.35, -1.25], whipIn: v, shake: v > 1.0 && v < 1.15 ? 0.012 : 0 };
} },
{ name: 'every pillow', set: 'home', fn(S, u, v, t) {
  S.day(); S.clock(10, 0);
  const p = pip(S, t, { x: -0.08, z: 0.55, ry: 0.05, mood: u > 0.4 ? 'deadpan' : 'surprise', right: 'shrug', left: 'shrug' }); S.pillows(p, sat(u * 1.12)); one(S, t, p, { h: 2.55 });
  leo(S, t, { x: 0.76, z: 0.08, ry: -0.75, mood: 'angry', right: [[0.4, 1.1, 0.3], [0.25 + 0.2 * Math.sin(t * 21), 1.25, 0.6]], left: [[0.4, 1.1, 0.3], [0.25 - 0.2 * Math.sin(t * 21), 1.15, 0.6]] });
  return { ...cam([-0.25, 1.55, 4.4], [0.18, 1.24, 0.45], [0.0, 1.46, 4.1], [0.16, 1.26, 0.45], u), dof: 0.35, focus: 3.7, over: (g) => speed(g, t, 0.55) };
} },
{ name: 'we owned', set: 'home', fn(S, u, v, t) {
  S.day(); S.clock(10, 10);
  const p = pip(S, t, { x: 0.28, z: 0.6, ry: -0.1, mood: 'deadpan', right: 'shrug', left: 'shrug', blink: v > 0.45 && v < 0.57 }); S.pillows(p, 1); one(S, t, p, { h: 2.55 });
  leo(S, t, { x: -0.6, z: 0.18, ry: 0.45, mood: 'grin', right: 'hips', left: 'hips' });
  return { ...cam([0.05, 1.7, 4.5], [-0.12, 1.3, 0.4], [0.0, 1.65, 4.9], [-0.12, 1.33, 0.4], u), dof: 0.15, focus: 4.4 };
} },
// ===== the stare
{ name: 'did not care', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(9, 30);
  const p = pip(S, t, { x: 0.2, z: 0.6, ry: -0.15, mood: 'deadpan', ly: v > 0.65 ? -1 : 0 }); S.pillows(p, 1); one(S, t, p, { h: 2.55 });
  return { sh: 30, capY: 1050, ...cam([0.15, 1.4, 3.0], [0.2, 1.34, 0.6], [0.18, 1.36, 2.65], [0.2, 1.36, 0.6], u), dof: 1, focusAt: [0.2, 1.15, 0.85] };
} },
{ name: 'above my head', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(10, 40); const k = ease((v - 0.55) / 1.1);
  leo(S, t, { x: -0.36, z: 0.15, ry: 0.55, mood: u > 0.45 ? 'think' : 'calm', right: u > 0.6 ? 'head' : 'rest', lx: 0.5, ly: u > 0.6 ? -0.8 : 0.3 });
  const p = pip(S, t, { x: 0.46, z: 0.62, ry: -0.95, mood: 'calm', lx: -0.35, ly: -1, nod: -0.3, blink: false }); S.pillows(p, 1); one(S, t, p, { h: 2.6, k: 0.5 });
  S.unseen(V(-0.36, 2.3, 0.15), sat((v - 1.15) * 3));
  return { ...cam([0.35, 1.2, 4.2], [0.14, 1.3, 0.45], [0.15, 1.45, 4.45], [0.12, 1.7, 0.3], k, { linear: true }), dof: 0.3, focus: 3.9 };
} },
{ name: "what's mine", set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(11, 5);
  leo(S, t, { x: -0.2, y: -0.2, z: 0.35, ry: 0.5, mood: u > 0.5 ? 'smile' : 'think', talk: v < 1.0, lx: 0.5, ly: 0.2, right: v < 0.9 ? 'head' : 'chin', tilt: 0.08 });
  return { sh: 70, capY: 1050, ...cam([0.55, 1.55, 2.85], [-0.2, 1.48, 0.35], [0.4, 1.5, 2.45], [-0.2, 1.5, 0.35], u), dof: 1, focusAt: [-0.1, 1.35, 0.65] };
} },
{ name: 'a big one', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(11, 6);
  const p = pip(S, t, { x: 0.35, z: 0.6, ry: -0.35, mood: 'smile', talk: v < 0.75, lx: v < 0.25 ? -0.5 : 0.9, right: 'cheer', tilt: 0.1 }); S.pillows(p, 1); one(S, t, p, { h: 2.55 });
  return { sh: 40, capY: 1050, ...cam([1.05, 1.3, 2.85], [0.34, 1.32, 0.6], [0.9, 1.32, 2.55], [0.34, 1.33, 0.6], u), dof: 1, focusAt: [0.25, 1.15, 0.9] };
} },
{ name: 'terrible at lying', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(11, 7);
  const dart = [-0.9, 0.9, -0.6, 0.8, 0.9][Math.floor(v * 4.2) % 5];
  const p = pip(S, t, { x: 0.3, z: 0.6, ry: -0.1, mood: v > 1.05 ? 'panic' : 'smile', lx: dart, ly: -0.3, sweat: sat(v / 1.5) + 0.01, blink: Math.floor(v * 9) % 7 === 3 }); S.pillows(p, 1);
  return { sh: 60, capY: 1080, ...cam([0.22, 1.2, 2.2], [0.3, 1.16, 0.6], [0.27, 1.17, 1.75], [0.3, 1.15, 0.6], u), dof: 1, focusAt: [0.3, 1.12, 0.9], warm: 0.2 };
} },
// ===== midnight again
{ name: 'midnight again', set: 'home', fn(S, u, v, t) {
  S.late(); const hit = v > 0.55; S.clock(hit ? 12 : 11, hit ? 0 : 59 + v * 0.9);
  return { ...cam([1.35, 2.53, 1.5], [1.12, 2.65, -1.75], [1.12, 2.66, 0.35], [1.12, 2.66, -1.75], u), dof: 0.7, focusAt: [1.12, 2.68, -1.75], flash: flashAt(v, 0.55, 0.3, 0.75), shake: hit && v < 0.8 ? 0.02 : 0 };
} },
{ name: 'Pip was fine', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(12, 1);
  leo(S, t, { x: -0.52, z: 0.1, ry: 0.5, mood: v > 0.25 ? 'laugh' : 'panic', right: v > 0.25 ? 'cheer' : 'fear', left: v > 0.25 ? 'cheer' : 'fear' });
  const p = pip(S, t, { x: 0.36, z: 0.58, ry: -0.15, mood: 'laugh', talk: 0, right: [[0.34, 1.12, 0.3], [0.08, 1.34, 0.46]], tilt: 0.1 }); S.pillows(p, 1); one(S, t, p, { h: 2.55 });
  return { ...cam([0.05, 1.6, 4.5], [0.0, 1.35, 0.4], [0.1, 1.55, 4.15], [0.02, 1.37, 0.4], u), dof: 0.3, focus: 4.0 };
} },
{ name: 'the one stays', set: 'home', fn(S, u, v, t) {
  S.late(); S.clock(12, 2);
  const p = pip(S, t, { x: 0.3, z: 0.6, ry: -0.1, mood: 'calm', blink: v > 0.3, tilt: 0.12 * ease(u * 2) }); S.pillows(p, 1); one(S, t, p, { h: 2.55, k: 0.66 });
  return { ...cam([-0.25, 1.4, 3.1], [0.3, 1.4, 0.6], [-0.05, 1.5, 2.4], [0.3, 1.52, 0.6], u), dof: 0.8, focusAt: [0.3, 1.6, 0.65] };
} },
// ===== the storm
{ name: 'lost in the storm', set: 'street', fn(S, u, v, t) {
  const bolt = flashAt(v, 0.05, 0.3, 1) + flashAt(v, 1.35, 0.35, 1); S.storm(t, bolt);
  const x = mix(0.85, -0.05, ease(u)); const n = vale(S, t, { x, z: 0.1, ry: -0.75 + 1.0 * ease((u - 0.65) * 3), walk: u < 0.75 ? 0.75 : 0, lean: 0.12, mood: v > 1.35 ? 'panic' : 'frown', right: v > 1.35 ? 'reach' : [[0.34, 1.0, 0.28], [0.18, 1.12, 0.46]], left: 'hug' });
  const fly = Math.max(0, v - 1.35); S.umbrella(x + 0.12 - fly * 2.2, 2.28 + fly * 1.5, 0.35, 0.3 + fly * 6);
  return { ...cam([-0.6, 1.9, 6.0], [0.1, 1.45, -0.2], [0.15, 1.65, 4.6], [0, 1.45, -0.1], u), dof: 0.3, focus: 5, flash: bolt * 0.22, shake: v > 1.35 && v < 1.7 ? 0.025 : 0.004, whipIn: v };
} },
{ name: 'her number was six', set: 'street', fn(S, u, v, t) {
  S.storm(t, flashAt(v, 0.75, 0.3, 0.6));
  const n = vale(S, t, { x: -0.05, z: 0.1, ry: 0.15 + 0.35 * Math.sin(v * 5), mood: 'panic', right: 'fear', left: 'hug', lx: Math.sin(v * 8), tilt: 0.05 }); six(S, t, n, { pop: sat(v * 5) });
  return { sh: 90, capY: 1070, ...cam([0.25, 1.75, 3.2], [-0.05, 1.72, 0.1], [0.05, 1.82, 2.55], [-0.05, 1.8, 0.1], u), dof: 0.8, focusAt: [-0.05, 1.5, 0.4], zoom: 0.4 * flashAt(v, 0.55, 0.25, 1) };
} },
{ name: 'exactly six', set: 'street', fn(S, u, v, t) {
  S.storm(t); S.mood(['#5560a8', '#16122c', 0.8, '#a8b8ff', 0.6]);
  const spots = [[-0.62, 0.7], [0.62, 0.7], [0.0, -0.25], [-0.78, -1.05], [0.8, -1.1], [0.05, -1.75]];
  let n = 0; spots.forEach(([x, z], i) => { const at = 0.1 + i * 0.19; if (v < at) return; n++; const p = S.who(SEARCH[i]).set(t + i * 0.7, { x, z, s: 0.82, ry: -x * 0.25, walk: 0.55, mood: 'frown', right: 'torch', talk: i % 2 === 0 }); S.torch('t' + i, p, 1, V(x * 0.4 + Math.sin(t * 3.4 + i * 2) * 0.5, 0.5, z + 3), easeOut((v - at) * 8)); });
  return { ...cam([0, 3.3, 5.6], [0, 0.95, -0.4], [0, 3.0, 5.2], [0, 1.0, -0.4], u), dof: 0.1, focus: 6, over: (g) => pill(g, n + (n === 1 ? ' PERSON' : ' PEOPLE'), 360, 205, 1, '#ffd53e') };
} },
{ name: 'went looking', set: 'street', fn(S, u, v, t) {
  S.storm(t);
  const m = vale(S, t, { x: 0.05, z: -1.25, ry: 0.0, mood: u > 0.55 ? 'smile' : 'surprise', right: 'shrug' }); six(S, t, m);
  [[-1.15, 1.2], [1.15, 1.25], [-0.55, 1.75], [0.6, 1.8], [-1.35, 0.2], [1.35, 0.25]].forEach(([x, z], i) => { const k = ease(u * 1.1); const px = mix(x, x * 0.78, k), pz = mix(z, z - 0.7, k); const p = S.who(SEARCH[i]).set(t + i * 0.7, { x: px, z: pz, s: 0.82, ry: Math.atan2(0.05 - px, -1.25 - pz), walk: 0.8, mood: 'surprise', right: 'torch' }); S.torch('t' + i, p, 1, V(0.05, 1.0, -1.25), 0.5, { light: 0.25 }); });
  return { ...cam([0.5, 2.9, 5.8], [0, 1.15, -0.3], [0.2, 2.6, 5.0], [0.02, 1.25, -0.5], u), dof: 0.2, focus: 5.5 };
} },
// ===== the clue
{ name: 'never days', set: 'home', fn(S, u, v, t) {
  S.late(); S.mood(['#7f8ce0', '#241a38', 0.9, '#b8c8ff', 0.9]); S.clock(1, 0);
  leo(S, t, { x: -0.1, z: 0.6, ry: 0.08, mood: v > 0.75 ? 'surprise' : 'think', right: 'chin', ly: v > 0.75 ? 0 : -0.6, blink: v > 0.45 && v < 0.56 });
  return { sh: 80, capY: 1070, ...cam([0.05, 1.55, 3.2], [-0.1, 1.5, 0.6], [-0.06, 1.54, 2.3], [-0.1, 1.53, 0.6], u, { linear: true }), dof: 1, focusAt: [-0.1, 1.45, 0.95], vig: 1.8, zoom: 0.3 * flashAt(v, 0.75, 0.3, 1) };
} },
{ name: 'how many people', set: 'street', fn(S, u, v, t) {
  S.calm(); S.still(); S.mood(['#aab6f0', '#33264a', 1.2, '#ffe0bc', 1.1]);
  const m = vale(S, t, { x: 0, z: 0.1, mood: 'smile', ly: -0.5 }); six(S, t, m, { h: 2.42 });
  let n = 0; [0, 1, 2, 3, 4, 5].forEach((i) => { const a = i * Math.PI / 3 + 0.52 + u * 0.12; const x = Math.sin(a) * 1.12, z = 0.1 + Math.cos(a) * 1.12; const p = S.who(SEARCH[i]).set(t + i, { x, z, s: 0.72, ry: a + Math.PI, mood: 'smile', right: 'torch' }); S.torch('t' + i, p, 1, V(x * 0.15, 0.15, 0.1 + (z - 0.1) * 0.15), v > 0.15 + i * 0.16 ? 1 : 0.12, { light: 0.5 }); });
  return { ...cam([0.0, 7.2, 4.6], [0, 0.75, 0.15], [0.0, 6.4, 3.7], [0, 0.95, 0.1], u), dof: 0, vig: 1.5 };
} },
{ name: 'looking for you', set: 'street', fn(S, u, v, t) {
  S.calm(); S.still(); S.mood(['#c0c6ff', '#4a3250', 1.35, '#ffdcb0', 1.35]);
  const m = vale(S, t, { x: 0, z: 0.35, mood: 'laugh', right: 'hug', left: 'hug' }); six(S, t, m);
  [[-0.5, 0.2, 0.55], [0.52, 0.22, -0.55], [-0.82, -0.5, 0.4], [0.84, -0.52, -0.4], [-0.35, -0.85, 0.15], [0.38, -0.88, -0.15]].forEach(([x, z, ry], i) => S.who(SEARCH[i]).set(t + i, { x, z, s: i > 3 ? 0.98 : 0.82, ry, mood: i % 2 ? 'laugh' : 'smile', right: i < 2 ? 'hug' : i % 2 ? 'cheer' : 'wave' }));
  return { ...cam([0.1, 1.95, 4.0], [0, 1.6, 0.2], [0.0, 1.9, 4.7], [0, 1.58, 0.2], u), dof: 0.5, focusAt: [0, 1.5, 0.6], warm: 0.5 };
} },
{ name: "Pip's one", set: 'home', fn(S, u, v, t) {
  S.day(); S.mood(['#ffe6c8', '#8a5050', 1.5, '#ffd098', 1.5]); S.clock(5, 0);
  const p = pip(S, t, { x: 0.1, z: 0.65, ry: -0.2, mood: 'smile', lx: -0.5, ly: -0.8, nod: -0.15 }); one(S, t, p, { k: 0.7, pop: 0.6 + 0.4 * sat(v * 4) });
  return { sh: 50, capY: 1070, ...cam([0.05, 1.45, 2.7], [0.1, 1.45, 0.65], [0.08, 1.55, 2.25], [0.1, 1.55, 0.65], u), dof: 1, focusAt: [0.1, 1.3, 0.8], warm: 0.6, flash: flashAt(v, 0, 0.3, 0.7) };
} },
{ name: 'was me', set: 'home', fn(S, u, v, t) {
  S.day(); S.mood(['#ffe6c8', '#8a5050', 1.5, '#ffd098', 1.5]); S.clock(5, 0);
  leo(S, t, { x: -0.36, z: 0.3, ry: 0.5, mood: v > 0.5 ? 'smile' : 'surprise', lx: 0.8, ly: 0.2, tear: sat((v - 0.45) / 0.8), right: 'hug', tilt: 0.08 });
  const p = pip(S, t, { x: 0.42, z: 0.55, ry: -0.65, mood: 'smile', lx: -0.5, ly: -0.7, nod: -0.15 }); one(S, t, p, { k: 0.66 });
  return { ...cam([0.1, 1.55, 3.5], [0.02, 1.45, 0.4], [0.05, 1.55, 4.0], [0.02, 1.43, 0.4], u), dof: 0.6, focus: 3.3, warm: 0.5 };
} },
// ===== upstairs
{ name: 'ran upstairs', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 10);
  const p = pip(S, t, { x: 0.42, z: -0.35, ry: -0.7, mood: u > 0.55 ? 'surprise' : 'calm', lx: -0.7 }); one(S, t, p);
  leo(S, t, { x: mix(-1.9, -0.55, easeOut(u)), z: mix(0.9, 0.05, easeOut(u)), ry: 1.15, walk: u < 0.82 ? 1 : 0, lean: 0.2 * (1 - u), mood: 'panic', right: 'reach' });
  return { ...cam([-0.5, 1.7, 5.0], [-0.2, 1.3, -0.4], [0.2, 1.65, 4.6], [0.24, 1.32, -0.5], u), dof: 0.15, focus: 4.5, over: (g) => speed(g, t, 1 - u), whipIn: v };
} },
{ name: 'really', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 11);
  leo(S, t, { x: -0.45, y: -0.18, z: 0.12, ry: 0.95, mood: v > 1.1 ? 'frown' : 'panic', talk: v > 0.05 && v < 1.4, right: 'hold', left: 'hold', lx: 0.6, lean: 0.12 });
  const p = pip(S, t, { x: 0.4, z: 0.25, ry: -0.9, mood: 'sad', lx: -0.4, ly: v > 1.1 ? 0.9 : -0.3, nod: v > 1.1 ? 0.18 : 0 }); one(S, t, p);
  return { ...cam([0.15, 1.5, 3.9], [0.08, 1.32, 0.15], [0.1, 1.45, 3.35], [0.06, 1.34, 0.15], u), dof: 0.55, focus: 3.0 };
} },
{ name: 'did not say it', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 11);
  const p = pip(S, t, { x: 0.2, z: 0.3, ry: -0.15, mood: 'sad', ly: 1, nod: 0.2 * ease(u * 2), right: 'hold', left: 'hold' }); one(S, t, p);
  return { sh: 110, capY: 1080, ...cam([0.15, 1.35, 2.6], [0.2, 1.32, 0.3], [0.18, 1.3, 2.25], [0.2, 1.33, 0.3], u), dof: 1, focusAt: [0.2, 1.1, 0.5] };
} },
{ name: 'he drew it', set: 'paper', fn(S, u, v, t) {
  S.on(); const tip = S.draw(mix(0.45, 1.0, u)); S.hand(tip.clone().add(V(Math.sin(t * 40) * 0.012, Math.cos(t * 33) * 0.012, 0)));
  return { ...cam([0.12, -0.28, 3.5], [0.02, -0.02, 0], [0.05, -0.12, 3.15], [0.0, 0.0, 0], u), dof: 0.2, focus: 3.3, whipIn: v };
} },
{ name: 'zero, drawn', set: 'paper', fn(S, u, v, t) {
  S.on(); const k = sat(v / 0.42); const tip = S.draw(1 + k); if (k < 1) S.hand(tip.clone().add(V(0, 0, 0)));
  return { ...cam([-0.1, 0.2, 2.9], [-0.15, 0.2, 0], [-0.25, 0.38, 1.9], [-0.26, 0.4, 0], easeOut(v / 0.55)), dof: 0.4, focusAt: [-0.26, 0.4, 0], zoom: 0.4 * flashAt(v, 0.2, 0.25, 1), vig: 1.4 };
} },
{ name: 'zero', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 12);
  const n = leo(S, t, { x: -0.1, z: 0.25, ry: 0.05, mood: 'surprise', blink: false, ly: -0.8 }); zero(S, t, n, { pop: sat(v * 6), k: 0.82 });
  return { sh: 0, capY: 1060, ...cam([0.0, 1.75, 3.4], [-0.1, 1.75, 0.25], [-0.05, 1.8, 3.9], [-0.1, 1.74, 0.25], u, { out: true }), dof: 0.7, focusAt: [-0.1, 1.55, 0.55], flash: flashAt(v, 0, 0.2, 0.55), shake: v < 0.3 ? 0.03 : 0, vig: 1.7 };
} },
{ name: 'pointed', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 12); const k = easeOut(v / 0.4);
  const p = pip(S, t, { x: -0.18, z: -0.05, ry: 0.15, mood: 'sad', lx: 0.9 * k, turn: 0.45 * k, right: [L([0.36, 0.86, 0.02], [0.46, 1.16, -0.06], k), L([0.36, 0.64, 0.07], [0.76, 1.42, -0.3], k)] }); one(S, t, p);
  return { ...cam([-0.45, 1.45, 3.5], [0.18, 1.35, -0.5], [-0.3, 1.5, 3.1], [0.5, 1.45, -1.0], ease((u - 0.2) * 1.4)), dof: 0.35, focus: 3.3 };
} },
{ name: 'the sign', set: 'upstairs', fn(S, u, v, t) {
  S.night();
  return { ...cam([0.65, 1.6, 1.35], [0.98, 1.58, -1.68], [0.96, 1.6, 0.4], [0.98, 1.6, -1.68], u, { out: true }), dof: 0.4, focusAt: [0.98, 1.6, -1.67] };
} },
{ name: 'on Tuesday', set: 'upstairs', fn(S, u, v, t) {
  S.memory(); S.clock(4, 0);
  const n = leo(S, t, { x: 0.52, z: -0.75, ry: -0.65, mood: 'angry', talk: v > 0.5, right: 'hold', left: 'point' });
  n.updateMatrixWorld(true); S.signFree(n.localToWorld(n.hand(1).clone()).add(V(0.02, 0.08, 0.09)), -0.15, 0.82);
  const p = pip(S, t, { x: -0.5, z: -0.05, ry: 1.05, mood: 'surprise', right: 'torch' }); S.torch('mem', p, 1, V(0.6, 1.0, -0.5), 0);
  return { ...cam([-0.4, 1.85, 4.2], [0.05, 1.3, -0.5], [-0.15, 1.75, 3.55], [0.08, 1.32, -0.55], u), dof: 0.3, focus: 4.0, warm: 1, flash: flashAt(v, 0, 0.35, 0.9), vig: 1.7, over: (g) => pill(g, 'TUESDAY', 360, 205, (v - 0.15) * 4) };
} },
{ name: 'never come looking', set: 'upstairs', fn(S, u, v, t) {
  S.memory(); S.clock(4, 0); const k = easeOut(v / 0.22);
  S.signFree(V(mix(0.6, 0.98, k), mix(1.35, 1.6, k), mix(-1.2, -1.66, k)), mix(-0.3, -0.04, k));
  leo(S, t, { x: 0.14, z: -0.85, ry: 0.15, mood: 'angry', talk: v < 1.35, right: v < 0.5 ? [[0.45, 1.25, -0.1], [0.66, 1.5, -0.5]] : 'point', left: 'hips', lean: 0.08 });
  pip(S, t, { x: -0.38, z: 0.55, ry: 2.5, mood: 'sad', turn: 0.2, nod: 0.2 * ease((u - 0.5) * 2) });
  return { ...cam([0.25, 1.7, 3.0], [0.5, 1.45, -1.1], [0.45, 1.65, 2.35], [0.6, 1.5, -1.2], u), dof: 0.3, focusAt: [0.5, 1.5, -1.0], warm: 1, vig: 1.7, shake: v < 0.3 ? 0.02 : 0, over: (g) => pill(g, 'TUESDAY', 360, 205, 1) };
} },
{ name: 'does what I say', set: 'upstairs', fn(S, u, v, t) {
  S.night(); S.clock(2, 12);
  const p = pip(S, t, { x: 0.1, z: 0.3, ry: -0.05, mood: 'sad', ly: -0.5, lx: -0.3, tear: sat((v - 0.2) / 1.2), nod: v > 0.55 && v < 1.15 ? 0.2 * Math.sin((v - 0.55) * 10.5) : 0 }); one(S, t, p);
  return { sh: 110, capY: 1080, ...cam([0.15, 1.4, 2.8], [0.1, 1.36, 0.3], [0.12, 1.3, 2.15], [0.1, 1.33, 0.3], u), dof: 1, focusAt: [0.1, 1.1, 0.55] };
} },
{ name: 'tore it down', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S); const k = back(sat((v - 0.45) * 3));
  const a = 0.17 + 0.3 * sat(k), n = leo(S, t, { x: 0.62, z: -0.7, ry: -0.05, mood: v > 0.45 ? 'angry' : 'frown', right: [[0.38, 1.0, 0.24], [a, 1.04 + 0.2 * k, 0.45]], left: [[0.38, 1.0, 0.24], [a, 1.04 - 0.1 * k, 0.45]] });
  n.updateMatrixWorld(true); const hr = n.localToWorld(n.hand(1).clone()).add(V(-0.05 + 0.08 * sat(k), 0, 0.07)), hl = n.localToWorld(n.hand(-1).clone()).add(V(0.05 - 0.08 * sat(k), 0, 0.07));
  if (v < 0.45) S.signFree(hr.clone().add(hl).multiplyScalar(0.5), 0, 0.9); else S.torn(hl, hr, 0.55 * k, -0.45 * k);
  return { ...cam([0.35, 1.55, 3.0], [0.62, 1.3, -0.7], [0.5, 1.45, 2.4], [0.62, 1.28, -0.7], u), dof: 0.6, focusAt: [0.62, 1.15, -0.2], flash: flashAt(v, 0.47, 0.18, 0.4), shake: v > 0.45 && v < 0.7 ? 0.025 : 0 };
} },
{ name: 'sorry', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S); S.clock(2, 13);
  const n = leo(S, t, { x: -0.42, y: -0.22, z: 0.15, ry: 0.85, mood: 'sad', talk: v > 0.1 && v < 1.0, tear: sat((v - 0.3) / 1.0), lx: 0.6, right: 'hug', nod: 0.12 }); zero(S, t, n, { h: 2.3, k: 0.56 });
  const p = pip(S, t, { x: 0.42, z: 0.28, ry: -0.8, mood: 'calm', lx: -0.5, ly: -0.2 }); one(S, t, p);
  return { ...cam([0.15, 1.55, 4.1], [-0.07, 1.37, 0.2], [0.05, 1.5, 3.6], [-0.07, 1.38, 0.2], u), dof: 0.5, focus: 3.5 };
} },
{ name: 'thought about it', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S); S.clock(2, 13 + v * 2);
  const p = pip(S, t, { x: -0.42, z: 0.0, ry: 0.18, mood: 'think', right: 'chin', ly: -0.8, lx: Math.sin(v * 2.6) * 0.8, tilt: 0.14 * Math.sin(v * 2.4), blink: false }); one(S, t, p);
  return { ...cam([-0.3, 1.5, 3.4], [-0.42, 1.35, 0.0], [-0.4, 1.4, 2.85], [-0.42, 1.3, 0.0], u), dof: 0.5, focusAt: [-0.42, 1.1, 0.2] };
} },
{ name: 'very long time', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S);
  pip(S, t, { x: -0.1, z: 0.3, ry: 0.0, mood: u > 0.78 ? 'smile' : 'deadpan', lx: 0, blink: v > 0.6 && v < 0.74 });
  return { sh: 90, capY: 1070, ...cam([-0.1, 1.14, 2.5], [-0.1, 1.08, 0.3], [-0.1, 1.12, 2.05], [-0.1, 1.07, 0.3], u, { linear: true }), dof: 1, focusAt: [-0.1, 1.12, 0.6], vig: 1.5 };
} },
{ name: 'flashlight', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S); const on = v > 0.85 ? 1 : 0, k = easeOut(v / 0.4);
  const p = pip(S, t, { x: -0.05, z: 0.2, ry: 0.15, mood: v > 0.9 ? 'grin' : 'smile', right: [L([0.36, 0.86, 0.02], [0.4, 1.0, 0.24], k), L([0.36, 0.64, 0.07], [0.3, 1.04, 0.52], k)] }); one(S, t, p);
  S.torch('pt', p, 1, V(mix(0.55, 0.15, ease((v - 0.9) * 2)), mix(1.8, 1.35, ease((v - 0.9) * 2)), 2.6), on);
  return { ...cam([0.25, 1.35, 3.3], [0.0, 1.2, 0.2], [0.12, 1.28, 2.7], [0.02, 1.22, 0.2], u), dof: 0.7, focusAt: [0, 1.1, 0.45], flash: flashAt(v, 0.86, 0.22, 0.65) };
} },
{ name: 'go hide', set: 'upstairs', fn(S, u, v, t) {
  S.night(); noSign(S);
  const p = pip(S, t, { x: 0.3, z: 0.45, ry: -0.25, mood: 'grin', talk: true, right: 'eyes', left: 'eyes', blink: true }); one(S, t, p);
  const q = ease((v - 0.35) / 1.2); const n = leo(S, t, { x: mix(0.85, 1.72, q), z: mix(-0.35, -0.65, q), ry: mix(-0.35, 1.9, ease((v - 0.25) * 3)), walk: v > 0.35 && v < 1.55 ? 0.9 : 0, mood: 'smile' }); zero(S, t, n, { k: 0.5 });
  return { ...cam([0.45, 1.85, 6.0], [0.72, 1.32, -0.4], [0.7, 1.75, 5.6], [0.86, 1.3, -0.45], u), dof: 0.15, focus: 5.6 };
} },
// ===== hide and seek
{ name: 'in the dark', set: 'wardrobe', fn(S, u, v, t) {
  S.dark(0.1); S.doorsHidden(true);
  const n = leo(S, t, { x: 0, y: -0.15, z: -0.25, mood: 'calm', ly: 0.2, right: 'hug', left: 'hug', blink: v > 0.7 && v < 0.82 }); zero(S, t, n, { k: 0.66 });
  return { sh: 60, capY: 1070, ...cam([0, 1.75, 3.1], [0, 1.65, -0.25], [0, 1.7, 2.75], [0, 1.65, -0.25], u), exp: 0.95, vig: 1.8, over: (g) => slats(g, t), fadeIn: v };
} },
{ name: 'so long', set: 'wardrobe', fn(S, u, v, t) {
  const s = u < 0.65 ? -9 : mix(-0.35, 0.55, ease((u - 0.65) / 0.35)); S.dark(sat((u - 0.65) * 3) * 0.7); S.doorsHidden(true);
  const n = leo(S, t, { x: 0, y: -0.15, z: -0.25, mood: u > 0.72 ? 'surprise' : 'sad', ly: u > 0.72 ? 0 : 0.8, lx: u > 0.72 ? -0.7 : 0, right: 'hug', left: 'hug', blink: false }); zero(S, t, n, { k: 0.6 });
  return { sh: 10, capY: 1090, ...cam([0.06, 1.65, 2.35], [0, 1.66, -0.25], [0.02, 1.64, 2.08], [0, 1.66, -0.25], u), exp: 0.95, vig: 1.8, over: (g) => slats(g, t, s) };
} },
{ name: 'the doors open', set: 'wardrobe', fn(S, u, v, t) {
  const o = easeOut(v / 0.55); S.open(o); S.doors(o);
  const p = pip(S, t, { x: 0.02, z: 1.75, ry: Math.PI, mood: v > 0.35 ? 'grin' : 'surprise', talk: v > 0.6, right: 'torch', left: v > 0.6 ? 'wave' : 'rest' }); one(S, t, p);
  S.torch('wt', p, 1, V(0.1, 1.45, -0.9), 0.65, { light: 0.6 });
  return { sh: 0, capY: 1060, ...cam([0.0, 1.55, -0.86], [0.0, 1.38, 1.75], [0.0, 1.5, -0.7], [0.0, 1.4, 1.75], u, { fov: 46 }), dof: 0.25, focusAt: [0, 1.2, 1.7], flash: flashAt(v, 0.12, 0.5, 0.8) };
} },
{ name: 'zero becomes one', set: 'wardrobe', fn(S, u, v, t) {
  S.open(1); S.doors(1); const hit = v > 1.0;
  const n = leo(S, t, { x: 0.06, y: -0.12, z: -0.15, mood: hit ? 'laugh' : 'surprise', tear: sat((v - 0.2) / 1.0), ly: hit ? 0 : -0.6, right: hit ? 'cheer' : 'hug', left: 'hug' });
  if (!hit) zero(S, t, n, { k: 0.76, dx: v > 0.55 ? Math.sin(t * 70) * 0.035 : 0 }); else S.over('l1', n, '1', t, { h: 2.34, k: 0.8, pop: sat((v - 1.0) * 4) });
  return { sh: 90, capY: 1090, ...cam([0.05, 1.8, 3.3], [0.06, 1.7, -0.15], [0.06, 1.8, 2.6], [0.06, 1.74, -0.15], u), dof: 0.4, focusAt: [0.06, 1.5, 0.15], flash: flashAt(v, 1.0, 0.3, 0.8), warm: 0.3 };
} },
{ name: 'found', set: 'wardrobe', fn(S, u, v, t) {
  S.open(1); S.doors(1);
  const n = leo(S, t, { x: -0.3, y: -0.2, z: 1.35, ry: 0.4, mood: 'laugh', right: 'hug', lean: 0.1 }); S.over('l1', n, '1', t, { h: 2.34, k: 0.62 });
  const p = pip(S, t, { x: 0.36, z: 1.55, ry: -0.35, mood: 'grin', right: 'torch', left: 'cheer' }); one(S, t, p);
  S.torch('wt', p, 1, V(0.9, 0.1, 2.6), 0.6, { light: 0.35 });
  return { sh: 40, capY: 1080, ...cam([0.0, 1.75, 3.95], [0.0, 1.42, 1.0], [0.0, 1.75, 4.3], [0.0, 1.45, 1.0], u, { fov: 46 }), dof: 0.4, focus: 2.7, warm: 0.6, fade: sat((v - 0.85) / 0.55) };
} }
];
