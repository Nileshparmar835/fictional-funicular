def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js';E='stage/sets.js'
sub(S,"S.board('FRI'); S.clock(9, 0); S.carLight.intensity = 1.6;","S.board('FRI'); S.clock(9, 0); S.carLight.intensity = 0.35;")
sub(E,"opacity: 0.085, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide","opacity: 0.042, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide")
sub(S,"...cam([-0.5, 1.7, 3.6], [-0.15, 1.65, -1.2], [-0.45, 1.68, 3.0], [-0.2, 1.65, -1.2], u)","...cam([-0.35, 1.75, 4.0], [0.02, 1.68, -1.2], [-0.3, 1.72, 3.4], [-0.05, 1.68, -1.2], u)")
sub(S,"S.who('nina').set(t, { x: 1.15, z: -0.2, ry: 0.55, mood: 'smile', right: [[0.36, 1.1, 0.22], [0.36, 1.35, 0.46]], turn: -0.2 });\n  return { ...cam([0.7, 1.45, 3.1], [1.15, 1.25, -1.0], [0.45, 2.0, 3.55], [0.8, 1.78, -1.2], u), dof: 0.25, focus: 3.8",
"S.who('nina').set(t, { x: 1.52, y: 0, z: -0.55, ry: -0.5, mood: v < 0.5 ? 'surprise' : 'laugh', right: 'rest', left: [[0.42, 1.14, 0.2], [0.55, 1.4, 0.34]], turn: -0.15, nod: -0.14 });\n  return { ...cam([0.7, 1.9, 3.3], [0.75, 1.78, -1.5], [0.7, 2.1, 4.35], [0.78, 1.9, -1.5], u), dof: 0.15, focus: 5")
