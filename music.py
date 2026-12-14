"""Original 24 bar loop, Rhodes, bass, brush drums & bell melody."""
import numpy as np, scipy.signal as sig, subprocess
r=24000; beat=60/74; N=round(96*beat*r); rng=np.random.default_rng(343)
mix=np.zeros((2,N))
def put(s,x,pan=0):
 i=round(s*r*beat)%N
 a=x[None,:]*np.array([[1-pan],[1+pan]])
 k=min(N-i,len(x));mix[:,i:i+k]+=a[:,:k]
 if k<len(x):mix[:,:len(x)-k]+=a[:,k:]
def key(s,n,d,v,pan=0,mode=0):
 t=np.arange(int(d*r*beat))/r;f=440*2**((n-69)/12);p=2*np.pi*f*t+.08*np.sin(t*21)
 if mode==1:x=np.sin(p)+.24*np.sin(2*p)
 else:x=(np.sin(p+(.64 if mode==2 else .38)*np.exp(-t*6)*np.sin(2*p))+.17*np.sin(2.002*p)+.11*np.sin(3.99*p)*np.exp(-t*5))*(1+.1*np.sin(22*t))
 x*=np.minimum(t*65,1)*np.clip((t[-1]-t)*5,0,1)*np.exp(-t*(1 if mode!=2 else 1.75))*v
 put(s,x,pan)
 if mode!=1:
  for i in range(1,4):put(s+i*.755,x*.25**i,-pan if i%2 else pan)
chords=[(38,[53,57,60,64]),(43,[53,57,59,62]),(36,[52,55,59,62]),(33,[52,55,60,62]),(41,[52,55,57,60]),(40,[50,55,59,62]),(38,[53,57,60,64]),(43,[53,55,60,62])]
mel=[[76,72,69,67],[69,71,67,62],[64,67,74,71],[72,69,67,64],[67,69,72,76],[74,71,67,64],[65,69,72,69],[67,62,64,67]]
for b in range(24):
 start=b*4; root,c=chords[b%8]
 for off,vol in [(0,.103),(2.59,.061)]:
  for j,n in enumerate(c):key(start+off+.021*j,n,3.55 if off==0 else 1.6,vol*rng.uniform(.75,1),(-1)**j*.24)
 key(start,root,2.4,.21,0,1);key(start+2.59,root+(7 if b%3 else 12),1,.14,0,1)
 for j,n in enumerate(mel[b%8]):
  if (b*3+j)%5==0 or (b>15 and j%2==1):continue
  key(start+([.57,1.31,2,3.58] if b<8 else [0,1.56,2.57,3])[j],n,2.7,.074,.17,2)
 if b in [0,1,22,23]:continue
 for o in ([0,1.6,2.75] if b%2 else [0,2.05]):
  t=np.arange(8400)/r;put(start+o,.34*np.sin(2*np.pi*(49*t-1.8*np.exp(-t*38)))*np.exp(-13*t)*np.minimum(300*t,1))
 for o in [1.04,3.04]:
  t=np.arange(7200)/r;put(start+o,(.25*sig.sosfilt(sig.butter(2,[.04,.31],btype='bandpass',output='sos'),rng.normal(size=len(t)))+.09*np.sin(2*np.pi*187*t))*np.exp(-t*20)*np.minimum(400*t,1))
 for o in range(8):
  t=np.arange(2600)/r;put(start+o*.5+.075*(o%2),np.diff(rng.normal(size=len(t)+1))*np.exp(-42*t)*(.016 if o%2 else .009),.21)
mix=sig.sosfilt(sig.butter(2,.48,output='sos'),mix)
mix=np.tanh(mix*1.43)+rng.normal(size=mix.shape)*.0014
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(r),'-ac','2','-i','-','-c:a','libvorbis','-q:a','4','assets/dawn.ogg'],input=mix.T.astype('f').tobytes(),check=True)
