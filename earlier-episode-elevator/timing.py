import json,numpy as np,wave
plan=json.load(open('timeline.json'))
with wave.open('output/narration.wav') as f:duration=f.getnframes()/f.getframerate()
base=plan['anchors']
live=[b['start'] for b in json.load(open('output/beats.json'))]+[duration]
if len(live)!=len(base):raise ValueError('Update timeline anchors and choreography for your new beat count')
def edit(t):return float(np.interp(t,live,base))
def clock(t):return float(np.interp(t,base,live))
