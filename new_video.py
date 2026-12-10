"""python new_video.py "Title"            -> episodes/<Title>/film.json (data-driven studio film, the normal route)
python new_video.py "Title" --classic   -> episodes/<Title>/ copy of the hand-coded master pipeline (project/)

Studio route: edit film.json, then  python studio/make_video.py episodes/<Title>/film.json --full
See docs/FilmSpec.md for every field and docs/Playbook.md for the style.
"""
import json, os, re, shutil, sys
from pathlib import Path
root = Path(__file__).resolve().parent
args = [a for a in sys.argv[1:] if not a.startswith('--')]; classic = '--classic' in sys.argv
title = ' '.join(args).strip(); slug = re.sub('[^A-Za-z0-9]+', '-', title).strip('-')
if not slug: raise SystemExit('Give a title: python new_video.py "The Last Ticket"')
dest = root / 'episodes' / slug
if dest.exists(): raise SystemExit(f'{dest} already exists. Pick another title or work in it.')
if not classic:
    dest.mkdir(parents=True)
    spec = json.loads((root / 'studio' / 'film.template.json').read_text()); spec['title'] = title
    (dest / 'film.json').write_text(json.dumps(spec, indent=2), encoding='utf8')
    (dest / 'hooks.md').write_text('# Ten first lines (image / question / stakes / payoff, 0-3)\n\n1. \n', encoding='utf8')
    (dest / 'research.md').write_text('# Trend research (shorts-trend-researcher skill)\n\n## Working formats now\n\n## Saturated, avoid or twist\n\n## Hook patterns seen (paraphrased)\n\n## Formats chosen and why\n\n## Sources (links, date retrieved)\n\n## Pre-build score (8 items, 0-2 each)\n', encoding='utf8')
    print(dest / 'film.json')
    print(f'Next: run the shorts-trend-researcher skill (fill research.md and hooks.md), then fill film.json (cast, places, beats).\n  python studio/make_video.py "{dest / "film.json"}"          # voice + storyboard preview\n  python studio/make_video.py "{dest / "film.json"}" --full   # full film')
    raise SystemExit
master = root / 'project'; shared = {'models', 'refs', 'viewer', 'assets'}
shutil.copytree(master, dest, ignore=shutil.ignore_patterns('CLAUDE.md', '.claude', 'output', '*.zip', 'frames', '__pycache__', '.venv', '.git', *shared, 'timeline.json', 'new_episode.py', 'archive.py', 'hooks.md', 'Review.md', 'README.md', 'BRIEF.md'))
for name in shared: os.symlink(os.path.relpath(master / name, dest), dest / name)
if (root / '.venv').exists(): os.symlink(os.path.relpath(root / '.venv', dest), dest / '.venv')
(dest / 'output').mkdir(); (dest / 'example').mkdir()
for f in ['story.json', 'cast.json', 'timeline.json']: shutil.copy(master / f, dest / 'example' / f)
for f in ['verify.py', 'finish.py', 'production.py']:
    p = dest / f; p.write_text(p.read_text().replace('Brother.mp4', 'Film.mp4').replace('Brother.srt', 'Film.srt'))
p = dest / 'plan.py'; p.write_text(p.read_text().replace("title='The Number Above My Brother'", f"title={title!r}"))
(dest / 'BRIEF.md').write_text(f'# {title}\n\nHand-coded route (see docs/Playbook.md). Rewrite story.json, cast.json, stage/*.js, plan.py, sound.py.\n', encoding='utf8')
print(dest)
