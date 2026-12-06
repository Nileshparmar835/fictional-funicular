import { THREE, sat, ease, back, mix, V, rng } from './lib.js';

const W = 720, H = 1280;
const font = new FontFace('OS', 'url(../assets/OpenSans-ExtraBold.ttf)'); await font.load(); document.fonts.add(font);
const sets = await import('./sets.js'); const { SHOTS } = await import('./shots.js');
const data = await (await fetch('../output/stage.json')).json();

const gl = document.createElement('canvas'); const R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'); document.body.appendChild(out);

const depth = new THREE.DepthTexture(W, H); depth.type = THREE.UnsignedIntType;
const main = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: depth });
const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
const half = [rt(360, 640), rt(360, 640)], quarter = [rt(180, 320), rt(180, 320)], tiny = [rt(90, 160), rt(90, 160)];
const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qscene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qscene.add(quad);
const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 vUv;' + fs, uniforms: u, depthTest: false, depthWrite: false });
const copy = sm('uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=.25*(texture2D(t,vUv+px*vec2(-.5,-.5))+texture2D(t,vUv+px*vec2(.5,-.5))+texture2D(t,vUv+px*vec2(-.5,.5))+texture2D(t,vUv+px*vec2(.5,.5)));}', { t: { value: null }, px: { value: new THREE.Vector2() } });
const bright = sm('uniform sampler2D t;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.12,1.9,l),1.);}', { t: { value: null } });
const blur = sm('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.070;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
const comp = sm(`uniform sampler2D tC,tB,tG,tG2,tD;uniform float near,far,focus,dof,flash,fade,expo,warm,vig,zoom,seed;uniform vec2 dir;
float lin(float d){return near*far/(far-d*(far-near));}
vec3 s(vec2 u){float z=lin(texture2D(tD,u).x);float k=clamp((abs(z-focus)/max(focus,1.)-.07)*2.6,0.,1.)*dof;vec3 a=texture2D(tC,u).rgb,b=texture2D(tB,u).rgb;return mix(a,b,k);}
void main(){vec3 c=vec3(0.);float m=length(dir)+zoom;
 if(m>.0005){for(int i=0;i<9;i++){float f=float(i)/8.-.5;vec2 u=vUv+dir*f+(vUv-.5)*zoom*f*.12;c+=s(u);}c/=9.;}else c=s(vUv);
 c+=texture2D(tG,vUv).rgb*.28+texture2D(tG2,vUv).rgb*.34;
 c*=expo*mix(vec3(1.),vec3(1.13,1.0,.84),warm);
 vec3 hi=max(c-.78,0.);c=min(c,vec3(.78))+hi/(1.+hi*3.6);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.12);c=(c-.5)*1.045+.505;
 c+=vec3(-.006,.0,.018)*(1.-smoothstep(0.,.5,l));
 vec2 q=(vUv-.5)*vec2(1.,1.15);c*=1.-vig*.42*smoothstep(.12,.62,dot(q,q));
 float n=fract(sin(dot(vUv*vec2(720.,1280.)+seed,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.018;
 c=mix(c,vec3(1.,.97,.9),flash);c*=1.-fade;gl_FragColor=vec4(c,1.);}`, { tC: { value: null }, tB: { value: null }, tG: { value: null }, tG2: { value: null }, tD: { value: depth }, near: { value: .1 }, far: { value: 80 }, focus: { value: 3 }, dof: { value: 0 }, flash: { value: 0 }, fade: { value: 0 }, expo: { value: 1 }, warm: { value: 0 }, vig: { value: 1 }, zoom: { value: 0 }, seed: { value: 0 }, dir: { value: new THREE.Vector2() } });
function pass(mat, target) { quad.material = mat; R.setRenderTarget(target); R.render(qscene, qcam); }
function down(src, dst, w, h) { copy.uniforms.t.value = src.texture; copy.uniforms.px.value.set(1 / w, 1 / h); pass(copy, dst); }
function soft(pair, w, h, k = 1) { blur.uniforms.t.value = pair[0].texture; blur.uniforms.d.value.set(k / w, 0); pass(blur, pair[1]); blur.uniforms.t.value = pair[1].texture; blur.uniforms.d.value.set(0, k / h); pass(blur, pair[0]); }

const cache = {};
const make = { hall: sets.hall, car: sets.car, kitchen: sets.kitchen, lobby: sets.lobby, ledger: sets.ledger, dentist: sets.dentist, slides: sets.slides, cut: () => sets.cutaway('hook'), cutTest: () => sets.cutaway('test'), cutReveal: () => sets.cutaway('reveal') };
const getSet = (n) => (cache[n] ||= make[n]());
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 80);

const interp = (x, a, b) => { if (x <= a[0]) return b[0]; for (let i = 1; i < a.length; i++) if (x <= a[i]) return b[i - 1] + (b[i] - b[i - 1]) * (x - a[i - 1]) / (a[i] - a[i - 1]); return b[b.length - 1]; };

function captions(t) {
  let c; for (const grp of data.groups) if (t >= grp[0] - 0.04) c = grp; if (!c) return;
  const [a, b, s] = c; if (t > b + 0.2) return;
  const k = 0.86 + 0.14 * back(sat((t - a + 0.04) / 0.13));
  g.save(); g.translate(360, 898); g.scale(k, k); let size = 56; g.font = size + 'px OS'; while (g.measureText(s).width > 610) g.font = (--size) + 'px OS';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.strokeStyle = '#15101c'; g.lineWidth = 12; g.strokeText(s, 0, 0); g.shadowColor = 'transparent';
  g.strokeText(s, 0, 0);
  const words = s.split(' '); let x = -g.measureText(s).width / 2; g.textAlign = 'left';
  for (const w of words) { g.fillStyle = data.accent.includes(w.replace(/[.,]/g, '')) ? '#ffd53e' : '#fff'; g.fillText(w, x, 0); x += g.measureText(w + ' ').width; }
  g.restore();
}

