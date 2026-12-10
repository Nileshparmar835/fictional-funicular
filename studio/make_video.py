"""One command from film.json to finished MP4.

  python make_video.py episodes/MyFilm/film.json            # voice, direct, cast sheet, storyboard (fast preview)
  python make_video.py episodes/MyFilm/film.json --full     # ... then sound, render every frame, encode, QA
  python make_video.py film.json --steps voice,direct       # run chosen steps only (voice direct preview sound render finish)
Run it with a Python that has the requirements (setup.sh creates .venv with all of them).
"""
import argparse, json, os, subprocess as sp, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parent
def link(work, name, target):
    p = work / name
    if p.is_symlink() or p.exists(): return
    os.symlink(os.path.relpath(target, work), p)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('film', type=Path); ap.add_argument('--full', action='store_true'); ap.add_argument('--steps')
    a = ap.parse_args(); film = a.film.resolve(); work = film.parent; spec = json.loads(film.read_text())
    (work / 'output').mkdir(exist_ok=True)
    if spec.get('factual'):  # fact gate: a factual film needs a stamped research.json (tools/factsheet.py)
        rj = work / 'research.json'; sys.path.insert(0, str(REPO / 'tools'))
        import factsheet
        probs = factsheet.check(json.loads(rj.read_text(encoding='utf-8'))) if rj.exists() else ['research.json missing (python tools/factsheet.py init ...)']
        if probs: sys.exit('FACT GATE: cannot make a factual film until verified:\n  ' + '\n  '.join(probs))
    for need in ('research.md', 'hooks.md'):
        f = work / need
        if not f.exists() or f.stat().st_size < 400: print(f'WARNING: {need} is missing or still a stub. Run the shorts-trend-researcher skill first (trend research, hook choice, retention-first script).', flush=True)
    models = REPO / 'project' / 'models'; assets = REPO / 'project' / 'assets'
    link(work, 'stage', HERE / 'stage'); link(work, 'viewer', HERE / 'viewer'); link(work, 'assets', assets); link(work, 'models', models)
    venv = REPO / '.venv' / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python'); py = str(venv) if venv.exists() else sys.executable
    def run(script, *args, exe=None): print('>>', script, *args, flush=True); sp.run([exe or sys.executable, str(HERE / script), *args], cwd=work, check=True)
    steps = a.steps.split(',') if a.steps else (['voice', 'direct', 'preview', 'sound', 'render', 'finish'] if a.full else ['voice', 'direct', 'preview'])
    if 'voice' in steps:
        eng = json.loads(Path(film).read_text()).get('narrator', {}).get('engine', 'kokoro')
        run('supertonic_voice.py' if eng == 'supertonic' else 'voice.py', str(film), 'output', exe=py)
    if 'direct' in steps: run('autodirect.py', str(film), 'output')
    if 'preview' in steps: run('render.py', '--cast', '--storyboard'); run('finish.py', str(film), '--script-only')
    if 'sound' in steps: run('soundkit.py', str(film), 'output')
    if 'render' in steps:
        import shutil
        if '--keep-frames' not in sys.argv: shutil.rmtree(work / 'output' / 'frames', ignore_errors=True)
        run('render.py', '--full')
    if 'finish' in steps: run('finish.py', str(film))
    print('done. Outputs in', work / 'output')
if __name__ == '__main__': main()
