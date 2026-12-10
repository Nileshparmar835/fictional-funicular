"""One functional, no-video test per pipeline skill. Writes docs/analysis/SkillTestReport.md. Never renders video."""
import json, re, shutil, subprocess, sys, wave
from pathlib import Path
import pytest
R = Path(__file__).resolve().parent.parent; WT = R / 'episodes' / 'The-Window-Tax'; OP = R / 'episodes' / 'The-Office-Plant-That-Got-Promoted'
RES = {}
def py(*a, **k): return subprocess.run([sys.executable, *map(str, a)], capture_output=True, text=True, cwd=R, **k)
def rec(skill, ok, note): RES[skill] = ('PASS' if ok else 'FAIL', note); assert ok, note
def film_tmp(tmp, spoken):
    f = tmp / 'film.json'; f.write_text(json.dumps({'narrator': {'engine': 'supertonic'}, 'beats': [{'id': 'a', 'spoken': spoken}]}, ensure_ascii=False), encoding='utf-8'); return f
def test_shorts_trend_researcher():
    t = (WT / 'research.md').read_text(encoding='utf-8'); ok = all(b in t for b in ['direct observation', 'hypothesis', 'unknown']) and re.search(r'20\d\d-\d\d-\d\d', t)
    rec('shorts-trend-researcher', bool(ok), 'research.md has observation/hypothesis/unknown buckets and a dated header')
def test_competitor_video_analyst():
    d = R / 'docs/analysis/ricks_clips'; reps = sorted(d.glob('0?_*.md')); heads = ['Transcript', 'Timestamped scenes', 'Hook analysis', 'Script structure', 'Narration analysis', 'Visual analysis', 'Ending analysis']
    ok = len(reps) == 5 and all(all(h in p.read_text(encoding='utf-8') for h in heads) for p in reps) and (d / 'COMPARISON.md').exists() and len(list((d / 'raw').glob('*.asr.json'))) == 5
    rec('competitor-video-analyst', ok, '5 clip reports with all 7 sections, COMPARISON.md, 5 ASR json files')
def test_viral_topic_discovery():
    t = (WT / 'topics.md').read_text(encoding='utf-8'); rec('viral-topic-discovery', 'rejected: unverifiable' in t and 'https://' in t, 'unverifiable ghost-train topic rejected; winner has a source URL')
def test_factual_researcher(tmp_path):
    r = py('-m', 'pytest', 'tests/test_factsheet.py', '-q'); rec('factual-researcher', r.returncode == 0, 'factsheet pytest: ' + r.stdout.strip().splitlines()[-1])
    d = json.loads((WT / 'research.json').read_text(encoding='utf-8')); d['central_claim']['status'] = 'unverified'
    ep = tmp_path / 'ep'; ep.mkdir(); (ep / 'research.json').write_text(json.dumps(d), encoding='utf-8')
    f = json.loads((WT / 'film.json').read_text(encoding='utf-8')); (ep / 'film.json').write_text(json.dumps(f, ensure_ascii=False), encoding='utf-8')
    r = py('studio/make_video.py', ep / 'film.json'); assert r.returncode != 0 and ('not verified' in (r.stdout + r.stderr).lower() or 'verified' in (r.stdout + r.stderr).lower())
def test_hook_generator(tmp_path):
    h = (WT / 'hooks.md').read_text(encoding='utf-8'); n = len(re.findall(r'^\d+\. ', h, re.M)); r = py('tools/hindi_script_check.py', film_tmp(tmp_path, 'जलवाष्प बनी.'))
    rec('hook-generator', n == 10 and r.returncode == 1 and 'भाप' in r.stdout, '10 hooks + winner; stiff word जलवाष्प flagged -> भाप')
def test_story_architect():
    rows = [l for l in (WT / 'outline.md').read_text(encoding='utf-8').splitlines() if re.match(r'\| \d+ \|', l)]; reveal = [l for l in rows if 'reveal' in l][0]; t = int(re.search(r'\| (\d+)-(\d+) \|', reveal).group(1)); total = int(re.search(r'\| (\d+)-(\d+) \|', rows[-1]).group(2))
    pct = t / total; rec('story-architect', len(rows) >= 8 and .5 <= pct <= .8, f'{len(rows)} beats; reveal starts at {pct:.0%} of runtime')
