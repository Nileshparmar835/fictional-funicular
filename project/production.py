"""Write Script.md and the caption sidecar from the recorded take."""
import json
from pathlib import Path
import numpy as np
from plan import build
t,beats,groups,T=build();p=Path('output')
clock=lambda x:float(np.interp(x,t['anchors'],[b['start'] for b in beats]+[T]))
def fmt(s):
    ms=round(s*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(p/'Brother.srt').write_text(''.join(f'{j+1}\n{fmt(a)} --> {fmt(min(b+.13,groups[j+1][0]-.001 if j+1<len(groups) else T))}\n{w}\n\n' for j,(a,b,w) in enumerate(groups)),encoding='utf8')
(p/'Script.md').write_text('# '+t['title']+f'\n\nNarrator: Kokoro am_michael. Running time {T:.2f} s.\n\n'+''.join(f"**{b['start']:05.2f}s**  {b['text'].replace('Missus','Mrs.')}\n\n" for b in beats)+'## Shot order\n\n'+''.join(f"{j+1}. {clock(t['cuts'][j]):.2f}s  {n}\n" for j,n in enumerate(t['shots'])),encoding='utf8')
print('script and captions written')
