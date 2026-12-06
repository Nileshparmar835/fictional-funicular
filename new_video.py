"""python new_video.py "Title"  ->  episodes/<Title>/  (a sibling of the master example, ready to rewrite).

Copies the master pipeline from project/ (renderer, voice, sound, finish, verify, skills, stage/*.js as reference),
links the large shared folders (models, refs, viewer, assets) instead of duplicating them, and writes a fresh BRIEF.md.
The scripts implement ONE film. For a new plot you rewrite story.json, cast.json, stage/rig.js, stage/sets.js,
stage/shots.js, plan.py and sound.py. See docs/Playbook.md.
"""
import json, os, re, shutil, sys
from pathlib import Path
root = Path(__file__).resolve().parent
master = root / 'project'
title = ' '.join(sys.argv[1:]).strip()
slug = re.sub('[^A-Za-z0-9]+', '-', title).strip('-')
if not slug:
    raise SystemExit('Give a title: python new_video.py "The Last Ticket"')
dest = root / 'episodes' / slug
if dest.exists():
    raise SystemExit(f'{dest} already exists. Pick another title or work in it.')
shared = {'models', 'refs', 'viewer', 'assets'}
shutil.copytree(master, dest, ignore=shutil.ignore_patterns('CLAUDE.md', '.claude', 
    'output', '*.zip', 'frames', '__pycache__', '.venv', '.git', *shared, 'timeline.json', 'new_episode.py', 'archive.py',
    'hooks.md', 'Review.md', 'README.md', 'BRIEF.md'))
for name in shared:  # relative symlinks keep the repo small
    os.symlink(os.path.relpath(master / name, dest), dest / name)
if (root / '.venv').exists():
    os.symlink(os.path.relpath(root / '.venv', dest), dest / '.venv')
(dest / 'output').mkdir()
(dest / 'example').mkdir()  # keep the master's story/cast for reference, then overwrite the live files
for f in ['story.json', 'cast.json']:
    shutil.copy(master / f, dest / 'example' / f)
shutil.copy(master / 'timeline.json', dest / 'example' / 'timeline.json')
for f in ['verify.py', 'finish.py', 'production.py']:  # neutral output names
    p = dest / f
    p.write_text(p.read_text().replace('Brother.mp4', 'Film.mp4').replace('Brother.srt', 'Film.srt'))
p = dest / 'plan.py'
p.write_text(p.read_text().replace("title='The Number Above My Brother'", f"title={title!r}"))
(dest / 'BRIEF.md').write_text(f"""# {title}

Follow docs/Playbook.md at the repo root. Fill in:

- Audience / image (line-1 visual question) / tension / tone / narrator (name, gender, relationship)
- Cause and effect list (numbered, 6-9 steps) and the final visual consequence
- No on-screen fiction label

Master example for structure and numbers: ../../project (story.json, plan.py, stage/shots.js). Copies of its story/cast
are in example/ for reference; overwrite story.json, cast.json, plan.py CUTS/NAMES, stage/*.js and sound.py.
""", encoding='utf8')
(dest / 'hooks.md').write_text('# Ten first lines (image / question / stakes / payoff, 0-3)\n\n1. \n', encoding='utf8')
print(dest)
print('Next: write hooks.md, BRIEF.md, cast.json, story.json; audition lines with tools/voice_lab.py; then python build.py --voice --preview')