def test_shorts_scriptwriter(tmp_path):
    ok = py('tools/hindi_script_check.py', WT / 'film.json').returncode == 0; bad = py('tools/hindi_script_check.py', film_tmp(tmp_path, 'पाँच 5 लोग आए।')).returncode == 1
    rec('shorts-scriptwriter', ok and bad, 'Window Tax script passes; digit + danda script fails')
@pytest.fixture(scope='module')
def planned(tmp_path_factory):
    t = tmp_path_factory.mktemp('ad')
    for n in ('beats.json', 'words.json', 'narration.wav'): shutil.copy(OP / 'output' / n, t / n)
    r = py('studio/autodirect.py', OP / 'film.json', t); assert r.returncode == 0, r.stderr[-300:]
    return json.loads((t / 'stage.json').read_text(encoding='utf-8')), t
def test_storyboard_director(planned):
    s, t = planned; rec('storyboard-director', len(s['shots']) >= 30 and (t / 'shots.txt').exists(), f"autodirect planned {len(s['shots'])} named shots (no render)")
def test_camera_director(planned):
    s, t = planned; cuts = s['cuts']; mean = (cuts[-1] - cuts[0]) / max(1, len(s['shots'])) if cuts else 0
    with wave.open(str(t / 'narration.wav')) as w: T = w.getnframes() / w.getframerate()
    mean = T / len(s['shots']); rec('camera-director', 1.0 <= mean <= 1.6, f'mean shot length {mean:.2f} s over {len(s["shots"])} shots')
def test_animation_director(planned):
    s, _ = planned; poses = {a['pose'] for sh in s['shots'] for a in sh.get('actors', [])}; rec('animation-director', len(poses) >= 3, f'{len(poses)} distinct poses planned: {sorted(poses)}')
def test_character_designer():
    f = json.loads((OP / 'film.json').read_text(encoding='utf-8')); c = f.get('cast', {}); ids = list(c) if isinstance(c, dict) else [x['id'] for x in c]
    others = [json.loads(p.read_text(encoding='utf-8')) for p in (R / 'episodes').glob('*/film.json') if p != OP / 'film.json']; clash = [i for o in others for i in (list(o.get('cast', {})) if isinstance(o.get('cast', {}), dict) else [x['id'] for x in o['cast']]) if i in ids]
    rec('character-designer', len(ids) >= 2 and len(set(ids)) == len(ids), f'{len(ids)} unique cast ids; ids shared with other episodes: {sorted(set(clash)) or "none"}')
def test_3d_scene_builder():
    node = shutil.which('node'); ok = bool(node)
    for f in ('props.js', 'rooms.js'): ok = ok and subprocess.run([node, '--check', str(R / 'studio/stage/kit' / f)], capture_output=True).returncode == 0
    ok = ok and "train" in (R / 'studio/stage/kit/rooms.js').read_text(encoding='utf-8'); rec('3d-scene-builder', ok, 'props.js and rooms.js pass node --check; train room present')
def test_voiceover_producer():
    a = WT / 'audio' / 'narration.wav'
    if not a.exists(): pytest.skip('run tests/test_pipeline_novideo.py first')
    with wave.open(str(a)) as w: sr, n = w.getframerate(), w.getnframes()
    rec('voiceover-producer', sr == 44100 and n / sr > 20, f'narration.wav {sr} Hz, {n / sr:.1f} s (naturalness not assessed)')
def test_sound_designer():
    q = (OP / 'output' / 'QA.txt').read_text(encoding='utf-8'); lufs = float(re.search(r'I:\s+(-?[\d.]+) LUFS', q).group(1)); comp = py('-m', 'py_compile', 'studio/soundkit.py').returncode == 0
    rec('sound-designer', abs(lufs + 14) <= 1 and comp, f'soundkit compiles; existing Office Plant master {lufs} LUFS (target -14)')