function frame(real, opts = {}) {
  const T = data.live[data.live.length - 1];
  const t = interp(real, data.live, data.anchors); const cuts = data.cuts;
  let i = 0; while (i < cuts.length - 2 && t >= cuts[i + 1] - 1e-6) i++;
  const shot = SHOTS[i], v = t - cuts[i], u = sat(v / (cuts[i + 1] - cuts[i]));
  const S = getSet(shot.set); S.reset(); const o = shot.fn(S, u, v, t);
  camera.fov = o.fov; camera.up.set(...(o.up || [0, 1, 0]));
  const br = 0.006; camera.position.set(o.pos[0] + Math.sin(t * 1.7) * br, o.pos[1] + Math.sin(t * 2.3) * br, o.pos[2]);
  const tg = V(...o.tgt); if (o.shake) { tg.x += Math.sin(t * 91) * o.shake; tg.y += Math.sin(t * 77 + 1) * o.shake; }
  camera.lookAt(tg); camera.updateProjectionMatrix();
  S.scene.updateMatrixWorld(true);
  R.setRenderTarget(main); R.render(S.scene, camera);
  down(main, half[0], W, H); soft(half, 360, 640, 1.25); soft(half, 360, 640, 1.25);
  bright.uniforms.t.value = main.texture; pass(bright, quarter[0]); soft(quarter, 180, 320, 1.2); soft(quarter, 180, 320, 2.0); down(quarter[0], tiny[0], 180, 320); soft(tiny, 90, 160, 1.4); soft(tiny, 90, 160, 2.2);
  const U = comp.uniforms; U.tC.value = main.texture; U.tB.value = half[0].texture; U.tG.value = quarter[0].texture; U.tG2.value = tiny[0].texture;
  U.focus.value = o.focusAt ? camera.position.distanceTo(V(...o.focusAt)) : (o.focus ?? camera.position.distanceTo(tg));
  U.dof.value = o.dof || 0; U.expo.value = o.exp || 1; U.warm.value = o.warm || 0; U.vig.value = o.vig || 1; U.seed.value = (Math.round(real * 30) % 97) * 1.37;
  let flash = o.flash || 0, fade = o.fade || 0;
  if (o.fadeIn != null) fade = Math.max(fade, 1 - sat(o.fadeIn / 0.28));
  U.flash.value = flash; U.fade.value = fade; U.zoom.value = o.zoom || 0;
  const d = o.blur || [0, 0]; const wh = o.whipIn != null ? 0.085 * Math.pow(1 - sat(o.whipIn / 0.16), 2) : 0; U.dir.value.set(d[0] + wh, d[1]);
  pass(comp, null);
  g.drawImage(gl, 0, 0);
  if (o.over && !opts.clean) o.over(g);
  if (!opts.clean) captions(real);
  return i;
}
window.shoot = (t, q = 0.95, o = {}) => { frame(t, o); return out.toDataURL('image/jpeg', q).split(',')[1]; };
window.castSheet = () => {
  const S = getSet('lobby'); const sheet = document.createElement('canvas'); sheet.width = 1600; sheet.height = 720; const s = sheet.getContext('2d'); s.fillStyle = '#efe3ca'; s.fillRect(0, 0, 1600, 720);
  const people = [['nina', 'NINA', 'tenant, skips tomorrow', ['smile', 'panic', 'deadpan']], ['otto', 'OTTO', 'night porter, keeps the book', ['smile', 'frown', 'laugh']], ['other', 'THE OTHER NINA', 'lives the skipped days', ['smile', 'smug', 'evil']], ['cousin', 'THE COUSIN', '900 slides', ['grin']], ['dentist', 'THE DENTIST', 'never met her', ['calm']]];
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#efe3ca'); sc.add(new THREE.HemisphereLight('#ffffff', '#886655', 1.7)); const k = new THREE.DirectionalLight('#fff0d8', 1.5); k.position.set(-2, 4, 4); sc.add(k);
  const cam = new THREE.PerspectiveCamera(24, 320 / 520, 0.1, 40); cam.position.set(0, 1.2, 5.6); cam.lookAt(0, 1.05, 0); R.setRenderTarget(null); R.setSize(320, 520, false);
  people.forEach(([who, name, role, moods], i) => { const p = S.who('cast_' + who, who, sc); p.set(1.3, { ry: 0.12, mood: moods[0] }); R.render(sc, cam); s.drawImage(gl, i * 320, 60); p.visible = false;
    s.fillStyle = '#201b27'; s.textAlign = 'center'; s.font = '28px OS'; s.fillText(name, i * 320 + 160, 625); s.font = '17px OS'; s.fillStyle = '#81543e'; s.fillText(role, i * 320 + 160, 655); s.font = '15px OS'; s.fillText(moods.join(' / '), i * 320 + 160, 685); });
  R.setSize(W, H, false); s.fillStyle = '#201b27'; s.textAlign = 'left'; s.font = '34px OS'; s.fillText('CAST  /  THE ELEVATOR THAT SKIPPED TOMORROW', 40, 52);
  return sheet.toDataURL('image/jpeg', 0.94).split(',')[1];
};
window.ready = SHOTS.length;
