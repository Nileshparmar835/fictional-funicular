from world import *
from actors import *
from PIL import ImageEnhance,ImageChops
import json,wave,bisect,io
beats=json.load(open('output/beats.json'));words=json.load(open('output/words.json'))
with wave.open('output/narration.wav') as w:T=w.getnframes()/w.getframerate()
def sat(x):return max(0,min(1,x))
def ease(x):x=sat(x);return x*x*(3-2*x)
def text(im,x,y,t,n=42,c='white',outline=0,anchor='mm'):
 d=ImageDraw.Draw(im);d.text((round(x),round(y)),t,font=font(n),fill=c,anchor=anchor,stroke_width=outline,stroke_fill='#19121a')
def paste(a,b,x,y):a.paste(b,(int(x-b.width/2),int(y-b.height/2)),b if b.mode=='RGBA' else None)
def makegroups():
 groups=[]
 for j,b in enumerate(beats):
  w=[a.copy() for a in words if b['start']<=a['start']<=b['speech_end']]
  while w:
   g=[w.pop(0)]
   while w and len(g)<3 and not g[-1]['text'].endswith(('.',',','?','!')) and len(' '.join(a['text'] for a in g+[w[0]]))<=14 and (len(g)==1 or len(g[-1]['text'])<4):g.append(w.pop(0))
   groups.append((g[0]['start'],g[-1]['end'],' '.join(x['text'] for x in g)))
 return groups
groups=makegroups()
@lru_cache(5)
def world(i):return Set(i)
@lru_cache(1)
def bloom():
 y,x=np.ogrid[-1:1:256j,-1:1:256j];a=Image.new('RGBA',(256,256),(255,190,61));a.putalpha(Image.fromarray((np.exp(-5*(x*x+y*y))*125).astype('uint8')));return a
@lru_cache(1)
def shade():
 y,x=np.ogrid[-1:1:1280j,-1:1:720j];return Image.fromarray(np.clip(259-28*(x*x+y*y)**1.5,0,255).astype('uint8')).convert('RGB')
def scene(j,cam,aim=(0,1,0),lens=900,soft=0):
 s=world(j);a=s.render(cam,aim,lens)
 if soft:a=a.filter(ImageFilter.GaussianBlur(soft))
 for p in s.lights:
  x,y,k=s.project(p)
  if -90<x<810 and -90<y<1370 and k<600:
   w=max(8,int(k*1.83));paste(a,bloom().resize((w,w)),x,y)
 if j==2:a=ImageChops.multiply(a,Image.new('RGB',a.size,(181,197,244)))
 return a
def person(a,j,t,id,x=0,z=0,**kw):
 s=world(j);X,Y,k=s.project((x,0,z));h=k*1.85/400
 if Y<1400 and -200<X<920:
  shadow(a,X,Y,89*h)
  sh=Image.new('RGBA',(370,84));ImageDraw.Draw(sh).polygon([(16,60),(309,9),(351,27),(37,75)],fill=(36,22,35,76));sh=sh.filter(ImageFilter.GaussianBlur(5));sh=sh.resize((max(1,int(327*h)),max(1,int(83*h))));paste(a,sh,X+h*138,Y-h*22)
 actor(a,X,Y,h,t,id,**kw)
from props import *
# The cue offsets belong to this take. The story ends at the actual last audio sample.
from timing import edit,clock,plan
cuts=plan["cuts"]
assert cuts==sorted(cuts) and len(set(cuts))==len(cuts)
def backdrop(j,u,camx=0,near=3.46,target=1.09,blur=1.1,height=1.28):
 return scene(j,(camx+.46*(u-.5),height,near-.29*u),(0,target,0),899,blur)
def D(a,t,x,y,h,m='smile',act='camera',face=1,w=0):
 shadow(a,x,y,h*.21);actor(a,x,y,h/400,t,1,m,act,face,walk=w)
def carton(a,x,y,z,tag=True):
 p=Pen(a,x,y,z);camera(p,0,0)
 if tag:
  p.l([(33,12),(49,37)],ink,1)
  p.poly([(37,32),(60,26),(68,44),(45,49)],'#ffe4a5',1)
  text(a,x+52*z,y+38*z,'$5',int(9*z),ink)
