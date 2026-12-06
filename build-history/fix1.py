def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js';E='stage/sets.js'
# 05 keep the skipped floor and the stranger in frame
sub(S,"const y = mix(1.5, 5.0, ease(u)); S.cab(y);","const y = mix(1.5, 4.4, ease(u)); S.cab(y);")
sub(S,"...cam([0.5, 4.0, 11.8], [-0.1, 3.7, 0], [0.2, 4.7, 11.4], [-0.35, 4.3, 0], u, { fov: 31 }), blur: [0, 0.018 * Math.sin(u * Math.PI)]","...cam([0.35, 3.6, 10.2], [-0.15, 3.35, 0], [0.45, 4.0, 8.6], [0.05, 3.72, 0], u, { fov: 31 }), blur: [0, 0.01 * Math.sin(u * Math.PI)]")
# daylight lift car less hot
sub(S,"S.board('WED', { flip: sat(v / 0.3) }); S.clock(8, 0); S.carLight.intensity = 6;","S.board('WED', { flip: sat(v / 0.3) }); S.clock(8, 0); S.carLight.intensity = 1.6;")
# calendar clear of curtain, note appears only once she decides
sub(E,"const cal = box(s, 0.98, 0.72, 0.03, '#c9b79c', -0.99, 2.34, -1.78); plane(s, 0.94, 0.69, new THREE.MeshStandardMaterial({ map: ct, emissive: '#ffffff', emissiveMap: ct, emissiveIntensity: 0.18 }), -0.99, 2.34, -1.755);",
"const cal = box(s, 0.98, 0.72, 0.03, '#c9b79c', -1.34, 2.53, -1.78); plane(s, 0.94, 0.69, new THREE.MeshStandardMaterial({ map: ct, emissive: '#ffffff', emissiveMap: ct, emissiveIntensity: 0.18 }), -1.34, 2.53, -1.755);")
sub(E,"text(g, 'ride at', 136, 330, 40, '#6a5a70'); text(g, '12:00', 136, 392, 56, '#6a5a70');","if (p > 0.3) { text(g, 'ride at', 136, 330, 40, '#1f5f9f'); text(g, '12:00', 136, 392, 56, '#1f5f9f'); } else { text(g, 'laundry', 136, 356, 38, '#8a7a90'); }")
sub(S,"...cam([-0.65, 2.28, 0.9], [-0.99, 2.34, -1.75], [-1.04, 2.34, 0.42], [-0.99, 2.33, -1.75], u), dof: 0.15, focus: 2.3","...cam([-0.95, 2.45, 1.75], [-1.34, 2.5, -1.75], [-1.38, 2.5, 1.15], [-1.34, 2.49, -1.75], u), dof: 0.15, focus: 3.0")
sub(S,"...cam([0.15, 1.9, 3.8], [-0.55, 1.62, -0.8], [-0.25, 1.75, 2.75], [-0.52, 1.56, -0.8], u), dof: 0.45","...cam([0.05, 1.95, 4.2], [-0.75, 1.7, -0.8], [-0.45, 1.8, 3.15], [-0.7, 1.65, -0.8], u), dof: 0.35")
# 15 burnt pan and smoke inside the frame
sub(S,"n.set(t, { x: 0.78, z: -0.55, ry: 0.15,","n.set(t, { x: 0.72, z: -0.5, ry: -0.2,")
sub(S,"b.position.copy(n.upper.localToWorld(n.hand(1).clone())).add(V(0.27, 0.02, 0.04))","b.position.copy(n.upper.localToWorld(n.hand(1).clone())).add(V(0.24, 0.03, 0.08))")
sub(S,"...cam([0.2, 2.0, 4.0], [0.72, 1.35, -0.6], [0.55, 1.85, 3.2], [0.95, 1.38, -0.6], u), dof: 0.4","...cam([0.3, 2.05, 4.3], [0.95, 1.45, -0.6], [0.75, 1.9, 3.55], [1.05, 1.48, -0.55], u), dof: 0.35")
# 19 show board, call button and clock
sub(S,"...cam([2.0, 1.75, 2.35], [0.35, 1.5, -1.3], [1.35, 1.65, 2.0], [0.15, 1.5, -1.4], u), dof: 0.35","...cam([1.75, 1.7, 3.9], [0.1, 1.9, -1.55], [1.2, 1.62, 3.2], [0.25, 1.85, -1.55], u), dof: 0.25")
sub(S,"x: 0.86, z: -0.86, ry: 2.5, mood: 'smile'","x: 0.98, z: -0.92, ry: 2.55, mood: 'smile'")
# 21 whole licence readable
sub(S,"...cam([0.38, 2.12, 0.95], [0.35, 0.84, 0.13], [0.34, 1.85, 0.62], [0.35, 0.84, 0.13], u), fov: 34","...cam([0.39, 2.95, 1.65], [0.35, 0.84, 0.13], [0.34, 2.5, 1.32], [0.35, 0.84, 0.13], u), fov: 34")
# 23 her grin, not just her back
sub(S,"""  const hit = (v % 0.2) < 0.11; S.who('nina').set(t, { x: 0.3, z: -0.05, ry: Math.PI - 0.95, mood: 'grin', right: hit ? [[0.34, 1.12, 0.22], [0.2, 1.52, 0.66]] : [[0.4, 1.1, 0.1], [0.34, 1.45, 0.34]], left: 'cheer', turn: -0.85, tilt: 0.1 * Math.sin(t * 15) });
  S.reflect(t, { x: 0.3, z: -0.05, ry: Math.PI - 0.95, mood: 'grin', right: 'rest', left: 'rest' });
  return { ...cam([-0.75, 1.72, 2.75], [0.3, 1.5, -0.6], [-0.15, 1.65, 2.2], [0.34, 1.52, -0.6], u)""","""  const hit = (v % 0.2) < 0.11; const np = { x: 0.45, z: -0.45, ry: 1.12, mood: 'grin', right: hit ? [[0.42, 1.16, 0.1], [0.5, 1.48, 0.24]] : [[0.42, 1.08, 0.12], [0.4, 1.3, 0.32]], left: 'cheer', turn: -0.9, tilt: 0.1 * Math.sin(t * 15) };
  S.who('nina').set(t, np); S.who('refl', 'other').set(t, { x: 0.45, z: -1.35, ry: Math.PI - 1.12, mood: 'smile', right: 'rest', left: 'rest', turn: 0.9 });
  return { ...cam([0.1, 1.75, 3.2], [0.42, 1.5, -0.6], [0.35, 1.68, 2.6], [0.48, 1.5, -0.6], u)""")
