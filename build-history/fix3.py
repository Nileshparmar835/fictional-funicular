def sub(p,a,b,n=1):
    s=open(p).read();assert a in s,(p,a);open(p,'w').write(s.replace(a,b,n))
S='stage/shots.js';E='stage/sets.js'
sub(S,"S.who('refl', 'other').set(t, { x: -0.22, z: -1.55,","S.who('refl', 'other').set(t, { x: -0.32, z: -1.55,")
sub(S,"S.smoke(t, 1.0, 1.2, 0.5,","S.smoke(t, 0.92, 1.25, 0.25,")
sub(S,"...cam([1.75, 1.7, 3.9], [0.1, 1.9, -1.55], [1.2, 1.62, 3.2], [0.25, 1.85, -1.55], u), dof: 0.25","...cam([1.55, 1.7, 4.4], [0.3, 1.9, -1.55], [1.15, 1.65, 3.8], [0.48, 1.86, -1.55], u), dof: 0.2")
sub(S,"x: 0.98, z: -0.92, ry: 2.55, mood: 'smile'","x: 0.88, z: -0.92, ry: 2.55, mood: 'smile'")
sub(E,"std('#9fc4da', { metal: 0.3, rough: 0.2, emissive: '#2c4458' })","std('#9fc4da', { metal: 0.15, rough: 0.7, emissive: '#2c4458' })")