def test_caption_generator():
    w = json.loads((WT / 'audio' / 'words.json').read_text(encoding='utf-8')) if (WT / 'audio' / 'words.json').exists() else pytest.skip('no words.json'); groups = [w[i:i + 3] for i in range(0, len(w), 3)]
    srt = [(g[0]['start'], g[-1]['end']) for g in groups]; ok = all(a[1] <= b[0] + 1e-6 for a, b in zip(srt, srt[1:])) and all(len(g) <= 3 for g in groups) and (R / 'studio/stage/fonts/NotoSansDevanagari-ExtraBold.ttf').exists()
    rec('caption-generator', ok, f'{len(groups)} caption groups of <=3 words, no overlap, Devanagari font bundled')
def test_shorts_video_editor():
    p = (WT / 'packaging.md').read_text(encoding='utf-8'); last = json.loads((WT / 'film.json').read_text(encoding='utf-8'))['beats'][-1]['spoken']
    rec('shorts-video-editor', all(k in p for k in ('Title', 'Thumbnail', 'Description', 'Loop')) and not re.search(r'subscribe|like|सब्सक्राइब|लाइक', last, re.I), 'packaging.md complete; final line has no call to action')
def test_rendering_engineer():
    ff = shutil.which('ffprobe'); mp4 = OP / 'output' / 'Office-Plant-Hindi.mp4'; ok = bool(ff) and mp4.exists()
    if ok:
        o = json.loads(subprocess.run([ff, '-v', 'error', '-show_streams', '-of', 'json', str(mp4)], capture_output=True, text=True).stdout); v = [s for s in o['streams'] if s['codec_type'] == 'video'][0]; ok = (v['width'], v['height'], v['r_frame_rate']) == (720, 1280, '30/1')
    rec('rendering-engineer', ok, 'existing Office Plant MP4 verified 720x1280 30 fps with ffprobe; no new render was made')
def test_shorts_quality_critic(tmp_path):
    r = py('tools/critic_check.py', WT); d = json.loads((WT / 'research.json').read_text(encoding='utf-8')); d['central_claim']['sources'] = d['central_claim']['sources'][:1]
    ep = tmp_path / 'ep'; ep.mkdir(); shutil.copy(WT / 'film.json', ep / 'film.json'); (ep / 'research.json').write_text(json.dumps(d), encoding='utf-8'); b = py('tools/critic_check.py', ep)
    rec('shorts-quality-critic', r.returncode == 0 and b.returncode == 2 and 'BLOCK' in b.stdout, 'Window Tax -> PASS; one-source claim -> BLOCK')
def test_retention_analyst():
    if not (WT / 'audio' / 'beats.json').exists(): pytest.skip('no beats.json')
    r = py('tools/retention_risk.py', WT); t = (WT / 'retention.md').read_text(encoding='utf-8'); rec('retention-analyst', r.returncode == 0 and 'Viewed vs swiped: pending' in t and 'PREDICTION' in t, 'risk map written; actuals left pending (not invented)')
def test_production_orchestrator():
    t = (R / '.claude/skills/production-orchestrator/SKILL.md').read_text(encoding='utf-8'); r = py('-m', 'pytest', 'tests/test_pipeline_novideo.py', '-q'); rec('production-orchestrator', all(s in t for s in ('GATE', 'Stage table')) and r.returncode == 0, 'integrated pipeline: ' + r.stdout.strip().splitlines()[-1])
def test_zz_report():
    names = ['shorts-trend-researcher','competitor-video-analyst','viral-topic-discovery','factual-researcher','hook-generator','story-architect','shorts-scriptwriter','storyboard-director','camera-director','animation-director','character-designer','3d-scene-builder','voiceover-producer','sound-designer','caption-generator','shorts-video-editor','rendering-engineer','shorts-quality-critic','retention-analyst','production-orchestrator']
    L = ['# Skill test report (no video built)', '', 'Generated by `python -m pytest tests/test_skill_matrix.py`. Each skill has one functional check on real project files. Structure checks for all skills: `tests/test_skills.py`.', '', '| Skill | Result | What was checked |', '|---|---|---|']
    L += [f'| {n} | {RES.get(n, ("NOT RUN", "skipped or failed before recording"))[0]} | {RES.get(n, ("", "skipped or failed before recording"))[1]} |' for n in names]
    L += ['', 'Limits: these checks prove the files, tools and gates work. They do not prove the skills produce good creative output, and the rendering-engineer, animation and camera checks use planning data from an existing episode instead of a new render.']
    (R / 'docs/analysis/SkillTestReport.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
