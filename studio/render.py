"""Local renderer (studio): serves the film folder to headless Chromium (software WebGL) and records stage/ frame by frame."""
import asyncio,base64,io,json,math,os,sys,threading,functools,subprocess as sp,zipfile,time,argparse
import http.server
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.async_api import async_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(self,*a):pass
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=os.getcwd()))
    threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
async def page(p,port,errors):
    b=await p.chromium.launch(args=['--use-gl=egl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':720,'height':1280})
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    await pg.goto(f'http://127.0.0.1:{port}/stage/index.html')
    try:await pg.wait_for_function('window.ready',timeout=90000)
    except Exception:
        print('\n'.join(errors));raise
    return b,pg
async def grab(pg,t,q=.95):return base64.b64decode(await pg.evaluate('([t,q])=>window.shoot(t,q)',[t,q]))
def clockfn():
    d=json.load(open('output/stage.json'));import numpy as np
    return lambda t:float(np.interp(t,d['anchors'],d['live']))
def label(im,s,xy,size=15,fill='white'):
    # mixed scripts: draw each run (Devanagari / other) with a font that has its glyphs
    import re
    x,y=xy
    for run in re.findall(r'[\u0900-\u097f\u200c\u200d]+(?:[ ]+[\u0900-\u097f\u200c\u200d]+)*|[^\u0900-\u097f]+',s):
        hi=any('\u0900'<=c<='\u097f' for c in run)
        f=ImageFont.truetype('stage/fonts/NotoSansDevanagari-ExtraBold.ttf' if hi else 'assets/OpenSans-ExtraBold.ttf',size)
        ImageDraw.Draw(im).text((x,y),run,font=f,fill=fill); x+=f.getlength(run)
async def main(a):
    D=json.load(open('output/stage.json'));T=D['live'][-1];cuts=D['cuts'];names=[x['name'] for x in D['shots']];port=serve();errors=[];clock=lambda t:t
    async with async_playwright() as p:
        b,pg=await page(p,port,errors)
        if a.cast:
            Path('output/Cast.jpg').write_bytes(base64.b64decode(await pg.evaluate('window.castSheet()')))
        if a.storyboard:
            n=len(cuts)-1;cols=8;W,H=180,320;cap=44
            sheet=Image.new('RGB',(cols*W,((n+cols-1)//cols)*(H+cap)+70),'#14121f')
            label(sheet,D['title'].upper()+'   •   numbered storyboard',(14,22),24)
            Path('output/board').mkdir(exist_ok=True)
            for i in range(n):
                s=clock(cuts[i]+(cuts[i+1]-cuts[i])*(.62))
                jpg=await grab(pg,s);Path(f'output/board/{i+1:02d}.jpg').write_bytes(jpg)
                x,y=(i%cols)*W,70+(i//cols)*(H+cap)
                sheet.paste(Image.open(io.BytesIO(jpg)).resize((W-4,H-4),Image.LANCZOS),(x+2,y+2))
                label(sheet,f'{i+1:02d}  {clock(cuts[i]):05.2f}s',(x+6,y+H+2),14,'#ffd53e');label(sheet,names[i][:24],(x+6,y+H+21),13)
                if i%10==0:print('board',i,flush=True)
            sheet.save('output/Storyboard.jpg',quality=92)
        if a.times:
            ims=[Image.open(io.BytesIO(await grab(pg,float(t)))) for t in a.times.split(',')]
            cols=min(6,len(ims));w,h=360,640
            s=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*h))
            for i,im in enumerate(ims):s.paste(im.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
            s.save(a.out,quality=92)
        if a.shots:
            nums=[int(x) for x in a.shots.split(',')];s=Image.new('RGB',(1440,len(nums)*640))
            for r,k in enumerate(nums):
                for j,u in enumerate([.02,.35,.68,.98]):
                    im=Image.open(io.BytesIO(await grab(pg,clock(cuts[k-1]+(cuts[k]-cuts[k-1])*u))));s.paste(im.resize((360,640),Image.LANCZOS),(j*360,r*640))
                label(s,f'shot {k:02d}',(8,r*640+6),22,'#ffd53e')
            s.save(a.out,quality=92)
        if a.full:
            n=math.ceil(T*30);d=Path('output/frames');d.mkdir(exist_ok=True)
            todo=[i for i in range(a.start,n) if not (d/f'{i:05d}.jpg').exists()];t0=time.time()
            for c,i in enumerate(todo):
                if time.time()-t0>a.budget:break
                jpg=await grab(pg,i/30,.96);tmp=d/f'{i:05d}.tmp';tmp.write_bytes(jpg);tmp.rename(d/f'{i:05d}.jpg')
                if c%150==0:print(i,n,f'{(time.time()-t0)/max(1,c):.2f}s/frame',flush=True)
            left=n-len(list(d.glob('*.jpg')));print('remaining',left)
        await b.close()
    if errors:print('PAGE MESSAGES:\n'+'\n'.join(sorted(set(errors))[:20]))
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    for f in ['cast','storyboard','full']:ap.add_argument('--'+f,action='store_true')
    ap.add_argument('--times');ap.add_argument('--shots');ap.add_argument('--out',default='output/probe.jpg')
    ap.add_argument('--start',type=int,default=0);ap.add_argument('--budget',type=float,default=1e9)
    asyncio.run(main(ap.parse_args()))
