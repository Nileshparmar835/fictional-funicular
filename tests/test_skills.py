"""Structure + integration tests for the 20 pipeline skills (no video, no network)."""
import re, subprocess, sys, json
from pathlib import Path
R = Path(__file__).resolve().parent.parent; S = R / '.claude' / 'skills'
TWENTY = ['shorts-trend-researcher','competitor-video-analyst','viral-topic-discovery','factual-researcher','shorts-scriptwriter','hook-generator','story-architect','storyboard-director','character-designer','3d-scene-builder','animation-director','camera-director','voiceover-producer','sound-designer','caption-generator','shorts-video-editor','rendering-engineer','shorts-quality-critic','retention-analyst','production-orchestrator']
SECTIONS = ['Responsibilities','Inputs','Outputs','Workflow','Quality standards','Error handling','Examples','Integration with other skills','Test cases']
ALL = {p.name for p in S.iterdir() if p.is_dir()}
def text(n): return (S / n / 'SKILL.md').read_text(encoding='utf-8')
def test_all_twenty_exist_no_stubs_no_duplicates():
    assert set(TWENTY) <= ALL
    assert len(TWENTY) == len(set(TWENTY)) == 20
    for n in ALL: assert (S / n / 'SKILL.md').exists(), n
def test_frontmatter_name_matches_folder():
    for n in ALL:
        m = re.match(r'---\nname: (.+)\ndescription: (.+)\n---\n', text(n)); assert m, n
        assert m.group(1).strip() == n and len(m.group(2)) > 40, n
def test_required_sections_and_depth():
    for n in TWENTY:
        t = text(n)
        for s in SECTIONS: assert re.search(rf'^## {re.escape(s)}$', t, re.M), f'{n} lacks {s}'
        assert len(t.splitlines()) >= 40, n
def test_integration_names_are_real_skills():
    for n in TWENTY:
        t = text(n); sec = t.split('## Integration with other skills')[1].split('## Test cases')[0]
        for line in sec.splitlines():
            if line.startswith('- Upstream') or line.startswith('- Downstream'):
                for w in re.split(r'[,:]', line.split(':', 1)[1]):
                    w = w.strip().rstrip('.')
                    if w and w not in ('user brief','user uploads','user','all skills','every production skill','user brief, production-orchestrator') and not w.startswith('user'):
                        assert w in ALL, f'{n}: unknown skill {w}'
def test_referenced_repo_paths_exist():
    for n in ALL:
        for p in re.findall(r'`((?:tools|studio|docs|tests)/[A-Za-z0-9_./-]+\.(?:py|md|json|js))`', text(n)):
            assert (R / p).exists(), f'{n}: missing {p}'
def test_no_old_skill_names_as_instructions():
    for old in ['viral-animated-script','pitch-hooks','direct-fiction','perform-kokoro']:
        for n in ['CLAUDE.md']:
            assert old not in (R / n).read_text(encoding='utf-8'), (n, old)
def test_orchestrator_stage_table_covers_all_skills():
    t = text('production-orchestrator')
    for n in TWENTY:
        if n != 'production-orchestrator': assert n in t, n
def test_hindi_checker_flags_stiff_word_and_digits(tmp_path):
    f = tmp_path / 'film.json'
    f.write_text(json.dumps({'beats': [{'spoken': 'जलवाष्प बनी और 5 लोग आए।'}]}, ensure_ascii=False), encoding='utf-8')
    r = subprocess.run([sys.executable, str(R / 'tools' / 'hindi_script_check.py'), str(f)], capture_output=True, text=True)
    assert r.returncode == 1 and 'भाप' in r.stdout
def test_hindi_checker_passes_clean_script(tmp_path):
    f = tmp_path / 'film.json'
    f.write_text(json.dumps({'beats': [{'spoken': 'यह कुर्सी किसी की नहीं थी. फिर भी सब उसे छोड़कर बैठते थे.'}]}, ensure_ascii=False), encoding='utf-8')
    r = subprocess.run([sys.executable, str(R / 'tools' / 'hindi_script_check.py'), str(f)], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout
