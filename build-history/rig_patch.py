import re,sys
p='stage/rig.js';s=open(p).read()
def sub(a,b,count=1):
    global s
    assert a in s,a[:60];s=s.replace(a,b,count)
i=s.index('export const CAST');j=s.index('function shell(')
s=s[:i]+"""export const CAST = {
  leo: { coat: '#d9503c', shade: '#93301f', hair: '#2b2233', accent: '#ffd9a0' },
  pip: { coat: '#4f8fe0', shade: '#2e5fa8', hair: '#e8782f', accent: '#fff0a8' },
  vale: { coat: '#8a5fb0', shade: '#5c3c7d', hair: '#e9e6ee', accent: '#f3c6d8' },
  anchor: { coat: '#2f3d55', shade: '#1c2536', hair: '#4a2c22', accent: '#d9434b' },
  s1: { coat: '#f0b429', shade: '#ad7d10', hair: '#33262c', accent: '#fff' },
  s2: { coat: '#3f9a6b', shade: '#256445', hair: '#8a4a22', accent: '#fff' },
  s3: { coat: '#e06a8a', shade: '#a03c5a', hair: '#1f1b24', accent: '#fff' },
  s4: { coat: '#4aa7c0', shade: '#2b6f84', hair: '#c9c5cf', accent: '#fff' },
  s5: { coat: '#c4713c', shade: '#874620', hair: '#5a3320', accent: '#fff' },
  s6: { coat: '#7785d6', shade: '#4a55a0', hair: '#d9a13c', accent: '#fff' }
};

"""+s[j:]
i=s.index('const ninaLine');j=s.index('function drawFace')
s=s[:i]+"""const fringe = (top, jag, period, side, back, lean = 0) => (a) => {
  const x = Math.abs(a) * 180 / Math.PI;
  if (x < 58) { const q = ((a * 180 / Math.PI + 200) % period) / period; return d2r(top + q * jag + a * lean * 10); }
  if (x < 80) return d2r(top + 12 + (x - 58) / 22 * (side - top - 12));
  if (x < 120) return d2r(side);
  return d2r(back + ((x % 15) / 15) * 7);
};

"""+s[j:]
sub("if (o.blush ?? (who === 'nina' || who === 'other' || who === 'cousin'))","if (o.blush ?? (who === 'pip' || who === 'vale' || who === 's3'))")
sub("else { el(x + lx, ey + ly, 20, 27, INK); el(x + lx - 6, ey + ly - 9, 6.5, 7, '#fff'); if (who !== 'otto' && who !== 'dentist') line([[x + s * 18 + lx, ey - 15 + ly], [x + s * 34 + lx, ey - 27 + ly]], 7); }",
    "else { const k = who === 'pip' ? 1.16 : 1; el(x + lx, ey + ly, 20 * k, 27 * k, INK); el(x + lx - 6, ey + ly - 9, 6.5 * k, 7 * k, '#fff'); if (who === 'vale' || who === 's3') line([[x + s * 18 + lx, ey - 15 + ly], [x + s * 34 + lx, ey - 27 + ly]], 7); }")
