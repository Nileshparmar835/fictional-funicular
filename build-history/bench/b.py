import asyncio,sys,time,subprocess,http.server,threading,functools,os
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.getcwd())
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.getcwd()))
threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        for args in [['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist'],['--use-gl=egl','--ignore-gpu-blocklist']]:
            try:
                b=await p.chromium.launch(args=args);pg=await b.new_page(viewport={'width':720,'height':1280})
                pg.on('console',lambda m:print(m.text[:200]))
                await pg.goto(f'http://127.0.0.1:{srv.server_port}/b.html');await pg.wait_for_function('window.ready',timeout=30000)
                print(args,await pg.evaluate('info'))
                for i in range(4):
                    t=time.time();r=await pg.evaluate(f'go({i*.2})');print(r,time.time()-t)
                await b.close()
            except Exception as e:print(args,'ERR',str(e)[:300])
asyncio.run(main())
