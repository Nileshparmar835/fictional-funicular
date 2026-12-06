"""Original synthesized score and effects driven by film.json (beat "music" moods, "sfx", "clue") and output/events.json. Seeded and repeatable.

  python soundkit.py film.json output
Music moods: mystery comic suspicion relief storm chase warm sad wonder tick dark triumph none
SFX names: ding boom thud click whoosh step tick sparkle rumble rain chime heartbeat tear knock ring creak buzz gasp door clap
"""
import hashlib, json, math, os, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from scipy.signal import butter, sosfilt, fftconvolve

film = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2] if len(sys.argv) > 2 else 'output')
S, y = wavfile.read(out / 'narration.wav'); y = y.astype(float) / 32768; N = len(y); T = N / S
beats = json.loads((out / 'beats.json').read_text()); words = json.loads((out / 'words.json').read_text())
events = json.loads((out / 'events.json').read_text()) if (out / 'events.json').exists() else []
rng = np.random.default_rng(int(hashlib.md5(film['title'].encode()).hexdigest()[:8], 16))
m = np.zeros(N); fx = np.zeros(N)
cfg = film.get('music', {}); ROOT = cfg.get('key', 57); MINOR = [0, 2, 3, 5, 7, 8, 10]; MAJOR = [0, 2, 4, 5, 7, 9, 11]
def nt(deg, mode='minor', root=None):
    sc = MINOR if mode == 'minor' else MAJOR; r = ROOT if root is None else root
    return r + sc[deg % 7] + 12 * (deg // 7)
def put(bus, t, sig):
    i = int(round(t * S)); n = min(len(sig), N - i)
    if n > 0 and i >= 0: bus[i:i + n] += sig[:n]
def env(n, a, d):
    u = np.arange(n) / S; return np.minimum(1, u / a) * np.exp(-u / d) * np.minimum(1, (n / S - u) * 60)
def tone(bus, t, dur, f, amp, d=.3, a=.004, partials=((1, 1),), sweep=0, vib=0):
    n = int(dur * S); u = np.arange(n) / S; ph = 2 * np.pi * (f * u + .5 * sweep * u * u) + (vib * np.sin(2 * np.pi * 5.4 * u) if vib else 0)
    x = sum(w * np.sin(k * ph) for k, w in partials); put(bus, t, amp * env(n, a, d) * x)
def noise(bus, t, dur, lo, hi, amp, a=.005, d=1., shape=None):
    n = int(dur * S); x = sosfilt(butter(2, [lo, min(hi, S * .48)], btype='bandpass', fs=S, output='sos'), rng.normal(size=n))
    e = np.sin(np.pi * np.arange(n) / n) ** 2 if shape == 'swell' else env(n, a, d); put(bus, t, amp * e * x)
def hz(n): return 440 * 2 ** ((n - 69) / 12)
PLUCK = ((1, 1), (2, .42), (3, .18), (4.02, .08)); BELL = ((1, 1), (2.76, .45), (5.4, .2), (8.9, .08)); PAD = ((1, 1), (2, .22), (3, .09))
def pluck(t, n, a=.07, d=.16): tone(m, t, .7, hz(n), a, d, .004, PLUCK)
def box(t, n, a=.05, d=.45): tone(m, t, 1.3, hz(n), a, d, .002, BELL)
def pad(t, dur, notes, a=.02):
    for n in notes:
        for det in (-.07, .07): tone(m, t, dur, hz(n + det), a, dur * 1.3, .22, PAD)
def bass(t, n, a=.12, d=.18): tone(m, t, .5, hz(n), a, d, .006, ((1, 1), (2, .25)))
def kick(t, a=.2): tone(m, t, .22, 105, a, .07, .002, sweep=-260)
def hat(t, a=.025): noise(m, t, .06, 5200, 10500, a, .001, .016)
def clapx(t, a=.07):
    for k in (0, .011, .023): noise(m, t + k, .09, 900, 3600, a, .001, .022)
# ---------- music moods: f(t0, t1, mode) writes into m
def chord(deg, mode): return [nt(deg + i * 2, mode) for i in range(3)]
def mood_mystery(t0, t1, mo='minor'):
    pad(t0, min(3.4, t1 - t0), [nt(0, mo, ROOT - 24), nt(0, mo, ROOT - 12), nt(4, mo, ROOT - 12)], .018)
    for k in range(min(12, int((t1 - t0 - .2) / .16))): box(t0 + .3 + k * .16, nt([2, 4, 6, 9][k % 4] + (7 if k > 7 else 0), mo) + 12, .03, .3)
    t = t0 + 2.2; i = 0
    while t < t1 - .2:
        pluck(t, nt([0, 4, 2, 5][i % 4], mo) + 12, .042, .2)
        if i % 4 == 0: pad(t, 1.7, chord([0, 3][i // 4 % 2], mo), .012); bass(t, nt(0, mo, ROOT - 24), .08)
        t += .4; i += 1
def mood_comic(t0, t1, mo='minor'):
    ch = [chord(d, mo) for d in (0, 3, 4, 2)]; t = t0; i = 0
    while t < t1 - .15:
        c = ch[(i // 4) % 4]; bass(t, c[0] - 24 + (7 if i % 2 else 0), .1, .1); pluck(t + .14, c[i % 3] + 12, .055, .09); pluck(t + .14, c[(i + 1) % 3] + 12, .03, .09)
        if i % 2: hat(t, .022)
        if i % 4 == 2: clapx(t, .03)
        t += .29 if (t - t0) > 4 else .34; i += 1
def mood_suspicion(t0, t1, mo='minor'):
    t = t0; i = 0
    while t < t1 - .2:
        pluck(t, nt([0, 4, 3, 4][i % 4], mo, ROOT - 12) + 12, .05, .14)
        if i % 4 == 0: pad(t, 2.3, chord(0, mo), .011)
        if i % 4 == 3: box(t + .3, nt(6 - (i // 4) % 3, mo) + 12, .028, .35)
        t += .55; i += 1
def mood_relief(t0, t1, mo='major'):
    for k, d in enumerate([0, 2, 4, 7, 4, 2, 5, 7]):
        if t0 + k * .27 < t1: box(t0 + k * .27, nt(d, 'major') + 12, .04, .3)
    pad(t0 - .05, min(2.4, t1 - t0), chord(0, 'major'), .014)
def mood_storm(t0, t1, mo='minor'):
    t = t0; i = 0; L = max(1., t1 - t0)
    while t < t1 - .2:
        r = (t - t0) / L; bass(t, nt(0, mo, ROOT - 24) + (1 if i % 4 >= 2 else 0), .09 + .05 * r, .14); pluck(t + .12, nt([0, 2, 4, 5][i % 4], mo) + (12 if r > .55 else 0), .03 + .025 * r, .09)
        if i % 6 == 0: pad(t, 1.8, [nt(0, mo, ROOT - 24), nt(0, mo, ROOT - 12), nt(2, mo, ROOT - 12)], .013 + .01 * r)
        if r > .55 and i % 2 == 0: kick(t, .1 + .08 * r)
        t += .27; i += 1
def mood_chase(t0, t1, mo='minor'):
    t = t0; i = 0
    while t < t1 - .1:
        bass(t, nt(0, mo, ROOT - 24), .1, .08); pluck(t + .07, nt(int(rng.integers(0, 6)), mo) + 12, .035, .07); kick(t, .1)
        t += .15 if (t - t0) < 1.4 else .18; i += 1
    pad(t0, min(3., t1 - t0), chord(0, mo), .012)
def mood_warm(t0, t1, mo='major'):
    t = t0; i = 0
    while t < t1 - .3:
        c = chord([0, 3, 4, 0][i % 4], 'major'); c = [x - 12 for x in c] + [c[2] + 12]; pad(t, 1.5, c, .022); box(t + .1, c[-1], .04, .6); bass(t, c[0] - 12, .09, .4); t += 1.25; i += 1
def mood_sad(t0, t1, mo='minor'):
    t = t0; i = 0
    while t < t1 - .3:
        pluck(t, nt([4, 3, 2, 0][i % 4], mo) + 12, .04, .45)
        if i % 4 == 0: pad(t, 2.6, chord(0, mo), .013)
        t += .7; i += 1
def mood_wonder(t0, t1, mo='major'):
    pad(t0, min(3., t1 - t0), chord(0, 'major'), .014); t = t0 + .2
    while t < t1 - .3:
        box(t, nt(int(rng.integers(2, 10)), 'major') + 12, .035, .5); t += .22
def mood_tick(t0, t1, mo='minor'):
    t = t0
    while t < t1 - .1: pluck(t, nt(4, mo) + 12, .022, .08); t += .46
def mood_dark(t0, t1, mo='minor'):
    t = t0
    while t < t1 - .2: pad(t, min(3., t1 - t), [nt(0, mo, ROOT - 24), nt(0, mo, ROOT - 12), nt(1, mo, ROOT - 12)], .016); t += 2.6
def mood_triumph(t0, t1, mo='major'):
    for k, (t, d) in enumerate(zip([t0, t0 + 1.2, t0 + 2.3, t0 + 3.4], [0, 3, 4, 0])):
        if t < t1: pad(t, 1.35, [x - 12 for x in chord(d, 'major')] + [nt(d + 4, 'major')], .024); bass(t, nt(d, 'major', ROOT - 24), .1, .4)
    for k, d in enumerate([0, 2, 4, 7, 9, 7, 11]):
        if t0 + 2.4 + k * .19 < t1: box(t0 + 2.4 + k * .19, nt(d, 'major') + 12, .05, .55)
MOODS = dict(mystery=mood_mystery, comic=mood_comic, suspicion=mood_suspicion, relief=mood_relief, storm=mood_storm, chase=mood_chase, warm=mood_warm, sad=mood_sad, wonder=mood_wonder, tick=mood_tick, dark=mood_dark, triumph=mood_triumph, none=lambda *a: None)
# ---------- effects
def ding(t, n=88, a=.13): tone(fx, t, 1.5, hz(n), a, .42, .002, ((1, 1), (2.01, .3), (3.9, .12)))
def thud(t, a=.14): tone(fx, t, .32, 96, a, .07, .002, ((1, 1), (2.3, .35)), sweep=-130); noise(fx, t, .07, 200, 1800, a * .5, .001, .018)
def click(t, a=.16): noise(fx, t, .05, 1200, 6500, a, .0006, .008); tone(fx, t, .07, 1450, a * .4, .012, .001)
def whoosh(t, dur=.34, a=.13, lo=350, hi=3800): noise(fx, t, dur, lo, hi, a, shape='swell')
def step(t, a=.09): tone(fx, t, .12, 135, a, .028, .002, sweep=-380); noise(fx, t, .05, 900, 3200, a * .35, .001, .012)
def tick(t, a=.07): noise(fx, t, .035, 2500, 7000, a, .0005, .006)
def sparkle(t, a=.04, n=9, base=82):
    for k in range(n): tone(fx, t + k * .055, .5, hz(base + [0, 4, 7, 12, 16][k % 5]), a, .12, .002, ((1, 1), (2.7, .25)))
def rumble(t, dur, a=.07): noise(fx, t, dur, 35, 170, a * 2.4, shape='swell'); tone(fx, t, dur, 54, a * .5, 3, .2, ((1, 1), (3, .2)), sweep=11)
def boom(t, a=.3): tone(fx, t, 1.5, 58, a, .42, .004, ((1, 1), (1.52, .4), (2.9, .14)), sweep=-12); noise(fx, t, .5, 60, 600, a * .5, .002, .11)
def rain(t, dur, a=.03):
    n = int(dur * S); x = sosfilt(butter(2, [900, 7800], btype='bandpass', fs=S, output='sos'), rng.normal(size=n)); e = np.minimum(1, np.arange(n) / (S * .25)) * np.minimum(1, (n - np.arange(n)) / (S * .3)); put(fx, t, a * x * e)
def chime(t, a=.1, n=57): tone(fx, t, 1.6, hz(n), a, .5, .003, ((1, 1), (2, .5), (2.76, .35), (5.4, .1)))
def beat_(t, a=.13): thud(t, a); thud(t + .19, a * .6)
def tear(t, a=.17):
    for k in range(14): noise(fx, t + k * .017, .05, 1500 + k * 180, 7000, a * (1 - k / 18), .001, .014)
def knock(t, a=.2):
    for k in range(3): tone(fx, t + k * .17, .14, 190, a, .035, .001, ((1, 1), (2.4, .5)), sweep=-120); noise(fx, t + k * .17, .04, 300, 2200, a * .5, .001, .01)
def ring(t, a=.07):
    for k in range(6): tone(fx, t + k * .09, .08, 1180 + (k % 2) * 220, a, .04, .002)
def creak(t, a=.06): tone(fx, t, .75, 196, a, .8, .03, ((1, 1), (2, .5), (3, .3)), sweep=-60, vib=5)
def buzz(t, a=.05): noise(fx, t, .5, 2200, 6500, a, shape='swell'); tone(fx, t, .5, 118, a * .6, .4, .01, ((1, 1), (2, .6), (3, .4)))
def gasp(t, a=.05): noise(fx, t, .3, 900, 4500, a, shape='swell')
def door(t, dur=.75, a=.11): noise(fx, t, dur, 90, 520, a * 1.5, shape='swell'); tone(fx, t, dur, 62, a * .45, .8, .08, ((1, 1), (2, .5), (5, .15)), sweep=18); thud(t + dur - .03, a)
def clap(t, a=.08):
    for k in (0, .011, .023): noise(fx, t + k, .09, 900, 3600, a, .001, .022)
SFX = dict(ding=lambda t, **k: ding(t, k.get('n', 88), k.get('a', .13)), boom=lambda t, **k: boom(t, k.get('a', .2)), thud=lambda t, **k: thud(t, k.get('a', .14)), click=lambda t, **k: click(t, k.get('a', .16)),
    whoosh=lambda t, **k: whoosh(t, k.get('dur', .3), k.get('a', .11)), step=lambda t, **k: step(t, k.get('a', .09)), tick=lambda t, **k: tick(t, k.get('a', .07)), sparkle=lambda t, **k: sparkle(t, k.get('a', .04)),
    rumble=lambda t, **k: rumble(t, k.get('dur', 2.0), k.get('a', .07)), rain=lambda t, **k: rain(t, k.get('dur', 4.0), k.get('a', .03)), chime=lambda t, **k: chime(t, k.get('a', .1)), heartbeat=lambda t, **k: beat_(t, k.get('a', .12)),
    tear=lambda t, **k: tear(t, k.get('a', .17)), knock=lambda t, **k: knock(t, k.get('a', .2)), ring=lambda t, **k: ring(t, k.get('a', .07)), creak=lambda t, **k: creak(t, k.get('a', .06)), buzz=lambda t, **k: buzz(t, k.get('a', .05)),
    gasp=lambda t, **k: gasp(t, k.get('a', .05)), door=lambda t, **k: door(t, a=k.get('a', .11)), clap=lambda t, **k: clap(t, k.get('a', .08)))
AUTO = dict(knock='knock', knocked='knock', knocking='knock', door='door', phone='ring', ringing='ring', rang='ring', thunder='boom', storm='rain', rain='rain', raining='rain', footsteps='step', ticking='tick', heartbeat='heartbeat', glass='tear', screamed='gasp', gasped='gasp', static='buzz', creaked='creak', clapped='clap')
# ---------- build music from beat moods
seg = []; prev = film.get('music', {}).get('start', 'mystery')
for b, rb in zip(film['beats'], beats):
    md = b.get('music', prev); prev = md
    seg.append([md, rb['start'], None])
for i, s in enumerate(seg): s[2] = seg[i + 1][1] if i + 1 < len(seg) else T
merged = []
for s in seg:
    if merged and merged[-1][0] == s[0]: merged[-1][2] = s[2]
    else: merged.append(list(s))
for md, t0, t1 in merged:
    if md not in MOODS: raise SystemExit(f'unknown music mood {md}: {sorted(MOODS)}')
    MOODS[md](t0, t1)
# ---------- effects from events, sfx, auto foley, clues
gates = []
for e in events:
    k = e['kind']; t = e['t']
    if k == 'cut':
        if e.get('energy', 2) >= 3: whoosh(t - .02, .16, .06)
    elif k == 'flash': ding(t, 88, .09); boom(t, .1)
    elif k == 'hit': thud(t, .13)
    elif k == 'num': ding(t, 88, .12); sparkle(t + .05, .02, 5, 88)
    elif k == 'walk':
        for j in range(int(e.get('dur', 1.2) / .3)): step(t + j * .3, .06)
    elif k in SFX: SFX[k](t, **{a: v for a, v in e.items() if a not in ('t', 'kind')})
for b, rb in zip(film['beats'], beats):
    if b.get('clue'):
        gates.append((rb['start'] + .1, rb['speech_end'] + .05)); beat_(rb['start'] + .3, .11); beat_(rb['start'] + 1.05, .1)
    if b.get('autofoley', True) and not b.get('sfx'):
        for w in words:
            if rb['start'] - .001 <= w['start'] <= rb['speech_end']:
                kk = w['text'].lower().strip('.,?!')
                if kk in AUTO: SFX[AUTO[kk]](w['start'] - .03); break
# ---------- room tone, reverb, ducking, gates, mix
room = sosfilt(butter(2, [60, 420], btype='bandpass', fs=S, output='sos'), rng.normal(size=N)) * .006; fx += room
ir = rng.normal(size=int(.55 * S)) * np.exp(-np.arange(int(.55 * S)) / S / .13); ir /= np.sqrt((ir ** 2).sum())
m = m + .23 * fftconvolve(m, ir)[:N]; fx = fx + .17 * fftconvolve(fx, ir)[:N]
voice = uniform_filter1d(maximum_filter1d(np.abs(y), size=4200), size=3600)
m *= 1 - .56 * np.clip(voice * 8, 0, 1); fx *= 1 - .28 * np.clip(voice * 8, 0, 1)
gate = np.ones(N)
for a0, b0 in gates: gate[int(a0 * S):int(b0 * S)] = 0
gate = uniform_filter1d(gate, int(.09 * S)); m *= gate
fade = np.minimum(1, (N - np.arange(N)) / (S * .08)); m *= fade; fx *= fade
v = sosfilt(butter(2, 70, btype='highpass', fs=S, output='sos'), y)
mixd = np.tanh(1.25 * (v * 1.18 + m * .95 + fx * .9)) * .92
for sig, name in [(m, 'score'), (fx, 'effects'), (mixd, 'premix')]: wavfile.write(out / f'{name}.wav', S, (np.clip(sig, -1, 1) * 32767).astype('<i2'))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(out / 'premix.wav'), '-af', 'loudnorm=I=-14:TP=-1.8:LRA=7', '-ar', '48000', '-ac', '2', str(out / 'mix.tmp.wav')], check=True)
probe = subprocess.run(['ffmpeg', '-nostats', '-i', str(out / 'mix.tmp.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
level = float(probe.split('Integrated loudness:')[-1].split('I:')[1].split('LUFS')[0])
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(out / 'mix.tmp.wav'), '-af', f'volume={-14.0 - level:.2f}dB,alimiter=limit=0.82:level=false', '-ar', '48000', str(out / 'mix.wav')], check=True)
os.remove(out / 'mix.tmp.wav')
print('music segments', [(a, round(b, 1), round(c, 1)) for a, b, c in merged]); print('peaks', round(np.abs(m).max(), 3), round(np.abs(fx).max(), 3), round(np.abs(mixd).max(), 3))
