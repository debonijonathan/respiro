import numpy as np, json, sys, math
from PIL import Image
FW,FH=200,360
YMIN,YMAX=-0.1,2.7
PPU=FH/(YMAX-YMIN)
def smin(a,b,k):
    h=np.clip(0.5+0.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def capsule(p,a,b,r0,r1=None):
    if r1 is None:r1=r0
    a=np.array(a,np.float32);b=np.array(b,np.float32);ba=b-a;pa=p-a
    h=np.clip((pa@ba)/(ba@ba),0,1);d=np.linalg.norm(pa-h[:,None]*ba,axis=1)
    return d-(r0+(r1-r0)*h)
def ell(p,c,r):
    c=np.array(c,np.float32);r=np.array(r,np.float32);q=(p-c)/r
    k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm((p-c)/(r*r),axis=1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def rotz(p,c,ang):
    # rotate points by -ang around z through c (to go to local frame)
    ca,sa=math.cos(ang),math.sin(ang);q=p-c
    x=q[:,0]*ca+q[:,1]*sa; y=-q[:,0]*sa+q[:,1]*ca
    return np.stack([x,y,q[:,2]],1)+c
HIP=np.array([0,1.15,0],np.float32)
def sdf(P,yaw,phase,amp,stoop):
    cy,sy=math.cos(yaw),math.sin(yaw)
    p=np.stack([P[:,0]*cy+P[:,2]*sy,P[:,1],-P[:,0]*sy+P[:,2]*cy],1)
    body=np.full(len(p),9.0,np.float32);skin=body.copy()
    # gambe
    for k,side in enumerate([1,-1]):
        ph=phase+k*math.pi;a=amp*0.45*math.sin(ph);bend=amp*0.8*max(0,math.cos(ph))
        hip=HIP+np.array([0,0,0.1*side],np.float32)
        knee=hip+0.56*np.array([math.sin(a),-math.cos(a),0],np.float32);b=a-bend
        ank=knee+0.55*np.array([math.sin(b),-math.cos(b),0],np.float32)
        body=np.minimum(body,capsule(p,hip,knee,0.115,0.08));body=np.minimum(body,capsule(p,knee,ank,0.078,0.056))
        body=np.minimum(body,capsule(p,ank+[-0.03,0.0,0],ank+[0.2,-0.035,0],0.048,0.042))
    th=0.05+stoop*0.55
    u=rotz(p,HIP,th)
    ang=np.arctan2(u[:,2],u[:,0]*1.15)
    q=u.copy();q[:,0]*=1.15
    r0=0.31+0.02*np.sin(11*ang);
    coat=np.minimum(capsule(q,(0,0.5,0),(0,1.2,0),0.31,0.23),capsule(q,(0,1.2,0),(0,1.88,0),0.23,0.2))
    coat=np.maximum(coat,0.52-u[:,1])
    coat+=0.018*np.sin(9*ang+u[:,1]*4)+0.012*np.sin(23*ang-u[:,1]*9)+0.025*np.sin(7*ang)*np.clip((1.1-u[:,1])*2,0,1)
    hump=ell(u,(-0.08,1.86,0),(0.15,0.17,0.2));sh=ell(u,(0,1.9,0),(0.13,0.1,0.31))
    c2=smin(coat,hump,0.1);c2=smin(c2,sh,0.08)
    body=np.minimum(body,c2)
    # braccia
    for k,side in enumerate([1,-1]):
        s=-amp*0.45*math.sin(phase+k*math.pi)*(-1)  # opposto alla gamba dello stesso lato
        s=amp*0.55*math.sin(phase+k*math.pi+math.pi)
        sh0=np.array([0,1.9,0.29*side],np.float32)
        el=sh0+0.52*np.array([math.sin(s),-math.cos(s),0.0],np.float32)+[0,0,0.05*side]
        s2=s*1.3+0.14
        hd=el+0.56*np.array([math.sin(s2),-math.cos(s2),0],np.float32)+[0,0,0.01*side]
        body=np.minimum(body,capsule(u,sh0,el,0.065,0.05));body=np.minimum(body,capsule(u,el,hd,0.05,0.036))
        skin=np.minimum(skin,ell(u,hd+[0,-0.06,0],(0.03,0.08,0.045)))
        for j in range(4):
            zz=(j-1.5)*0.022;fa=s2*0.5+0.04*(j-1.5)
            skin=np.minimum(skin,capsule(u,hd+[0,-0.1,zz],hd+[math.sin(fa)*0.04,-0.32+0.01*(j%2),zz*1.3],0.011,0.008))
    # collo e testa
    skin=np.minimum(skin,capsule(u,(0.02,1.96,0),(0.14,2.22,0),0.056,0.048))
    head=ell(u,(0.18,2.4,0),(0.145,0.25,0.118))
    jaw=ell(u,(0.2,2.2,0),(0.1,0.1,0.074));head=smin(head,jaw,0.06)
    nose=ell(u,(0.32,2.36,0),(0.055,0.075,0.022));head=smin(head,nose,0.03)
    brow=ell(u,(0.27,2.45,0),(0.05,0.028,0.1));head=smin(head,brow,0.03)
    cheek=ell(u,(0.27,2.27,0),(0.04,0.06,0.075));head=np.maximum(head,-cheek*0.0-1)  # noop
    for z in(-0.058,0.058):head=np.maximum(head,-ell(u,(0.26,2.41,z),(0.06,0.055,0.05)))
    head=np.maximum(head,-ell(u,(0.29,2.22,0),(0.03,0.008,0.075)))
    for z in(-0.105,0.105):head=np.maximum(head,-ell(u,(0.23,2.26,z),(0.06,0.07,0.04)))
    for z in(-0.07,0.07):head=np.maximum(head,-ell(u,(0.29,2.29,z),(0.04,0.05,0.03))*0.6+0.0*head) if False else head
    skin=np.minimum(skin,head)
    return body,skin
def render(yaw,phase,amp,stoop,Dz=7.0):
    xs=(np.arange(FW)-FW/2+0.5)/PPU;ys=YMAX-(np.arange(FH)+0.5)/PPU
    X,Y=np.meshgrid(xs,ys);N=FW*FH
    o=np.array([0,0,Dz],np.float32)
    d=np.stack([X.ravel()/Dz,Y.ravel()/Dz,-np.ones(N)],1).astype(np.float32);d/=np.linalg.norm(d,axis=1)[:,None]
    org=np.tile(o,(N,1));# punto di partenza: piano z=2
    t=np.full(N,Dz-1.6,np.float32);hit=np.zeros(N,bool);dmin=np.full(N,9.0,np.float32);act=np.ones(N,bool)
    for it in range(70):
        idx=np.where(act)[0]
        if len(idx)==0:break
        P=org[idx]+d[idx]*t[idx,None]
        b,s=sdf(P,yaw,phase,amp,stoop);dd=np.minimum(b,s)
        dmin[idx]=np.minimum(dmin[idx],dd)
        h=dd<0.002;hit[idx[h]]=True
        t[idx]+=np.maximum(dd,0.004)
        act[idx[h]]=False;act[idx[t[idx]>Dz+1.6]]=False
    px=1.0/PPU
    alpha=np.where(hit,1.0,np.clip(1-dmin/(px*1.2),0,1)).astype(np.float32)
    L=np.zeros(N,np.float32)
    idx=np.where(hit)[0];P=org[idx]+d[idx]*t[idx,None]
    e=0.004
    def f(Q):
        b,s=sdf(Q,yaw,phase,amp,stoop);return np.minimum(b,s)
    nx=f(P+[e,0,0])-f(P-[e,0,0]);ny=f(P+[0,e,0])-f(P-[0,e,0]);nz=f(P+[0,0,e])-f(P-[0,0,e])
    n=np.stack([nx,ny,nz],1);n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-6)
    b,s=sdf(P,yaw,phase,amp,stoop);skinm=s<b+0.003
    Ld=np.array([-0.45,0.65,0.62],np.float32);Ld/=np.linalg.norm(Ld)
    dif=np.clip(n@Ld,0,1)
    ao=np.ones(len(idx),np.float32)
    for k in range(1,5):
        hh=0.05*k;ao-=np.clip(hh-f(P+n*hh),0,1)*(0.5/k)
    ao=np.clip(ao,0.1,1)
    v=-d[idx];rim=np.clip(1-np.einsum('ij,ij->i',n,v),0,1)**3
    alb=np.where(skinm,0.5,0.17)
    sky=np.clip(0.5+0.5*n[:,1],0,1)
    lum=alb*(0.18+0.55*dif+0.25*sky)*ao+rim*np.where(skinm,0.25,0.22)*ao
    L[idx]=np.clip(lum,0,1)
    # occhi (centri nel frame), per le luci rosse
    return L.reshape(FH,FW),alpha.reshape(FH,FW)
def eyepos(yaw,stoop):
    th=0.05+stoop*0.55;res=[]
    for z in(-0.058,0.058):
        x,y=0.26-0,2.41  # modello
        # inverso della rotazione locale: da locale a modello
        c=HIP;qx,qy=x-c[0],y-c[1];ca,sa=math.cos(th),math.sin(th)
        mx=qx*ca-qy*sa+c[0];my=qx*sa+qy*ca+c[1]
        xw=mx*math.cos(yaw)-z*math.sin(yaw);zw=mx*math.sin(yaw)+z*math.cos(yaw)
        sx=FW/2+xw*PPU;sy=(YMAX-my)*PPU;res.append([round(float(sx),1),round(float(sy),1)])
    return res
if __name__=='__main__':
    frames=[]
    for i in range(8):frames.append((0.0,2*math.pi*i/8,1.0,0.0))
    for yaw in(0,22,45,67,90):frames.append((math.radians(yaw),0.0,0.0,0.0))
    frames.append((math.pi/2,0.0,0.0,0.5));frames.append((math.pi/2,0.0,0.0,1.0))
    only=int(sys.argv[1]) if len(sys.argv)>1 else None
    atlas=np.zeros((FH,FW*len(frames),2),np.uint8);eyes=[]
    for k,(yaw,ph,amp,st) in enumerate(frames):
        if only is not None and k!=only:eyes.append(None);continue
        L,A=render(yaw,ph,amp,st);atlas[:,k*FW:(k+1)*FW,0]=(L*255).astype(np.uint8);atlas[:,k*FW:(k+1)*FW,1]=(A*255).astype(np.uint8)
        eyes.append(eyepos(yaw,st));print('frame',k,flush=True)
    Image.fromarray(atlas,'LA').save('/tmp/gen/giant.png',optimize=True)
    json.dump(eyes,open('/tmp/gen/eyes.json','w'))
