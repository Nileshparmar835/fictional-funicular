from film import *
from pathlib import Path
p=Path('output')
def fmt(s):
 ms=round(s*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
assert len(plan['shots'])==len(cuts)-1
assert all(0<=a<b<=T+.01 for a,b,w in groups)
(p/'Camera.srt').write_text(''.join(f'{j+1}\n{fmt(a)} --> {fmt(min(b+.13,groups[j+1][0]-.001 if j+1<len(groups) else T))}\n{w}\n\n' for j,(a,b,w) in enumerate(groups)),encoding='utf8')
(p/'Script.md').write_text('# '+plan['title']+'\n\n'+''.join(f"**{b['start']:.2f}s**  {b['text']}\n\n" for b in beats)+'## Shot order\n\n'+''.join(f"{j+1}. {clock(cuts[j]):.2f}s — {name}\n" for j,name in enumerate(plan['shots'])),encoding='utf8')
a=Image.new('RGB',(1560,630),'#eee4cf')
text(a,48,50,'CAST   /   '+plan['title'].upper(),34,ink,anchor='lm')
for j,(name,c) in enumerate(cast.items()):
 x=160+310*j;shadow(a,x,488,90)
 if j<3:actor(a,x,488,.92,.35,[1,0,2][j],['surprise','smile','smug'][j],['camera','glass','chin'][j])
 elif j==3:visitor(a,x,488,.96,.35,True)
 else:cat(a,x,488,1.45,.35)
 text(a,x,538,name,31,ink);text(a,x,581,c['role'],21,'#81543e')
a.save(p/'Cast.jpg',quality=94)
