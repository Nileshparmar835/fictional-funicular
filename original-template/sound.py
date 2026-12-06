import numpy as np,json,subprocess
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d,maximum_filter1d
from scipy.signal import butter,sosfilt
S,y=wavfile.read('output/narration.wav');y=y.astype(float)/32768;T=len(y)/S
rng=np.random.default_rng(71);m=np.zeros_like(y);fx=m.copy()
def sound(bus,t,d,hz,amp,decay=4,sweep=0,noise=0,attack=.008):
 i=round(t*S);buf=bus[i:i+int(S*d)];u=np.arange(len(buf))/S
 f=np.pi*2*(hz*u+.5*sweep*u*u);env=np.minimum(1,u/attack)*np.exp(-decay*u/d)*np.minimum(1,(d-u)*70)
 buf+=env*amp*(np.sin(f)+.22*np.sin(2*f)+.13*np.sin(3.006*f)+noise*rng.normal(size=len(u)))
def hiss(t,d,a,lo=700,hi=3200):
 b=fx[round(t*S):round((t+d)*S)];u=np.arange(len(b))/S;b+=a*np.sin(np.pi*u/d)**2*sosfilt(butter(2,[lo,hi],fs=S,btype='bandpass',output='sos'),rng.normal(size=len(u)))
def hz(n):return 440*2**((n-69)/12)
from timing import clock
for j,t in enumerate(np.arange(0,clock(52.72),.25)):
 if clock(15.38)<t<clock(17.3) or clock(42.5)<t<clock(45.93):continue
 dark=t>=clock(28.34)
 c=([[38,45,53,64],[34,41,50,57],[31,43,50,58],[33,40,49,58]] if dark else [[50,57,65,76],[46,53,62,69],[43,50,58,65],[45,52,61,69]])[(j//8)%4]
 if j%8==0:
  for n in c[:3]:sound(m,t,2.23,hz(n),.026,1.9,-.35,.005,.22)
 if j%8 in ([0,5] if dark else [0,2,3,5,6]):sound(m,t,.73,hz(c[[2,1,3,2,1,1,2,3][j%8]]+ (0 if dark else 12)),.034,5)
 if j%4==0:sound(m,t,.43,84,.058,5,-92)
for t in map(clock,[1.43,5.83,18.23,28.34,39.95,43.97,55.45]):
 for dt in [0,.085]:sound(fx,t+dt,.091,375,.102,6,-1860,.79,.002)
 hiss(t+.12,.27,.055);sound(fx,t+.14,.28,712,.018,2,-442)
for t in map(clock,[16.94,25.09]):
 hiss(t,.42,.195,210,4500);sound(fx,t,.58,113,.17,5,-128,.22)
 for j in range(8):sound(fx,t+rng.uniform(0,.21),.32,rng.uniform(870,3560),.032,5)
for t in map(clock,[23.5,24,24.5,33,33.26,33.52,33.8,34.55,34.66,36.95,37.45,37.95]):sound(fx,t,.12,192,.08,4,-680,.45)
for t in map(clock,[5.99,19.45,28.51,35.7,40.1,45.28,46.77]):hiss(t,.47,.094,300,2510)
for t in map(clock,[0,29.65,43.99,48.69,54.2]):sound(fx,t,1.22,89,.133,3,-38,.022)
env=uniform_filter1d(maximum_filter1d(abs(y),size=5000),size=3500)
m*=1-.55*np.clip(env*9,0,1)
for a,n in [(m,'score'),(fx,'effects'),(np.tanh(y*2+m+fx),'premix')]:wavfile.write('output/'+n+'.wav',S,(np.clip(a,-1,1)*32767).astype('<i2'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','output/premix.wav','-af','loudnorm=I=-13:TP=-2:LRA=5','-ar','48000','output/mix.wav'],check=True)