# 24 dentist exposure
sub(E,"S.light('#fff4d4', 3, 0, -0.3, 0.2, lampH, 4)","S.light('#fff4d4', 1.2, 0, -0.3, 0.3, lampH, 4)")
sub(E,"S.mood(['#f0fbff', '#6f8f9a', 1.65, '#ffffff', 1.35]);","S.mood(['#e4f4fc', '#5f7f8a', 1.25, '#ffffff', 1.15]);")
# 25 rent envelope readable, car not blown out
sub(S,"S.board('FRI'); S.clock(9, 0); S.carLight.intensity = 6;","S.board('FRI'); S.clock(9, 0); S.carLight.intensity = 1.6;")
sub(S,"e.position.set(-0.62 + 0.02 * Math.sin(t * 9), 0.98 + 0.04 * Math.sin(t * 6), mix(0.55, 0.35, u)); e.rotation.set(-0.05, 0.28, -0.12 + 0.05 * Math.sin(t * 7)); e.scale.setScalar(0.82 * back(v * 5));",
"e.position.set(-0.33 + 0.02 * Math.sin(t * 9), 0.74 + 0.04 * Math.sin(t * 6), mix(0.4, 0.25, u)); e.rotation.set(-0.05, 0.16, -0.12 + 0.05 * Math.sin(t * 7)); e.scale.setScalar(0.72 * back(v * 5));")
# 26 projector light
sub(E,"S.light('#a6d8ff', 4.5, 0.2, 2.1, -0.9, s, 4.5);","S.light('#a6d8ff', 1.8, 0.2, 2.2, -0.7, s, 4.5);")
sub(S,"dof: 0.2, focus: 4.2, exp: 1.12, whipIn: v","dof: 0.2, focus: 4.2, exp: 1.05, whipIn: v")
sub(S,"dof: 0.2, focus: 4.8, exp: 1.12,","dof: 0.2, focus: 4.8, exp: 1.05,")
# 32 keep Otto's face
sub(S,"...cam([0.2, 2.05, 3.1], [0.0, 1.35, -0.5], [0.24, 2.15, 1.55], [0.18, 1.03, 0.0], u), dof: 0.55","...cam([0.2, 2.05, 3.4], [0.0, 1.45, -0.5], [0.24, 2.2, 2.2], [0.12, 1.24, -0.2], u), dof: 0.5")
# 33-36 page framing and two separate circles
sub(S,"...cam([-0.12, 4.9, 1.55], [0.02, 0, 0.1], [0.14, 4.2, 1.15], [0.1, 0, 0.18], u), fov: 38, dof: 0.35, focus: 4.4","...cam([-0.1, 6.4, 1.9], [0.0, 0, 0.02], [0.08, 5.5, 1.45], [0.04, 0, 0.1], u), fov: 38, dof: 0.35, focus: 5.8")
sub(S,"S.page(5, 0); const a = S.at(930, 700);\n  return { ...cam([a.x - 0.08, 2.85, a.z + 0.62], [a.x, 0, a.z], [a.x - 0.03, 2.3, a.z + 0.46], [a.x, 0, a.z], u, { linear: true }), fov: 31, dof: 0.5, focus: 2.55",
"S.page(5, 0); const a = S.at(1010, 762);\n  return { ...cam([a.x - 0.08, 4.35, a.z + 0.92], [a.x, 0, a.z], [a.x - 0.03, 3.75, a.z + 0.75], [a.x, 0, a.z], u, { linear: true }), fov: 31, dof: 0.5, focus: 4.1")
sub(S,"S.page(5, sat((v - 0.08) / 0.55)); const a = S.at(930, 700);\n  return { ...cam([a.x - 0.03, 2.3, a.z + 0.46], [a.x, 0, a.z], [a.x, 1.95, a.z + 0.36], [a.x, 0, a.z], u, { out: true }), fov: 31, dof: 0.35, focus: 2.1",
"S.page(5, sat((v - 0.08) / 0.55)); const a = S.at(1010, 762);\n  return { ...cam([a.x - 0.03, 3.75, a.z + 0.75], [a.x, 0, a.z], [a.x, 3.3, a.z + 0.62], [a.x, 0, a.z], u, { out: true }), fov: 31, dof: 0.35, focus: 3.45")
sub(E,"g.ellipse(rx + 30, y + 95, 92, 108, -0.14, -2, -2 + 6.7 * q)","g.ellipse(rx + 30, y + 100, 66, 90, -0.14, -2, -2 + 6.7 * q)")
# 38 reflection visible past her shoulder
sub(S,"...cam([0.55, 1.82, 3.25], [-0.28, 1.45, -1.2], [0.42, 1.76, 2.6], [-0.26, 1.45, -1.4], u), dof: 0.25","...cam([1.18, 1.86, 3.25], [-0.2, 1.45, -1.2], [1.08, 1.8, 2.65], [-0.2, 1.45, -1.4], u), dof: 0.2")
# cold light less blue on faces
sub(E,"S.points[0].color.set('#9db8ff'); S.points[1].color.set('#c6d8ff');","S.points[0].color.set('#c9d2f4'); S.points[1].color.set('#bccaff');")
sub(E,"S.mood(['#93a9f0', '#2a1c48', 0.9, '#b4ccff', 0.7]);","S.mood(['#a9b4e4', '#33224a', 0.9, '#cbd8ff', 0.7]);")
# 52 hold the consequence
sub(S,"S.cold(); const o = 1 - ease((v - 0.04) / 0.56); S.doors(o); S.board('MON'); S.clock(12, 0); S.carLight.intensity = 5;",
"S.cold(); const o = 1 - ease((v - 0.55) / 0.72); S.doors(o); S.board(v < 1.32 ? 'MON' : 'TUE', v < 1.32 ? {} : { strike: 'TUE' }); S.clock(12, 0); S.carLight.intensity = 2.4;")
sub(S,"...cam([0, 1.65, 2.35], [0, 1.72, -2.4], [0, 1.64, 2.0], [0, 1.74, -2.4], u), dof: 0.1, focus: 4.8, fade: sat((v - 0.6) / 0.13), vig: 1.35",
"...cam([0, 1.65, 1.75], [0, 1.72, -2.4], [0, 1.7, 2.45], [0, 1.82, -2.4], u), dof: 0.1, focus: 4.4, fade: sat((v - 1.62) / 0.16), vig: 1.35")
import json
s=json.load(open('story.json'));s[-1]['pause']=1.85;json.dump(s,open('story.json','w'),indent=1)
