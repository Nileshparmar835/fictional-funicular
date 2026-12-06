"""Encode the rendered frames with the mix and keep the exact frames sent to the encoder."""
import subprocess as sp,zipfile,wave,math
from pathlib import Path
with wave.open('output/narration.wav') as w:n=math.ceil(w.getnframes()/w.getframerate()*30)
frames=[Path(f'output/frames/{i:05d}.jpg') for i in range(n)]
missing=[f for f in frames if not f.exists()]
if missing:raise SystemExit(f'{len(missing)} frames missing: run render3d.py --full')
sp.run(['ffmpeg','-v','error','-y','-framerate','30','-i','output/frames/%05d.jpg','-i','output/mix.wav','-frames:v',str(n),
 '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 '-c:v','libx264','-preset','medium','-tune','film','-crf','23','-c:a','aac','-b:a','192k','-movflags','+faststart','output/Elevator.mp4'],check=True)
with zipfile.ZipFile('Demo-Frames.zip','w',zipfile.ZIP_STORED) as z:
    for i,f in enumerate(frames):z.write(f,f'demo-frames/{i:05d}.jpg')
print('encoded',n,'frames')