sub("angry: [20, -12, 0], ","angry: [20, -12, 0], sad: [-24, 12, -6], ")
sub("who === 'otto' ? 17 : 11","who === 'leo' ? 14 : 11")
i=s.index("  if (who === 'dentist') {");j=s.index("else if (o.talk > 0.06)")
s=s[:i]+"  "+s[j+5:]
sub("else if (m === 'frown' || m === 'angry')","else if (m === 'frown' || m === 'angry' || m === 'sad')")
i=s.index("  if (who === 'otto') {\n    g.fillStyle = '#f4f1ea'");j=s.index('function coatTex')
s=s[:i]+"""  if (who === 'pip') { g.fillStyle = 'rgba(176,92,52,.75)'; for (const s of [-1, 1]) for (const [x, y] of [[112, 308], [138, 322], [166, 306]]) el(cx + s * x, y, 6, 6, 'rgba(176,92,52,.75)'); }
  if (who === 'vale') { g.globalAlpha = 0.55; for (const s of [-1, 1]) { line([[cx + s * 52, 346], [cx + s * 72, 366], [cx + s * 66, 390]], 5); line([[cx + s * 126, 262], [cx + s * 146, 254]], 5); } g.globalAlpha = 1; for (const s of [-1, 1]) { g.lineWidth = 9; g.strokeStyle = '#7a4a2a'; g.beginPath(); g.arc(cx + s * 80, ey, 58, 0, 7); g.stroke(); } line([[cx - 22, ey - 6], [cx, ey - 16], [cx + 22, ey - 6]], 7); g.strokeStyle = INK; }
  if (o.tear) { for (const s of [-1, 1]) { const x = cx + s * 98, y = 306 + 24 * o.tear; g.fillStyle = '#8fd6ff'; g.beginPath(); g.moveTo(x, y - 24); g.quadraticCurveTo(x + 18, y + 6, x, y + 12); g.quadraticCurveTo(x - 18, y + 6, x, y - 24); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; } }
  if (o.sweat) { const x = cx + 176, y = 140 + 50 * o.sweat; g.fillStyle = '#bde8ff'; g.beginPath(); g.moveTo(x, y - 44); g.quadraticCurveTo(x + 30, y + 10, x, y + 20); g.quadraticCurveTo(x - 30, y + 10, x, y - 44); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = INK; }
}

"""+s[j:]
i=s.index("    if (who === 'nina' || who === 'other') {\n      g.strokeStyle = INK");j=s.index("  }));\n  t.colorSpace")
s=s[:i]+"""    if (who === 'leo') {
      g.strokeStyle = INK; g.lineWidth = 5; L(cx - 74, 58, cx - 34, 140, cx, 152, cx + 34, 140, cx + 74, 58);
      g.strokeStyle = c.accent; g.lineWidth = 9; L(cx - 22, 148, cx - 30, 275); L(cx + 22, 148, cx + 30, 250); dot(cx - 30, 282, 9, c.accent); dot(cx + 30, 258, 9, c.accent);
      g.strokeStyle = INK; g.lineWidth = 6; L(cx - 110, 410, cx - 80, 310, cx + 80, 310, cx + 110, 410); g.fillStyle = c.shade; g.fillRect(0, 430, W, 34);
    } else if (who === 'pip') {
      const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = c.accent; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); };
      for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = 90 + (i * 89) % 380; if (Math.abs(x - cx) > 60) star(x, y, 20); }
      g.strokeStyle = INK; g.lineWidth = 5; L(cx - 70, 55, cx - 28, 130, cx, 110, cx + 28, 130, cx + 70, 55); for (const y of [200, 280, 360]) dot(cx, y, 15, '#fff');
    } else if (who === 'vale') {
      g.fillStyle = '#f4efe4'; g.beginPath(); g.moveTo(cx - 60, 40); g.lineTo(cx + 60, 40); g.lineTo(cx, 230); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; L(cx - 60, 45, cx, 230, cx + 60, 45);
      for (const y of [270, 340, 410]) dot(cx, y, 13, c.accent); g.strokeStyle = c.shade; g.lineWidth = 6; for (let x = 20; x < W; x += 46) if (Math.abs(x - cx) > 80) L(x, 90, x, 470);
    } else if (who === 'anchor') {
      g.fillStyle = '#f4efe4'; g.beginPath(); g.moveTo(cx - 55, 40); g.lineTo(cx + 55, 40); g.lineTo(cx, 200); g.fill(); g.fillStyle = c.accent; g.beginPath(); g.moveTo(cx - 14, 66); g.lineTo(cx + 14, 66); g.lineTo(cx + 24, 170); g.lineTo(cx, 196); g.lineTo(cx - 24, 170); g.fill(); g.strokeStyle = INK; L(cx - 55, 45, cx, 230, cx + 55, 45);
    } else {
      g.strokeStyle = INK; g.lineWidth = 5; L(cx, 60, cx, 500); for (const y of [170, 250, 330]) dot(cx + 26, y, 12, c.accent); g.fillStyle = '#e9f4c8'; g.fillRect(0, 372, W, 24); L(cx - 60, 50, cx, 105, cx + 60, 50);
    }
"""+s[j:]
sub("  clap: [[0.34, 0.88, 0.20], [0.05, 1.04, 0.40]]","""  clap: [[0.34, 0.88, 0.20], [0.05, 1.04, 0.40]],
  eyes: [[0.40, 1.10, 0.34], [0.13, 1.50, 0.46]],
  torch: [[0.35, 0.88, 0.18], [0.22, 0.98, 0.50]],
  hug: [[0.36, 1.02, 0.24], [-0.06, 1.0, 0.46]],
  head: [[0.46, 1.18, 0.14], [0.30, 1.62, 0.30]],
  reach: [[0.34, 1.10, 0.26], [0.20, 1.32, 0.60]]""")