def darken(a):return ImageChops.multiply(a,Image.new('RGB',a.size,(161,177,231)))
def bed(a):
 p=Pen(a,0,0,1)
 for x in [55,663]:
  p.l([(x,469),(x,900)],ink,62);p.l([(x,469),(x,900)],'#773b33',48)
 p.poly([(-10,329),(730,329),(730,557),(-10,557)],'#416294',6);p.l([(0,519),(720,519)],'#b4dcff',16)
 p.poly([(-10,547),(730,547),(730,606),(-10,606)],'#633030',6)
 for x in [55,663]:p.e(x,571,9,9,gold,3)
@lru_cache(None)
def memory(n):
 if n=='milk':
  a=backdrop(5,.7,near=3.3);milk(a,363,839,1);actor(a,361,847,1.32,1.4,0,'surprise','shrug')
 elif n=='car':
  a=backdrop(0,.2,near=4.4);tree(a,559,831,.99);car(a,332,830,1.14,0,1)
 elif n=='visit':
  a=backdrop(0,.7,near=2.1,blur=3.4);visitor(a,496,894,1.65,0);D(a,1.2,261,1120,757,'smile','')
 elif n=='clear':
  a=darken(backdrop(6,.3,near=2.9,blur=2));D(a,1.2,318,1118,782,'panic','')
 else:
  a=darken(backdrop(6,.65,near=3,blur=3,height=.24));a=ImageEnhance.Brightness(a).enhance(.64)
  # Lower camera sees the crouching boy in the dark gap below the bed.
  D(a,.8,366,1025,448,'panic','camera');bed(a)
  p=Pen(a,0,0,1);p.poly([(0,886),(720,886),(720,1280),(0,1280)],'#493342',0);p.l([(0,891),(720,891)],'#85614e',6)
 return a
def printout(n,w,angle=0,dev=1):
 a=memory(n);h=int(w*1.15);top=205 if n!='under' else 211
 a=a.crop((0,top,720,top+828)).resize((w,h),Image.Resampling.LANCZOS)
 if dev<1:a=Image.blend(Image.new('RGB',a.size,'#eee4cd'),a,dev)
 edge=max(5,int(w*.045));b=Image.new('RGB',(w+edge*2,h+edge*4),'#fff4dc');b.paste(a,(edge,edge))
 text(b,b.width/2,h+edge*2.35,'+ 05 : 00',max(10,int(.061*w)),'#5c4135')
 return b.convert('RGBA').rotate(angle,Image.Resampling.BICUBIC,expand=True)
def reveal(j,n,u,ang=5):
 a=backdrop(j,u,near=2.75,blur=6)
 if j==6:a=darken(a)
 paste(a,printout(n,int(454+87*u),ang*(1-u*.89),ease(u*3.8)),360,577+595*(1-ease(u*4.7)))
 return a
def finder(a):
 d=ImageDraw.Draw(a,'RGBA')
 for x in [68,652]:
  for y in [214,985]:d.line((x,y+65*(1 if y==214 else -1),x,y,x+(61 if x==68 else -61),y),'white',6)
 d.ellipse((86,253,105,272),'#ff4545');text(a,170,262,'AUTO',29,'white',3)
