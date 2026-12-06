def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js';E='stage/sets.js'
sub(S,"x: 0.34, z: -0.42, ry: 2.28, right: [[0.34, 1.14, 0.26], [0.16, 1.58, 0.74]]","x: 0.25, z: -0.45, ry: 2.22, right: [[0.3, 1.18, 0.3], [-0.02, 1.57, 0.66]]")
sub(S,"S.carLight.intensity = 3 + o * 9;\n  S.who('nina').set(t, { x: -0.05","S.carLight.intensity = 1.5 + o * 2.5;\n  S.who('nina').set(t, { x: -0.05")
sub(S,"S.carLight.intensity = 10;","S.carLight.intensity = 3.5;")
sub(S,"S.board('MON'); S.clock(v < 0.4 ? 11 : 12, v < 0.4 ? 59.5 : 0); S.carLight.intensity = 3 + o * 9;","S.board('MON'); S.clock(v < 0.4 ? 11 : 12, v < 0.4 ? 59.5 : 0); S.carLight.intensity = 1.5 + o * 2.5;")
sub(S,"S.clock(23, 58); S.carLight.intensity = 12;","S.clock(23, 58); S.carLight.intensity = 4;")
sub(E,"plane(s, 0.75, 0.24, glow('#fff0cc', 1.5), 0, 2.56, -2.2, { rx: Math.PI / 2 });","plane(s, 0.75, 0.24, glow('#fff0cc', 1.05), 0, 2.56, -2.2, { rx: Math.PI / 2 });")
sub(E,"const carL = S.light('#ffd79a', 3, 0, 2.2, -2.15, s, 3.6);","const carL = S.light('#ffd79a', 3, 0, 2.05, -1.95, s, 3.6);")
sub(E,"[[-0.5, 0.92, 0.02, 0.1], [-0.32, 0.92, 0.18, -0.06], [-0.46, 1.07, 0.05, 0.3], [0.46, 0.92, 0.1, 0.05]]","[[-0.17, 0.92, 0.0, 0.1], [0.01, 0.92, 0.18, -0.06], [-0.13, 1.1, 0.01, 0.3], [0.78, 0.92, 0.12, 0.05]]")
sub(E,"m.material.opacity = (1 - p) * 0.75; } };","m.material.opacity = Math.min(1, (1 - p) * 1.1); } };")
sub(S,"S.smoke(t * 1.5, b.position.x, b.position.y + 0.06, b.position.z, '#55505c', 0.27, 12, 1.2);","S.smoke(t * 1.2, b.position.x, b.position.y + 0.12, b.position.z + 0.1, '#4a4452', 0.42, 14, 1.15);")
sub(S,"S.smoke(t, 0.95, 1.1, 0.3, '#55505c', 0.24, 8, 1.0);","S.smoke(t, 1.0, 1.2, 0.5, '#4a4452', 0.34, 10, 0.95);")
