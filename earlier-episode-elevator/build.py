"""python build.py [--voice] [--preview] rebuilds the episode. Rendering is local: Chromium software WebGL, Kokoro, FFmpeg."""
import subprocess as sp,os,sys,argparse,json,shutil
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def run(*args):
    venv=Path('.venv/Scripts/python.exe' if os.name=='nt' else '.venv/bin/python')
    exe=str(venv) if args[0]=='voice.py' and venv.exists() else sys.executable
    sp.run([exe,*args],check=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--voice',action='store_true');p.add_argument('--preview',action='store_true');a=p.parse_args()
    if a.voice:run('voice.py','story.json','output')
    if [b['spoken'] for b in json.load(open('story.json'))]!=[b['text'] for b in json.load(open('output/beats.json'))]:sys.exit('Text changed. Run with --voice.')
    run('production.py');run('render3d.py','--cast','--storyboard')
    if not a.preview:
        shutil.rmtree('output/frames',ignore_errors=True)
        run('sound.py');run('render3d.py','--full');run('finish.py');run('verify.py')
