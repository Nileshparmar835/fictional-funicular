import json,subprocess as sp,zipfile,wave
from pathlib import Path
p='output/Elevator.mp4'
info=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',p]))
v,a=info['streams'];assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(720,1280,'30/1','h264','aac')
assert abs(float(v['duration'])-float(a['duration']))<.06
with zipfile.ZipFile('Demo-Frames.zip') as z:assert len(z.namelist())==int(v['nb_frames']) and z.testzip() is None
r=sp.run(['ffmpeg','-xerror','-nostats','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True,text=True)
s=f"Full decode passed. H.264 720x1280 30 fps, AAC {a['sample_rate']} Hz. Video {v['duration']} s, audio {a['duration']} s. {v['nb_frames']} frames, archive CRC passed.\n"+r.stderr.split('Summary:')[-1]
print(s);Path('output/QA.txt').write_text(s)
