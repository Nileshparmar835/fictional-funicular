import os,zipfile
os.environ['OPENBLAS_NUM_THREADS']='1'
from film import *
from multiprocessing import Pool
def render(n):
 b=io.BytesIO();frame(n/30).save(b,'JPEG',quality=96,subsampling=0);return b.getvalue()
if __name__=='__main__':
 n=math.ceil(T*30)
 p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i','output/mix.wav','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-preset','veryfast','-threads','3','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart','output/Camera.mp4'],stdin=subprocess.PIPE)
 with Pool(int(os.getenv('WORKERS','5'))) as workers,zipfile.ZipFile('Demo-Frames.zip','w',zipfile.ZIP_STORED) as z:
  for i,b in enumerate(workers.imap(render,range(n),chunksize=4)):
   p.stdin.write(b);z.writestr(f'demo-frames/{i:05d}.jpg',b)
   if i%120==0:print(i,n,flush=True)
 p.stdin.close()
 if p.wait():raise RuntimeError('Encoding failed')
