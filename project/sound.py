"""Original synthesized score and effects for The Number Above My Brother. Seeded and repeatable."""
import numpy as np,subprocess,math,os
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d,maximum_filter1d
from scipy.signal import butter,sosfilt,fftconvolve
from timing import clock,plan
S,y=wavfile.read('output/narration.wav');y=y.astype(float)/32768;N=len(y);T=N/S
rng=np.random.default_rng(406);m=np.zeros(N);fx=np.zeros(N)
def put(bus,t,sig):
    i=int(round(clock(t)*S));n=min(len(sig),N-i)
    if n>0 and i>=0:bus[i:i+n]+=sig[:n]
def env(n,a,d):
    u=np.arange(n)/S;return np.minimum(1,u/a)*np.exp(-u/d)*np.minimum(1,(n/S-u)*60)
def tone(bus,t,dur,f,amp,d=.3,a=.004,partials=((1,1),),sweep=0,vib=0):
    n=int(dur*S);u=np.arange(n)/S;ph=2*np.pi*(f*u+.5*sweep*u*u)+(vib*np.sin(2*np.pi*5.4*u) if vib else 0)
    x=sum(w*np.sin(k*ph) for k,w in partials);put(bus,t,amp*env(n,a,d)*x)
def noise(bus,t,dur,lo,hi,amp,a=.005,d=1.,shape=None):
    n=int(dur*S);x=sosfilt(butter(2,[lo,min(hi,S*.48)],btype='bandpass',fs=S,output='sos'),rng.normal(size=n))
    e=np.sin(np.pi*np.arange(n)/n)**2 if shape=='swell' else env(n,a,d);put(bus,t,amp*e*x)
def hz(n):return 440*2**((n-69)/12)
PLUCK=((1,1),(2,.42),(3,.18),(4.02,.08));BELL=((1,1),(2.76,.45),(5.4,.2),(8.9,.08));PAD=((1,1),(2,.22),(3,.09))
def pluck(t,n,a=.07,d=.16):tone(m,t,.7,hz(n),a,d,.004,PLUCK)
def box(t,n,a=.05,d=.45):tone(m,t,1.3,hz(n),a,d,.002,BELL)
def pad(t,dur,notes,a=.02):
    for n in notes:
        for det in (-.07,.07):tone(m,t,dur,hz(n+det),a,dur*1.3,.22,PAD)
def bass(t,n,a=.12,d=.18):tone(m,t,.5,hz(n),a,d,.006,((1,1),(2,.25)))
def kick(t,a=.2):tone(m,t,.22,105,a,.07,.002,sweep=-260)
def hat(t,a=.025):noise(m,t,.06,5200,10500,a,.001,.016)
def clapx(t,a=.07):
    for k in (0,.011,.023):noise(m,t+k,.09,900,3600,a,.001,.022)
# A: midnight, numbers: low drone and glass pulses
pad(0.0,3.4,[33,45,52],.018);
for k in range(12):box(1.42+k*.16,[69,72,76,81][k%4]+(12 if k>7 else 0),.03,.3)
t=3.5;i=0
while t<8.2:
    pluck(t,[57,64,60,65][i%4]+12,.042,.2)
    if i%4==0:pad(t,1.7,[45,52,57] if i%8==0 else [44,52,56],.012);bass(t,33,.08)
    t+=.4;i+=1
