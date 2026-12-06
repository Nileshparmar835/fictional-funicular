def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js'
sub(S,"x: 0.88, z: -0.92, ry: 2.55, mood: 'smile', right: v < 0.6 ? [[0.36, 1.05, 0.25], [0.12, 1.2, 0.6]] : 'rest'","x: 0.73, z: -1.0, ry: 2.42, mood: 'smile', right: v < 0.6 ? [[0.38, 1.08, 0.28], [0.1, 1.2, 0.69]] : 'rest'")
sub(S,"left: 'cheer', turn: -0.9,","left: [[0.42, 1.18, -0.2], [0.46, 1.52, -0.34]], turn: -0.9,")
