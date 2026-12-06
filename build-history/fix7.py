def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js';R='stage/rig.js'
sub(R,"stick(a.a, sh, el); stick(a.b, el, hd); a.e.position.copy(el); a.h.position.copy(hd);","stick(a.a, sh, el); stick(a.b, el, hd); a.e.position.copy(el); a.h.position.copy(hd); a.h.scale.setScalar(1); a.a.scale.x = a.a.scale.z = a.b.scale.x = a.b.scale.z = 1;")
a="""r.set(t, { x: -0.05, z: -1.45 + 0.2 * out, ry: 0.28, mood: 'evil', blink: false, right: [[mix(0.36, 0.38, out), mix(0.86, 1.18, out), mix(0.02, 0.45, out)], [mix(0.36, 0.5, out), mix(0.64, 1.28, out), mix(0.07, 1.12, out)]], lean: 0.12 * out });
  if (v > 0.55) S.ripple(0.32, 1.28, v * 1.5, sat((v - 0.55) * 4));
  return { ...cam([1.0, 1.78, 2.5], [-0.15, 1.42, -1.0], [0.8, 1.7, 2.15], [-0.1, 1.42, -0.95], u)"""
b="""r.set(t, { x: -0.05, z: -1.45 + 0.2 * out, ry: 0.28, mood: 'evil', blink: false, right: [[mix(0.36, 0.12, out), mix(0.86, 1.02, out), mix(0.02, 0.8, out)], [mix(0.36, -0.2, out), mix(0.64, 1.14, out), mix(0.07, 1.58, out)]] });
  const arm = r.arms[1]; arm.h.scale.setScalar(1 + 1.5 * out); arm.a.scale.x = arm.a.scale.z = arm.b.scale.x = arm.b.scale.z = 1 + 0.9 * out;
  if (out > 0.2) for (let i = 0; i < 4; i++) { const f = S.finger(i); const h = r.localToWorld(arm.h.position.clone()); const a_ = -0.75 + i * 0.5; stick(f, h, V(h.x + Math.sin(a_) * 0.2, h.y + Math.cos(a_) * 0.2, h.z + 0.07)); }
  if (v > 0.55) S.ripple(0.02, 1.2, v * 1.5, sat((v - 0.55) * 4) * 0.8);
  return { ...cam([0.9, 1.8, 2.85], [-0.2, 1.38, -0.9], [0.75, 1.72, 2.45], [-0.16, 1.38, -0.85], u)"""
sub(S,a,b)
sub(S,"import { THREE, INK, sat, ease, easeOut, back, mix, V, rr, text } from './lib.js';","import { THREE, INK, sat, ease, easeOut, back, mix, V, rr, text, stick } from './lib.js';")
sub('stage/sets.js',"  // closed doors" if False else "  // day buttons","""  const fingers = [0, 1, 2, 3].map(() => S.prop(mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 10), new THREE.MeshBasicMaterial({ color: '#17131e' }), s)));
  S.finger = (i) => { fingers[i].visible = true; return fingers[i]; };
  // day buttons""")
