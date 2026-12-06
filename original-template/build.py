import subprocess as sp,os,sys,argparse,json,wave
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def run(*args):sp.run([sys.executable,*args],check=True)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for flag in ['voice','preview','reset-edit','sets']:p.add_argument('--'+flag,action='store_true')
 a=p.parse_args()
 if a.voice:run('voice.py','story.json','output')
 if a.reset_edit:
  beats=json.load(open('output/beats.json'))
  with wave.open('output/narration.wav') as w:end=w.getnframes()/w.getframerate()
  t=json.load(open('timeline.json'));t['anchors']=[b['start'] for b in beats]+[end]
  t['cuts']=t['anchors'].copy();t['shots']=[b['id'] for b in beats]
  Path('timeline.json').write_text(json.dumps(t,indent=2))
  print('New timing scaffold saved. Write the shots in film.py and cues in sound.py before preview.');sys.exit()
 if [b['spoken'] for b in json.load(open('story.json'))]!=[b['text'] for b in json.load(open('output/beats.json'))]:sys.exit('Text changed. Run with --voice.')
 run('production.py');run('film.py')
 if a.sets:run('sets.py')
 if not a.preview:run('sound.py');run('render.py');run('verify.py')
