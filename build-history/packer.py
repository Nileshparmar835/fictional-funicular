import shutil,subprocess as sp,sys
from pathlib import Path
base=Path('/home/claude/nileshparmar835');scratch=Path(sys.argv[1]);top=scratch/'pack'/'The Number Above My Brother Complete Project'
def copy(src,dst,skip):
    def ig(d,names):
        rel=Path(d).relative_to(src)
        return [n for n in names if n in ('__pycache__','.venv','.git','pack','packtest') or (rel/n).as_posix() in skip]
    shutil.copytree(src,dst,ignore=ig,dirs_exist_ok=True,symlinks=False)
B=base/'The-Number-Above-My-Brother'
copy(B,top/'project',{'output/frames','Demo-Frames.zip','output/The Number Above My Brother.mp4'})
copy(base/'ubiquitous',top/'original-template',{'models','refs'})
copy(base/'The-Elevator-That-Skipped-Tomorrow',top/'earlier-episode-elevator',{'models','refs','output/frames','Demo-Frames.zip','output/The Elevator That Skipped Tomorrow.mp4'})
copy(scratch,top/'build-history',set())
lines=set()
for cmd,keep in ((str(B/'.venv/bin/python'),None),('python3',('playwright==','greenlet==','pyee=='))):
    out=sp.run([cmd,'-m','pip','freeze'],capture_output=True,text=True).stdout.split()
    lines|={l for l in out if '==' in l and (keep is None or l.lower().startswith(keep))}
(top/'project/requirements-tested.txt').write_text('\n'.join(sorted(lines,key=str.lower))+'\n')