i=s.index("    if (who === 'nina' || who === 'other') {\n      hairShell");j=s.index("    this.faceKey = '';\n    this.scale")
s=s[:i]+"""    const tuft = (x, y, z, len, rad, rx, rz) => { const m = mesh(new THREE.ConeGeometry(rad, len, 12), toon(c.hair, { lift: 0.14 }), this.head, x, y, z); m.rotation.set(rx, 0, rz); outline(m, 0.012); return m; };
    if (who === 'leo') {
      hairShell(this.head, c.hair, fringe(40, 17, 31, 97, 118, 1.2), { flare: 0.05 });
      tuft(0.06, 0.385, 0.05, 0.2, 0.09, 0.25, -0.55); tuft(-0.12, 0.37, 0.0, 0.17, 0.085, 0.05, 0.7); tuft(0.2, 0.31, -0.06, 0.16, 0.08, -0.2, -1.0); tuft(-0.02, 0.37, -0.16, 0.18, 0.09, -0.7, 0.15);
      const band = mesh(new THREE.TorusGeometry(0.19, 0.027, 12, 48, Math.PI * 1.35), toon('#2c2c38'), this.upper, 0, 1.17, -0.01); band.rotation.set(Math.PI / 2 + 0.12, 0, -Math.PI * 0.175 + Math.PI); outline(band, 0.012);
      for (const sg of [-1, 1]) { const cup = mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.055, 24), toon('#34d1c4', { lift: 0.2 }), this.upper, sg * 0.165, 1.12, 0.13); cup.rotation.set(Math.PI / 2 - 0.25, 0, -sg * 0.45); outline(cup, 0.012); }
    } else if (who === 'pip') {
      hairShell(this.head, c.hair, fringe(50, 10, 19, 92, 112, -0.6), { flare: 0.04 });
      const curl = mesh(new THREE.TorusGeometry(0.095, 0.032, 10, 32, Math.PI * 1.25), toon(c.hair, { lift: 0.18 }), this.head, 0.07, 0.43, 0.04); curl.rotation.z = -0.5; outline(curl, 0.012);
      this.head.scale.setScalar(1.13);
    } else if (who === 'vale') {
      hairShell(this.head, c.hair, fringe(44, 6, 23, 104, 120), {});
      const r = rng(5); for (let i = 0; i < 40; i++) { const th = 0.15 + r() * 1.5, a = r() * 6.28; if (th > 0.65 && Math.cos(a) > 0.2) continue; const m = ball(this.head, 0.07 + r() * 0.03, toon(c.hair, { lift: 0.1 }), Math.sin(th) * Math.sin(a) * R * 1.07, Math.cos(th) * R * 1.07, Math.sin(th) * Math.cos(a) * R * 1.07); outline(m, 0.012); }
      const bun = ball(this.head, 0.13, toon(c.hair, { lift: 0.1 }), 0, 0.4, -0.14); outline(bun, 0.015);
    } else if (who === 'anchor') {
      hairShell(this.head, c.hair, fringe(36, 5, 60, 82, 106, 2.0), {});
    } else {
      const hood = who === 's1' || who === 's4';
      hairShell(this.head, hood ? c.coat : c.hair, fringe(hood ? 34 : 42, hood ? 0 : 9, 27, hood ? 128 : who === 's3' || who === 's6' ? 120 : 90, hood ? 134 : 108), { flare: who === 's3' ? 0.18 : 0.02, r: hood ? R * 1.13 : undefined });
      if (who === 's2' || who === 's5') { const cap = cyl(this.head, 0.23, 0.31, 0.15, toon(c.shade), 0, 0.29, 0, 40); outline(cap, 0.015); ball(this.head, 0.06, toon(c.accent), 0, 0.4, 0); }
      if (who === 's6') { const b = ball(this.head, 0.15, toon(c.hair, { lift: 0.14 }), 0, 0.3, -0.27); outline(b, 0.015); }
    }
"""+s[j:]
sub("const k = JSON.stringify([o.mood, Math.round((o.lx || 0) * 20), Math.round((o.ly || 0) * 20), !!o.blink, Math.round((o.talk || 0) * 8), !!o.wink, o.blush]);",
    "const k = JSON.stringify([o.mood, Math.round((o.lx || 0) * 20), Math.round((o.ly || 0) * 20), !!o.blink, Math.round((o.talk || 0) * 8), !!o.wink, o.blush, Math.round((o.tear || 0) * 10), Math.round((o.sweat || 0) * 10)]);")
sub("wink: o.wink, blush: o.blush });","wink: o.wink, blush: o.blush, tear: o.tear, sweat: o.sweat });")
open(p,'w').write(s)
