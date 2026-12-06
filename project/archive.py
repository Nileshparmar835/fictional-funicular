from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess as sp,zipfile,json,sys,hashlib,csv,io
from PIL import Image,ImageDraw
import numpy as np
def scan(f):
 n=f.stem.split('_')[-1];d=Path('frames')/n;d.mkdir(exist_ok=True,parents=True)
 info=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_streams','-of','json',str(f)]))['streams'][0]
 sp.run(['ffmpeg','-threads','2','-v','error','-y','-i',str(f),'-an','-threads','2','-fps_mode','passthrough','-q:v','6','-start_number','0',str(d/'%05d.jpg')],check=True)
 files=sorted(d.glob('*.jpg'));assert len(files)==int(info['nb_frames'])
 prev=None;changes=[];idx=io.StringIO();writer=csv.writer(idx);writer.writerow(['frame','seconds','luma_delta','path'])
 sheet=Image.new('RGB',(1080,1920),'#121424');dr=ImageDraw.Draw(sheet);samples={int(x):i for i,x in enumerate(np.linspace(0,len(files)-1,60))}
 for i,p in enumerate(files):
  with Image.open(p) as im:
   im.draft('RGB',(95,169));a=np.asarray(im.resize((32,56)).convert('L'),dtype=float);delta=np.abs(a-prev).mean() if i else 0;prev=a
   if delta>18 and (not changes or i-changes[-1]>=6):changes.append(i)
   writer.writerow([i,'%.5f'%(i/30),'%.3f'%delta,p.as_posix()])
   if i in samples:
    j=samples[i];x=j%10*108;y=j//10*320;sheet.paste(im.resize((108,192)),(x,y));dr.text((x+4,y+198),'%.2fs'%(i/30),fill='white')
 sheet=Image.fromarray(np.concatenate([np.array(sheet.crop((0,y,1080,y+216))) for y in range(0,1920,320)]));sheet.save('refs/'+n+'.jpg',quality=91)
 Path('refs/'+n+'.csv').write_text(idx.getvalue());print(n,len(files),flush=True)
 return dict(clip=n,frames=len(files),fps=30,seconds=float(info['duration']),width=info['width'],height=info['height'],changes=changes,sha256=hashlib.sha256(f.read_bytes()).hexdigest())
if __name__=='__main__':
 sources=sorted(Path(sys.argv[1] if len(sys.argv)>1 else 'refs/originals').glob('*.mp4'));Path('refs').mkdir(exist_ok=True)
 with ThreadPoolExecutor(3) as p:out=list(p.map(scan,sources))
 Path('refs/index.json').write_text(json.dumps(out,indent=2))
 for j in range(0,len(out),3):
  with zipfile.ZipFile('Frames-%02d.zip'%(1+j//3),'w',zipfile.ZIP_STORED) as z:
   for c in out[j:j+3]:
    n=c['clip']
    for f in sorted((Path('frames')/n).glob('*.jpg')):z.write(f)
    for ext in ['.jpg','.csv']:z.write('refs/'+n+ext)
   z.write('refs/index.json')
