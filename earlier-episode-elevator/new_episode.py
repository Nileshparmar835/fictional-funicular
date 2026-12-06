from pathlib import Path
import shutil,sys,json,re
root=Path(__file__).resolve().parent
title=' '.join(sys.argv[1:]).strip()
slug=re.sub('[^a-zA-Z0-9]+','-',title).strip('-')
if not slug:raise SystemExit('Give a story title with letters or digits')
dest=root.parent/slug
shutil.copytree(root,dest,ignore=shutil.ignore_patterns('output','*.zip','frames','__pycache__','.venv','.git','*.so','*.dll','*.dylib'))
(dest/'output').mkdir()
t=json.loads((dest/'timeline.json').read_text());t['title']=title
(dest/'timeline.json').write_text(json.dumps(t,indent=2))
(dest/'BRIEF.md').write_text('# '+title+'\n\nNew fiction assignment. Rework the example cast, story, blocking, props, timings and sound. Preserve the source project.\n',encoding='utf8')
print(dest)
