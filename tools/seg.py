import numpy as np, subprocess, wave, tempfile, os
def load(path):
    with tempfile.TemporaryDirectory() as td:
        w=os.path.join(td,'x.wav'); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',path,'-ac','1','-ar','44100',w],check=True)
        with wave.open(w) as f: return np.frombuffer(f.readframes(f.getnframes()),'<i2').astype(float)/32768
def events(x,sr=44100,thr_rel=0.2,gap=0.15,maxlen=0.6,pre=0.008,minpk=0.05):
    win=int(0.005*sr); e=np.sqrt(np.convolve(x**2,np.ones(win)/win,'same'))
    thr=thr_rel*np.percentile(e,99.8); on=e>thr
    idx=np.where(on)[0]; ev=[]
    if not len(idx): return ev
    s=idx[0]; last=idx[0]
    for i in idx[1:]:
        if i-last>gap*sr: ev.append((s,last)); s=i
        last=i
    ev.append((s,last)); out=[]
    for s,l in ev:
        a=max(0,s-int(pre*sr)); b=min(len(x),min(l+int(0.05*sr),s+int(maxlen*sr)))
        seg=x[a:b]; pk=np.abs(seg).max()
        if pk>=minpk: out.append((a/sr,b/sr,pk))
    return out
if __name__=='__main__':
    import sys,glob
    for f in sorted(glob.glob('/mnt/user-data/uploads/*.wav')):
        x=load(f); ev=events(x)
        print(os.path.basename(f)[:60],'dur=%.1f'%(len(x)/44100),'n=%d'%len(ev),[('%.2f'%a,'%.2f'%(b-a),'%.2f'%p) for a,b,p in ev[:14]])