def frame(t):
 real=t;t=edit(t)
 i=min(len(cuts)-2,bisect.bisect_right(cuts,t)-1);v=t-cuts[i];u=v/(cuts[i+1]-cuts[i]);e=ease(u)
 if i==0:
  a=backdrop(4,e,near=4.12,camx=-.44)
  person(a,4,t,1,-.62,.01,mood='idea',action='point');person(a,4,t,2,.61,-.04,mood='smug',action='chin',face=-1)
  table(a,805);carton(a,362,691,1.85)
 elif i==1:
  a=backdrop(4,u,near=2.9,blur=5);table(a,814);carton(a,320,554,5.6+1.14*e)
 elif i==2:
  a=backdrop(4,e,near=2.5,blur=3);D(a,t,339,1088,794,'idea','camera');text(a,360,246,'+ 05 : 00',54,'#ffdf80',6)
 elif i==3:
  a=backdrop(5,u,near=4.15);person(a,5,t,1,-.71,0,mood='smile',action='camera');person(a,5,t,0,.69,0,mood='smile',action='glass',face=-1)
 elif i==4:a=reveal(5,'milk',u,-8)
 elif i in [5,6]:
  a=backdrop(5,u,near=2.55,blur=2);h=692+37*e if i==5 else 1140+120*u
  actor(a,307 if i==5 else 144,1031 if i==5 else 1166,h/400,t,0,'laugh' if i==5 else 'smile','glass',talk=1 if i==5 else 0)
 elif i in [7,8,9,10,11]:
  a=backdrop(5,u,near=3.1 if i!=8 else 2.1,blur=2)
  if i in [7,8,9]:
   D(a,t,162+104*e if i==7 else 198,902,595,'smug' if i>7 else 'think','point')
  table(a,794)
  if i==7:
   f=ease(v*1.7);glass(Pen(a,0,0,1),int(287+73*f),int(571+121*f))
  elif i in [8,9]:glass(Pen(a,360,692,2.1),0,0)
  else:
   f=ease(v/.65) if i==10 else 1;cat(a,34+169*f,740,1.37,t,ease((t-16.13)*4))
   if i==10:glass(Pen(a,360,692,2.1),0,0)
   else:
    f=ease(u*1.65);glass(Pen(a,369+277*f,691+232*f*f,2.04),0,0);milk(a,508,790,ease((u-.33)*2.5))
 elif i==12:
  a=backdrop(0,u,camx=.63,near=3.59);person(a,0,t,1,mood='smile',action='camera')
 elif i==13:
  a=scene(0,(-.75+u*1.1,1.15,4-u*1.3),(0,1.29,0),900);tree(a,562,831,1);finder(a)
 elif i==14:a=reveal(0,'car',u,8)
 elif i==15:
  a=backdrop(0,u,near=2.84,blur=3);D(a,t,239,1028,730,'think','chin');timepiece(a,514,625,135,2.1+u*.13)
 elif i==16:
  a=backdrop(0,u,near=2,blur=7);timepiece(a,360,566,273,2.2+e*2*pi)
 elif i==17:
  a=backdrop(0,u,near=4.44);tree(a,559,831,.99);f=sat(u*1.26);car(a,-346+678*f,830,1.14,t if f<1 else 0,ease((u-.76)*5))
  if u>.78:
   p=Pen(a,512,686,1)
   for k in range(9):p.l([(21*cos(k),21*sin(k)),((42+k*9)*cos(k),(42+k*9)*sin(k))],gold,6)
 elif i==18:
  a=backdrop(0,u,near=3.29);D(a,t,265,897,572,'smug','selfie')
 elif i==19:
  a=backdrop(0,u,near=1.94,blur=2.7);D(a,t,259,1126,773,'smile','');finder(a)
 elif i==20:a=reveal(0,'visit',u,-5)
 elif i==21:
  a=memory('visit').crop((271,173,697,930)).resize((720,1280));a=a.resize(a.size,box=(40*e,40*e,720-40*e,1280-102*e))
 elif i==22:
  a=backdrop(0,u,near=2.11,camx=1.65-3.1*e);D(a,t,368,1086,792,'panic','fear',1 if u<.38 else -1)
 elif i==23:a=scene(0,(.5-u,1.43,4),(0,1.4,0),838)
 elif i==24:
  a=darken(backdrop(6,e,camx=-.35,near=4.3,blur=2))
  p=Pen(a,0,0,1)
  for r in range(10):
   x=r*85;y=978-47*r;p.poly([(x,y),(x+85,y),(x+85,1300),(x,1300)],'#603742',3);p.l([(x,y),(x+82,y)],'#d5915b',8)
  x=-25+733*u;D(a,t,x,973-47*int(max(0,x)/85),426,'panic','camera',1,1)
 elif i==25:
  a=darken(backdrop(7,u,near=.78,target=1.42,blur=1));p=Pen(a,360,576,1)
  for X in [-121,121]:p.poly([(X-86,-78),(X+86,-78),(X+86,78),(X-86,78)],'#5a555f',6)
  p.l([(-227+159*e,0),(27+159*e,0)],ink,56);p.l([(-227+159*e,0),(27+159*e,0)],'#e2bf81',40)
 elif i==26:
  a=darken(backdrop(7,u,near=3.37,target=1.08));x=53+307*e;chair(a,x,793,1.43);D(a,t,x+193,827,433,'panic','point',-1,1-e)
 elif i==27:
  a=darken(backdrop(6,u,near=1.9,blur=4));timepiece(a,360,555,212,pi+u*.26);text(a,360,258,'00 : '+str(30-int(v)),53,'#ff9979',5)
 elif i==28:
  a=darken(backdrop(6,e,near=2.72));D(a,t,233,1018,698,'panic','selfie')
 elif i==29:a=reveal(6,'clear',u,4)
 elif i==30:
  a=darken(backdrop(6,u,near=2.65));D(a,t,365,1074,755,'smile' if u<.5 else 'surprise','camera')
 elif i in [31,32,33]:
  a=darken(scene(6 if i==31 else 7,(.42-.4*e,1.14 if i==31 else .23,3.06-1.3*e if i==31 else .25),(0,1.54 if i==31 else .20,-1.9),866))
  if i==32:
   glow=Image.new('RGB',a.size,'#f8e9bc');a=Image.blend(a,glow,.67*max(0,1-v*4))
  if i==33:
   f=ease((u-.12)*1.45);X,Y,k=world(7).project((0,.04,-1.8));b=printout('under',345,0).resize((int(222+150*f),max(1,int(155*f))));paste(a,b,X,Y+b.height*.48)
 elif i==34:a=reveal(6,'under',u,-5)
 elif i==35:
  a=memory('under').crop((173,424,565,1121)).resize((720,1280));a=a.resize(a.size,box=(44*e,70*e,720-44*e,1280-86*e))
 elif i==36:
  a=darken(backdrop(6,e,near=2.34,blur=2));D(a,t,355,1085,776,'panic','camera')
 elif i==37:
  a=darken(backdrop(6,u,near=2.26,blur=6));carton(a,329,555,5.93+.47*e,False)
 elif i==38:
  a=backdrop(4,e,near=3.12);person(a,4,t,2,mood='smug',action='chin');table(a,809);carton(a,216,705,1.93);carton(a,488,705,1.93)
 else:
  a=darken(backdrop(7,u,near=1.34,blur=3));visitor(a,361,1034,2.07+.52*e,t,True)
  p=Pen(a,0,0,1)
  for x in [-1,1]:
   w=176-59*e;left=0 if x<0 else 720-w;p.poly([(left,0),(left+w,0),(left+w,1280),(left,1280)],'#301e2a',4)
   for j in range(5):p.l([(left+14+j*19,0),(left+14+j*19,1280)],'#492b35',3)
 a=ImageChops.multiply(a,shade());a=ImageEnhance.Color(a).enhance(1.11)
 for time in [1.43,5.83,16.94,18.23,25.09,28.34,39.95,54.2,55.45]:
  if 0<=t-time<.119:a=Image.blend(a,Image.new('RGB',a.size,'#fff5de'),.83*(1-(t-time)/.12))
 if t>55.58:return Image.new('RGB',a.size,'#080608')
 t=real
 for st,en,txt in reversed(groups):
  if t>=st-.035:
   if t<en+.165:text(a,360,896,txt,49,'white',6)
   break
 return a
if __name__=='__main__':
 sheet=Image.new('RGB',(8*168,((len(cuts)+6)//8)*299))
 for n,(s,e) in enumerate(zip(cuts,cuts[1:])):sheet.paste(frame(clock(s+.62*(e-s))).resize((168,299)),(n%8*168,n//8*299))
 sheet.save('output/Storyboard.jpg',quality=93)
