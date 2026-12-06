"""Original synthesized score and effects for The Elevator That Skipped Tomorrow. Seeded and repeatable."""
import numpy as np,subprocess,math,os
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d,maximum_filter1d
from scipy.signal import butter,sosfilt,fftconvolve
from timing import clock,plan
S,y=wavfile.read('output/narration.wav');y=y.astype(float)/32768;N=len(y);T=N/S
rng=np.random.default_rng(1207);m=np.zeros(N);fx=np.zeros(N)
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
# A: curious pizzicato mystery, 0 to the first licence
beat=.5;chords=[[57,60,64],[57,60,65],[55,59,62],[56,59,64]]
t=.72;i=0
while t<23.4:
    c=chords[(i//4)%4]
    if i%4==0:pad(t,2.05,[c[0]-12,c[1],c[2]],.011);bass(t,c[0]-24,.11)
    if i%2==0:bass(t+.25,c[0]-12,.045,.1)
    pluck(t,c[[0,2,1,2][i%4]]+12,.055);pluck(t+.375,c[[1,1,2,0][i%4]]+12,.026,.1)
    if i%4 in (1,3):hat(t,.014)
    t+=beat;i+=1
# B: the skipping spree, bouncy and bright
t=23.55;i=0;maj=[[60,64,67],[65,69,72],[62,65,69],[55,59,62]]
while t<33.7:
    c=maj[(i//4)%4];kick(t,.13);hat(t+.22,.028);bass(t,c[0]-24,.1);bass(t+.22,c[0]-12,.05,.09)
    if i%2:clapx(t,.055)
    pluck(t,c[i%3]+12,.06);pluck(t+.147,c[(i+1)%3]+12,.035,.1);pluck(t+.293,c[(i+2)%3]+12,.04,.1)
    t+=.44;i+=1
# C: night at the porter's desk
for k,(t,ch) in enumerate([(33.9,[45,57,60,64]),(36.0,[44,56,59,63]),(38.0,[43,55,58,62])]):pad(t,1.95 if k<2 else 1.72,ch,.017);box(t+.35,ch[3]+12,.03);box(t+1.05,ch[2]+12,.022)
# the clue from 39.8 to 42.6 has no music
# D: the run to the lift
t=42.62;i=0
while t<45.45:
    kick(t,.17 if i%2==0 else .1);bass(t,33 if i%4<2 else 34,.1,.1);hat(t+.11,.025);pluck(t+.11,69+(i%3),.03,.07);t+=.222;i+=1
pad(45.55,2.45,[33,45,52,53],.019)
# E: what the lift was really doing
t=48.1;i=0;seq=[57,60,64,65,57,60,65,68]
while t<55.4:
    r=(t-48.1)/7.3;pluck(t,seq[i%8]+(12 if t>52.5 else 0),.033+.035*r,.1)
    if i%4==0:pad(t,1.15,[33+(i//4)%3,45,52],.012+.012*r);kick(t,.08+.12*r)
    t+=.275 if t<52.5 else .21;i+=1
# F: hollow music box behind the glass
for k,n in enumerate([76,72,69,68,69,64]):box(56.55+k*.43,n+.12*(k%2),.05,.55)
pad(56.5,2.7,[45,52,57],.012)
# G: everything is lovely
for k,n in enumerate([72,76,79,84,81,79,83]):box(59.2+k*.31,n,.045,.4)
pad(59.2,1.5,[48,55,64],.014);pad(60.75,1.6,[47,54,63],.016);box(61.4,75,.05,.8);box(61.62,69.5,.045,.9)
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
for t in (0.02,0.3,0.53):tick(t,.11)
doors(.22,.9);ding(.74,86,.14)
for t in (1.62,1.9,2.18,2.44):step(t)
click(2.86,.2);tone(fx,2.88,.3,hz(81),.05,.1)
tone(fx,3.0,1.1,hz(63),.018,.6,.2,PAD,vib=2.5)
rumble(3.28,1.55,.08);whoosh(4.08,.5,.1);tone(fx,4.2,.7,hz(46),.07,.3,.05,PAD)
ding(4.86,91,.17);doors(4.86,.36,.09);whoosh(4.84,.3,.08)
for t in (5.68,5.86):tone(fx,t,.13,168,.12,.2,.005,((1,1),(2,.6),(3,.35)))
whoosh(7.14,.24,.07);doors(7.2,.34,.06);noise(fx,7.5,.8,3000,8000,.012,shape='swell')
tone(fx,7.95,.75,230,.07,1,.04,((1,1),(2,.5),(3,.28)),sweep=-95,vib=5)
for t in (8.62,8.86,9.08,9.3):step(t,.07)
ding(9.4,79,.035);sparkle(10.75,.028,10,79)
tone(fx,12.05,.28,420,.075,.2,.005,sweep=900)
for t in (12.8,13.0,13.22,13.43,13.6):tone(fx,t,.13,310+rng.uniform(-60,150),.055,.03,.003,sweep=1500)
noise(fx,13.9,1.9,2600,9000,.017,.1,1.4)
for t in (13.95,14.12,14.4,14.43,14.9,15.2):tick(t,.05)
thud(15.45,.05);tone(fx,15.9,.16,hz(52),.07,.06)
whoosh(16.38,.22,.1);noise(fx,16.68,.7,1700,5200,.05,shape='swell');tick(17.34,.1)
for k in range(12):tick(17.66+k*.155,.03+.003*k)
click(19.62,.2);tone(fx,19.66,.35,hz(81),.045,.12);doors(19.97,.56,.1);ding(20.05,86,.1)
rumble(20.58,.86,.09);whoosh(20.65,.72,.16,300,4800);tone(fx,20.9,.4,392,.045,.5,.02,((1,1),(2,.6),(3,.4)))
ding(21.42,91,.14);noise(fx,21.46,.3,500,3500,.07,shape='swell');thud(21.82,.09)
sparkle(22.7,.05,14,84);noise(fx,22.7,.32,500,6000,.1,.002,.07)
for k in range(9):click(23.55+k*.2,.14);tone(fx,23.56+k*.2,.17,hz(72+k*2),.04,.05)
whoosh(25.28,.22,.12)
tone(fx,25.5,.8,2150,.022,3,.05,((1,1),(1.5,.5),(2.02,.3)),sweep=260,vib=9);noise(fx,25.5,.8,4200,9000,.016,shape='swell')
whoosh(26.3,.2,.12);noise(fx,26.4,.26,600,3800,.07,shape='swell');doors(26.66,.68,.08)
whoosh(27.25,.2,.1)
for t in (27.34,27.67,28.0,28.3,28.42,28.53,28.65,28.76,28.88,29.0,29.11,29.23,29.34):click(t,.09);noise(fx,t+.02,.1,300,1400,.025,.002,.03)
for k in range(9):noise(fx,28.42+k*.115,.08,900,3600,.045,.001,.02)
sparkle(29.5,.036,16,76)
for k,t in enumerate((30.62,30.82,31.02,31.24,31.45)):ding(t,84+k*2,.055)
sparkle(32.1,.02,8,72)
doors(33.9,.45,.06)
for t in (34.15,34.45,34.76,35.04):step(t,.06)
noise(fx,35.38,.78,250,1600,.055,shape='swell');thud(36.14,.1)
noise(fx,36.55,.4,800,4200,.05,shape='swell')
for k in range(5):noise(fx,36.98+k*.27,.2,2200,6800,.04,shape='swell')
thud(38.45,.045)
noise(fx,39.9,2.6,80,300,.016,shape='swell')
for t in (40.2,40.95,41.7):thud(t,.075);thud(t+.17,.045)
noise(fx,41.22,.3,1600,6000,.07,shape='swell');noise(fx,41.5,.28,1600,6000,.07,shape='swell');boom(41.8,.16)
for k in range(8):step(42.66+k*.2,.1+.004*k)
whoosh(42.62,.5,.1);doors(44.0,.34,.08);boom(44.38,.1)
tone(fx,45.55,1.45,hz(75),.017,2,.6,((1,1),(1.007,1)),sweep=34);tone(fx,46.82,1.0,hz(40),.1,.5,.02,((1,1),(1.41,.6),(2.1,.3)))
noise(fx,47.4,.42,1800,7500,.075,shape='swell')
boom(48.06,.25);rumble(48.1,4.2,.05);whoosh(49.2,.5,.09);whoosh(50.4,.5,.09);whoosh(51.35,.95,.14,200,2600)
for k in range(12):tone(fx,52.75+k*.09,.7,hz(88+[0,6,3,9][k%4]),.024,.18,.01,((1,1),(2.76,.3)),vib=1.5)
whoosh(53.0,.9,.1,900,7000)
for k in range(7):click(54.29+k*.145,.2);tone(fx,54.3+k*.145,.2,hz(64+[0,2,3,5,7,8,11][k]),.07,.07,.002,PLUCK)
# a breath of silence, then the swap
whoosh(55.72,.34,.16,500,7000);boom(56.04,.37);sparkle(56.07,.04,10,90)
for t in (56.78,57.11,57.44,57.77,58.2,58.59,58.98):thud(t,.17);tone(fx,t,.5,hz(93),.018,.12,.002,BELL)
for t in (58.35,58.62,58.9):step(t,.06)
ding(59.2,88,.1);whoosh(59.16,.3,.09);sparkle(59.45,.017,8,86)
tone(fx,61.05,.65,hz(39),.085,.45,.12,((1,1),(1.42,.55)))
for k in range(4):thud(61.62+k*.14,.075)
doors(62.14,.74,.14);boom(62.87,.3);ding(62.93,74,.09);tick(63.0,.12)
# room tone, small lift-lobby reverb, ducking
room=sosfilt(butter(2,[60,420],btype='bandpass',fs=S,output='sos'),rng.normal(size=N))*.006;fx+=room
ir=rng.normal(size=int(.55*S))*np.exp(-np.arange(int(.55*S))/S/.13);ir/=np.sqrt((ir**2).sum())
m=m+.23*fftconvolve(m,ir)[:N];fx=fx+.17*fftconvolve(fx,ir)[:N]
voice=uniform_filter1d(maximum_filter1d(np.abs(y),size=4200),size=3600)
m*=1-.56*np.clip(voice*8,0,1);fx*=1-.28*np.clip(voice*8,0,1)
a,b=int(clock(39.82)*S),int(clock(42.58)*S);gate=np.ones(N);gate[a:b]=0;gate=uniform_filter1d(gate,int(.09*S));m*=gate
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