# B: the panic and the childproofing: fast comic pizzicato
t=8.3;i=0;ch=[[57,60,64],[56,59,64],[57,60,65],[55,59,62]]
while t<17.7:
    c=ch[(i//4)%4]
    bass(t,c[0]-24+(7 if i%2 else 0),.1,.1);pluck(t+.14,c[i%3]+12,.055,.09);pluck(t+.14,c[(i+1)%3]+12,.03,.09)
    if i%2:hat(t,.022)
    if i%4==2:clapx(t,.03)
    t+=.29 if t>12.7 else .34;i+=1
# C: suspicion
t=17.85;i=0
while t<25.5:
    pluck(t,[45,52,51,52][i%4]+12,.05,.14)
    if i%4==0:pad(t,2.3,[45,52,59],.011)
    if i%4==3:box(t+.3,76-(i//4),.028,.35)
    t+=.55;i+=1
# D: after midnight, false relief
for k,n in enumerate([72,76,79,84,79,76,81,84]):box(26.65+k*.27,n,.04,.3)
pad(26.6,2.4,[48,55,64],.014)
# E: storm, rising
t=29.15;i=0
while t<35.1:
    r=(t-29.15)/6;bass(t,33 if i%4<2 else 34,.09+.05*r,.14)
    pluck(t+.12,[57,60,63,66][i%4]+(12 if t>32.7 else 0),.03+.025*r,.09)
    if i%6==0:pad(t,1.8,[33,45,51,52],.013+.01*r)
    if t>32.8 and i%2==0:kick(t,.1+.08*r)
    t+=.27;i+=1
# the clue, 35.35 to 39.8, has no music
# F: it was me: warm
for k,(t,c) in enumerate([(39.9,[48,55,64,67]),(40.55,[53,57,60,69])]):pad(t,1.5,c,.02);box(t+.1,c[-1]+12,.04,.6)
# G: running upstairs, then holding breath
t=41.65;i=0
while t<42.8:bass(t,45,.1,.08);pluck(t+.07,69+i%5,.035,.07);kick(t,.1);t+=.15;i+=1
pad(42.9,3.4,[45,52,53],.014)
for k,n in enumerate([76,74,72,71]):box(44.6+k*.42,n,.034,.5)
pad(46.5,1.3,[33,40,46],.022)
for k,(t,n) in enumerate([(47.7,69),(48.2,65),(48.95,64)]):box(t,n,.04,.6)
# H: Tuesday, the memory
for k,(t,c) in enumerate([(49.55,[50,53,57]),(51.0,[49,52,57]),(52.6,[48,52,55])]):pad(t,1.8,c,.019);box(t+.15,c[2]+12,.036,.7);box(t+.75,c[1]+12,.026,.7)
# I: apology
for k,n in enumerate([60,64,67,72,71,67]):pluck(54.5+k*.46,n+12,.036,.45)
pad(54.45,2.9,[48,55,64],.015)
# J: the long think and the game: a single ticking note, then a spark
for k in range(5):pluck(57.45+k*.46,76,.022,.08)
t=60.75;i=0
while t<63.2:pluck(t,[67,71,74,79][i%4],.04,.14);bass(t,43,.06,.1) if i%2==0 else None;t+=.24;i+=1
# K: in the dark
pad(63.35,2.95,[33,45,52,53],.016)
# L: found
for k,(t,c) in enumerate([(66.2,[48,60,64,67]),(67.45,[53,60,65,69]),(68.45,[48,64,67,72]),(69.5,[41,60,65,69])]):
    pad(t,1.35 if k<3 else 1.25,c,.024);bass(t,c[0]-12,.1,.4)
for k,n in enumerate([72,76,79,84,88,84,91]):box(68.5+k*.19,n,.05,.55)
# ---------- effects, authored against the cut
def ding(t,n=88,a=.13):tone(fx,t,1.5,hz(n),a,.42,.002,((1,1),(2.01,.3),(3.9,.12)))
def doors(t,dur=.75,a=.11):
    noise(fx,t,dur,90,520,a*1.5,shape='swell');tone(fx,t,dur,62,a*.45,.8,.08,((1,1),(2,.5),(5,.15)),sweep=18);thud(t+dur-.03,a)
def thud(t,a=.14):tone(fx,t,.32,96,a,.07,.002,((1,1),(2.3,.35)),sweep=-130);noise(fx,t,.07,200,1800,a*.5,.001,.018)
def click(t,a=.16):noise(fx,t,.05,1200,6500,a,.0006,.008);tone(fx,t,.07,1450,a*.4,.012,.001)
def whoosh(t,dur=.34,a=.13,lo=350,hi=3800):noise(fx,t,dur,lo,hi,a,shape='swell')
def step(t,a=.09):tone(fx,t,.12,135,a,.028,.002,sweep=-380);noise(fx,t,.05,900,3200,a*.35,.001,.012)
def tick(t,a=.07):noise(fx,t,.035,2500,7000,a,.0005,.006)
def sparkle(t,a=.04,n=9,base=82):
    for k in range(n):tone(fx,t+k*.055,.5,hz(base+[0,4,7,12,16][k%5]),a,.12,.002,((1,1),(2.7,.25)))
def rumble(t,dur,a=.07):noise(fx,t,dur,35,170,a*2.4,shape='swell');tone(fx,t,dur,54,a*.5,3,.2,((1,1),(3,.2)),sweep=11)
def boom(t,a=.3):tone(fx,t,1.5,58,a,.42,.004,((1,1),(1.52,.4),(2.9,.14)),sweep=-12);noise(fx,t,.5,60,600,a*.5,.002,.11)
def rain(t,dur,a=.03):
    n=int(dur*S);x=sosfilt(butter(2,[900,7800],btype='bandpass',fs=S,output='sos'),rng.normal(size=n));e=np.minimum(1,np.arange(n)/(S*.25))*np.minimum(1,(n-np.arange(n))/(S*.3));put(fx,t,a*x*e)
def chime(t,a=.1,n=57):tone(fx,t,1.6,hz(n),a,.5,.003,((1,1),(2,.5),(2.76,.35),(5.4,.1)))
def beat_(t,a=.13):thud(t,a);thud(t+.19,a*.6)
def tear(t,a=.17):
    for k in range(14):noise(fx,t+k*.017,.05,1500+k*180,7000,a*(1-k/18),.001,.014)
# midnight
for t in (0.05,0.3):tick(t,.1)
chime(0.55,.17,52);chime(1.0,.08,52);boom(0.55,.14)
whoosh(1.28,.3,.1)
for k in range(9):tone(fx,1.43+k*.085,.35,hz(84+[0,4,7,11][k%4]),.045,.09,.002,((1,1),(2.76,.3)))
for k in range(3):ding(2.54+k*.15,86+k*3,.05)
# Pip
for t in (3.6,3.86,4.12):step(t,.06)
ding(5.0,88,.14);boom(5.0,.08)
whoosh(5.55,.2,.07);noise(fx,6.2,.5,2500,6000,.012,shape='swell')
for t in (7.05,7.27):step(t,.06)
ding(7.35,88,.09)
whoosh(8.22,.18,.12)
for k in range(10):tone(fx,8.35+k*.045,.05,980+(k%3)*140,.025,.02,.002)
tone(fx,9.34,.5,hz(54),.08,.2,.01,((1,1),(1.41,.7)));boom(9.34,.1)
for k in range(8):tick(10.2+k*.16,.1)
whoosh(11.4,.28,.12);thud(11.8,.11)
whoosh(12.74,.18,.1);click(13.25,.22);noise(fx,13.27,.28,3000,9000,.07,.001,.07);tone(fx,13.3,.25,520,.04,.1,.002,sweep=-1200)
whoosh(14.26,.18,.09);tone(fx,14.7,.4,1500,.025,.2,.05,sweep=-2400);thud(15.25,.13);click(15.43,.2);ding(15.45,96,.04)
for k in range(8):noise(fx,15.62+k*.13,.14,200,1500,.09,.003,.035);tone(fx,15.62+k*.13,.16,230+k*38,.04,.05,.002,sweep=600)
tone(fx,17.05,.65,196,.06,.8,.03,((1,1),(2,.5),(3,.3)),sweep=-60,vib=5)
tick(18.45,.05);tick(18.57,.05)
whoosh(19.0,.2,.06);tone(fx,20.2,.85,hz(76),.016,1.5,.4,((1,1),(1.006,1)))
for t in (21.2,22.62):noise(fx,t,.12,500,1800,.025,shape='swell')
for k in range(6):tone(fx,23.95+k*.23,.09,700+(k%2)*260,.035,.03,.002)
tone(fx,25.0,.3,900,.05,.15,.01,sweep=-1500)
# midnight again
for t in (25.68,25.93):tick(t,.12)
chime(26.2,.17,52);boom(26.2,.2)
noise(fx,26.65,.5,400,2400,.035,shape='swell')
tone(fx,27.85,1.1,hz(88),.03,.5,.05,((1,1),(2.76,.2)))
# storm
rain(29.14,6.28,.032);boom(29.2,.3);noise(fx,29.2,1.1,50,500,.17,.005,.35)
boom(30.5,.28);noise(fx,30.5,1.2,50,500,.16,.005,.4);whoosh(30.55,.55,.14,500,3000)
ding(31.55,81,.1);boom(31.55,.09)
for k in range(6):click(32.9+k*.19,.17);tone(fx,32.91+k*.19,.3,hz(69+k*2),.045,.1)
for k in range(11):noise(fx,34.2+k*.11,.09,400,2200,.05,.002,.02)
# the clue: heartbeat and six notes only
for t in (35.5,36.3):beat_(t,.12)
for k in range(6):tone(fx,37.2+k*.16,.8,hz(72+[0,2,4,7,9,12][k]),.045,.25,.003,((1,1),(2.76,.3)))
beat_(38.5,.11);whoosh(38.4,.4,.06)
ding(39.98,88,.08);beat_(40.6,.09)
# upstairs
whoosh(41.55,.25,.12)
for k in range(7):step(41.68+k*.14,.12)
beat_(43.9,.1);beat_(44.75,.08)
noise(fx,45.3,1.05,2200,5200,.045,shape='swell')
for k in range(5):noise(fx,45.35+k*.19,.14,1800,5600,.05,shape='swell')
noise(fx,46.4,.45,1600,5200,.09,shape='swell')
boom(46.98,.37);tone(fx,47.0,1.0,hz(38),.09,.45,.01,((1,1),(1.41,.6)))
noise(fx,47.8,.25,500,2500,.05,shape='swell');boom(48.95,.12);whoosh(48.9,.4,.08)
sparkle(49.5,.03,8,76);thud(50.5,.08)
thud(51.2,.24);noise(fx,51.2,.15,900,4200,.12,.001,.04)
for t in (53.15,53.45):tone(fx,t,.22,1250,.014,.07,.002,sweep=-1800)
tear(54.9);whoosh(54.88,.3,.09)
beat_(55.9,.07)
for k in range(5):tick(57.5+k*.45,.09)
click(60.7,.26);ding(60.72,91,.09);sparkle(60.75,.025,6,88)
for k in range(5):tone(fx,61.65+k*.24,.12,520+k*45,.05,.05,.003)
for t in (62.05,62.27,62.5,62.72,62.94):step(t,.07)
doors_t=63.2;noise(fx,doors_t,.3,200,1300,.07,shape='swell');thud(63.4,.2)
for t,a in ((63.75,.1),(64.45,.12),(65.0,.14),(65.45,.16),(65.82,.18)):beat_(t,a)
for t in (65.05,65.4,65.75):step(t,.04+.02*(t-65))
noise(fx,66.2,.6,150,900,.12,shape='swell');click(66.22,.18);sparkle(66.35,.045,12,81);boom(66.28,.16)
tone(fx,68.0,.45,700,.03,.3,.1,sweep=900,vib=11)
ding(68.45,93,.15);boom(68.45,.14);sparkle(68.52,.05,14,84)
# room tone, small room reverb, ducking
room=sosfilt(butter(2,[60,420],btype='bandpass',fs=S,output='sos'),rng.normal(size=N))*.006;fx+=room
ir=rng.normal(size=int(.55*S))*np.exp(-np.arange(int(.55*S))/S/.13);ir/=np.sqrt((ir**2).sum())
m=m+.23*fftconvolve(m,ir)[:N];fx=fx+.17*fftconvolve(fx,ir)[:N]
voice=uniform_filter1d(maximum_filter1d(np.abs(y),size=4200),size=3600)
m*=1-.56*np.clip(voice*8,0,1);fx*=1-.28*np.clip(voice*8,0,1)
a,b=int(clock(35.35)*S),int(clock(39.8)*S);gate=np.ones(N);gate[a:b]=0;gate=uniform_filter1d(gate,int(.09*S));m*=gate
fade=np.minimum(1,(N-np.arange(N))/(S*.08));m*=fade;fx*=fade
v=sosfilt(butter(2,70,btype='highpass',fs=S,output='sos'),y)
mixd=np.tanh(1.25*(v*1.18+m*.95+fx*.9))*.92
for sig,name in [(m,'score'),(fx,'effects'),(mixd,'premix')]:wavfile.write(f'output/{name}.wav',S,(np.clip(sig,-1,1)*32767).astype('<i2'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','output/premix.wav','-af','loudnorm=I=-14:TP=-1.8:LRA=7','-ar','48000','-ac','2','output/mix.tmp.wav'],check=True)
# single pass loudnorm lands low on short pieces: measure it and close the gap under a limiter
probe=subprocess.run(['ffmpeg','-nostats','-i','output/mix.tmp.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
level=float(probe.split('Integrated loudness:')[-1].split('I:')[1].split('LUFS')[0])
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','output/mix.tmp.wav','-af',f'volume={-14.0-level:.2f}dB,alimiter=limit=0.82:level=false','-ar','48000','output/mix.wav'],check=True)
os.remove('output/mix.tmp.wav')
print('peaks',round(np.abs(m).max(),3),round(np.abs(fx).max(),3),round(np.abs(mixd).max(),3),'music rms in clue',round(float(np.sqrt((m[a+int(.15*S):b-int(.15*S)]**2).mean())),5))
