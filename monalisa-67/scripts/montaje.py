"""Montaje 1080x1920@30. montaje.py DIR_RENDERS SALIDA.mp4 [t0 t1] [--solo DIR_PNG t,t,...]"""
import sys,os,math,subprocess,glob,re,numpy as np,cv2,random
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from scenes.planos import PLANOS,TOTAL,MF,sm,back,lin
W,H=1080,1920;cv2.setNumThreads(2);F=lambda n,s:ImageFont.truetype(f'{R}/assets/fonts/{n}.ttf',s)
COL=dict(narrador='#ffffff',monalisa='#ffd65a',liso='#ffb347',madre='#e79bff',elefante='#9fd0ff',conejo='#ff9fd0',leonardo='#ff8a70',perro='#ffb06a',giovanni='#8fb4ff',bebe='#8ff0ff',krampus='#c79bff',cr7='#ff6a6a',maduro='#ffa94d',flan='#ffe08a',todos='#7dffb0')
_t={}
def txt(s,size,col='#fff',font='luckiest-guy',st=None,stc='#140a1e',rot=0,sp=6,sombra=True):
    """texto RGBA con borde y sombra (cacheado)"""
    k=(s,size,col,font,st,stc,rot)
    if k in _t:return _t[k]
    f=F(font,size);st=size//9 if st is None else st;d=ImageDraw.Draw(Image.new('L',(4,4)));b=d.multiline_textbbox((0,0),s,font=f,stroke_width=st,align='center',spacing=sp);m=st+14;w,h=int(b[2]-b[0]+2*m),int(b[3]-b[1]+2*m);im=Image.new('RGBA',(w,h));o=(m-b[0],m-b[1])
    if sombra:
        q=Image.new('RGBA',(w,h));ImageDraw.Draw(q).multiline_text((o[0]+3,o[1]+9),s,font=f,fill=(0,0,0,170),stroke_width=st,stroke_fill=(0,0,0,170),align='center',spacing=sp);im=q.filter(ImageFilter.GaussianBlur(5))
    ImageDraw.Draw(im).multiline_text(o,s,font=f,fill=col,stroke_width=st,stroke_fill=stc,align='center',spacing=sp)
    if rot:im=im.rotate(rot,expand=True,resample=Image.BICUBIC)
    _t[k]=np.asarray(im);return _t[k]
def pon(f,a,cx,cy,sc=1,al=1):
    if sc<=.02:return
    if abs(sc-1)>.01:a=cv2.resize(a,(max(2,int(a.shape[1]*sc)),max(2,int(a.shape[0]*sc))),interpolation=cv2.INTER_LINEAR)
    h,w=a.shape[:2];x,y=int(cx-w/2),int(cy-h/2);x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0:return
    q=a[y0-y:y1-y,x0-x:x1-x];k=q[...,3:].astype('float32')/255*al;f[y0:y1,x0:x1]=(f[y0:y1,x0:x1]*(1-k)+q[...,:3]*k).astype('uint8')
def fit(s,size,mx=980,**k):
    while True:
        a=txt(s,size,**k)
        if a.shape[1]<=mx or size<40:return a
        size=int(size*.93)
# ---- subtitulos ----
def grupos(s,mx=17):
    w=s.split();G=[];c=[]
    for x in w:
        if c and (len(' '.join(c+[x]))>mx or c[-1][-1] in '.,?!:…'):G.append(c);c=[]
        c.append(x)
    return G+[c] if c else G
SUBS=[]
for p in PLANOS:
    for l,a in p.T.items():
        m=MF[l];s=m['sub'];wd=s.split();L=np.array([sum(c.isalnum() for c in w)*1.+(1.5 if w[-1] in '.,?!:…' else .4)+(9 if '67' in w else 0) for w in wd]);e=np.concatenate([[0],np.cumsum(L)/L.sum()])*m['dur']+p.t0+a;i=0
        for g in grupos(s):SUBS.append((e[i],e[i+len(g)],g,[(e[i+k],e[i+k+1]) for k in range(len(g))],m['ch'],l));i+=len(g)
for i in range(len(SUBS)-1):
    a=SUBS[i];SUBS[i]=(a[0],min(a[1]+.18,SUBS[i+1][0]),*a[2:])
def srt():
    f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,t*1000%1000);open(R+'/subtitles/monalisa67.srt','w').write('\n'.join(f"{i+1}\n{f(a)} --> {f(b)}\n{' '.join(g)}\n" for i,(a,b,g,*_) in enumerate(SUBS)))
CLAVE=re.compile(r'67|MONA|mona|Liso|murió|perro|embarazada|culazo|conejo|mojos|seda|capitalismo|SIU|ROBARON|MAMAG|balón|dictadura|NONONO|DOCUMENTOS|mueren|nada|divorció|elefante|Fortnite|KRAMPUS',re.I)
def subt(f,T,y=1420):
    for a,b,g,w,ch,l in SUBS:
        if a<=T<b:
            up=ch!='narrador';sz=84 if up else 74;P=[]
            for s,(u,v) in zip(g,w):
                on=u<=T<v;k=CLAVE.search(s);c=('#ffe14a' if not up else '#ffffff') if on else COL[ch];c='#ff4f5e' if k and T>=u else c;P.append((txt(s.upper(),sz,c),on,u))
            tw=sum(x.shape[1]-20 for x,_,_ in P)+20;sc=min(1,960/tw);x=W/2-tw*sc/2;q=.75+.25*back((T-a)/.12)
            for im,on,u in P:
                ww=(im.shape[1]-20)*sc;pop=1+.16*max(0,1-abs(T-u-.06)/.09) if on else 1;pon(f,im,x+ww/2+10*sc,y,sc*q*pop);x+=ww
            return
# ---- lectura 3D + interpolacion ----
DIR=sys.argv[1];_f={};dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
def rd(p,i):
    k=(p.id,i)
    if k not in _f:
        if len(_f)>6:_f.pop(next(iter(_f)))
        q=f'{DIR}/{p.id}_{i:04d}.jpg';a=cv2.imread(q)
        if a is None:
            c=sorted(glob.glob(f'{DIR}/{p.id}_*.jpg'));a=cv2.imread(min(c,key=lambda s:abs(int(s[-8:-4])-i))) if c else np.zeros((1280,720,3),'uint8')
        _f[k]=a
    return _f[k]
def cuadro(p,i):
    if i%p.step==0:return rd(p,i)
    a=rd(p,i-i%p.step)
    if i+1>=p.n:return a
    b=rd(p,i+1);k=('m',p.id,i)
    if k in _f:return _f[k]
    g=[cv2.cvtColor(cv2.resize(x,(270,480),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for x in(a,b)]
    if np.abs(g[0].astype(int)-g[1]).mean()>22:return a
    h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype('float32');r=[]
    for x,(u,v) in((a,(0,1)),(b,(1,0))):fl=cv2.resize(dis.calc(g[u],g[v],None),(w,h))*(w/270);r.append(cv2.remap(x,xx-fl[...,0]*.5,yy-fl[...,1]*.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE))
    d=np.abs(r[0].astype('int16')-r[1]).mean(2);_f[k]=cv2.addWeighted(r[0],.5,r[1],.5,0) if (d>28).mean()<.02 else a;return _f[k]
yy,xx=np.mgrid[0:H,0:W].astype('float32');RAD=np.hypot((xx-W/2)/W,(yy-H*.45)/H);VIN=(1-.42*np.clip(RAD*1.25-.35,0,1)**1.5)[...,None]
def rayos(seed,n=70,col=(255,255,255),r0=.42):
    k=('r',seed,n,col,r0)
    if k in _t:return _t[k]
    r=random.Random(seed);im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
    for i in range(n):
        a=r.uniform(0,6.283);w=r.uniform(.004,.017);q=r.uniform(r0,r0+.2)*1500;p=lambda a,s:(W/2+math.cos(a)*s,H*.44+math.sin(a)*s);d.polygon([p(a,q),p(a-w,2300),p(a+w,2300)],fill=(*col,r.randint(120,225)))
    _t[k]=np.asarray(im);return _t[k]
def hexc(h):return tuple(int(h[i:i+2],16) for i in(1,3,5))
def marco(n,i,T):
    """compone el cuadro global n (RGB)"""
    p=PLANOS[i];t=(n-p.f0)/30;k=min(n-p.f0,p.n-1);a=cuadro(p,k);X={}
    for f in p.fx:X.setdefault(f[0],[]).append(f[1:])
    z=1;ox=oy=rt=0
    for f in X.get('zoom',[]):z*=f[2]+(f[3]-f[2])*(sm(f[0],f[1],t))
    act=[f for f in X.get('punch',[]) if t>=f[0]]
    if act:
        f=act[-1];pv=act[-2][2]*.35 if len(act)>1 else 0
        if len(act)>1 and f[0]-act[-2][0]<.7:pv=act[-2][2]
        z*=1+pv+(f[2]-pv)*back((t-f[0])/.09,1.2)-f[2]*.65*sm(f[0]+f[1],f[0]+f[1]+.6,t)
    for f in X.get('shake',[]):
        if f[0]<=t<f[1]:q=f[2]*(1-.7*(t-f[0])/max(.01,f[1]-f[0]));ox+=q*math.sin(n*2.1)+q*.5*math.sin(n*5.3);oy+=q*math.cos(n*2.7)+q*.5*math.sin(n*4.1);rt+=q*.05*math.sin(n*3.3);z*=1+q*.0022
    if 'seis7' in X and X['seis7'][0][0]<=t<X['seis7'][0][1]:z*=1+.035*abs(math.sin(t*12.566))
    s=W/a.shape[1]*max(1,z);c=(a.shape[1]/2,a.shape[0]*.44);M=cv2.getRotationMatrix2D(c,rt,s);M[0,2]+=W/2-c[0]+ox;M[1,2]+=H*.44-c[1]+oy
    if z<=1.0001 and not(ox or oy):M=np.float32([[W/a.shape[1],0,0],[0,H/a.shape[0],0]])
    g=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)[...,::-1];bl=cv2.GaussianBlur(g,(0,0),1.6);g=cv2.addWeighted(g,1.55,bl,-.55,0);gf=g.astype('float32');lu=gf@np.float32([.3,.59,.11]);gf=lu[...,None]+(gf-lu[...,None])*1.22;f=np.clip(((gf-118)*1.07+122)*VIN,0,255).astype('uint8')
    on=lambda nme:[q for q in X.get(nme,[]) if q[0]<=t<=q[1]]
    for q in on('gray'):y=f.mean(2,keepdims=True);kk=min(1,(t-q[0])/.3);f=np.clip(f*(1-kk)+(y*.82+[6,10,22])*kk,0,255).astype('uint8')
    if on('lines'):pon(f,rayos(n//2%5),W/2,H/2)
    for q in on('anime'):
        u=(t-q[0])/(q[1]-q[0]);C=[(255,95,208),(95,224,255),(255,228,95)][n//3%3];pon(f,rayos(n//2%5+10,90,C,.5-.18*u),W/2,H/2,1,min(1,u*2.5))
        if n//3%2==0 and u>.55:f=cv2.addWeighted(f,1,np.full_like(f,C),.12,0)
    for q in on('novela'):
        m=np.clip((RAD-.32)*2.6,0,1)[...,None]*.55;f=(f*(1-m)+np.array([255,190,215])*m).astype('uint8')
    for q in on('onda'):
        u=1-(t-q[0])/(q[1]-q[0]);f=np.clip(f.astype('int16')+int(200*u),0,255).astype('uint8')
    for q in on('camlenta'):pon(f,txt('CÁMARA LENTA',54,'#ffffff','anton',5),W/2,250,1,.55+.45*(n//12%2))
    for q in on('flashbeat'):
        b=int((t-q[0])*2);C=hexc(['#ff3b9c','#3bd0ff','#ffd23f','#7d5bff'][b%4]);e=max(0,1-((t-q[0])*2%1)*3);f=cv2.addWeighted(f,1,np.full_like(f,C),.28*e,0)
    for q in on('policial'):
        C=(255,20,40) if n//5%2 else (30,70,255);m=np.clip((RAD-.2)*2.2,0,1)[...,None]*.5;f=(f*(1-m)+np.array(C)*m).astype('uint8')
    for q in on('marco'):
        e=max(0,1-t/.25)
        if e>0:f=cv2.addWeighted(f,1,np.full_like(f,255),e*.8,0)
        b=46;f[:b]=f[-b:]=255;f[:,:b]=f[:,-b:]=255;pon(f,txt('...',190,'#ffffff'),W/2,300)
    for q in on('titulo'):
        u=t-q[0];e=back(u/.3,2.2)*(1-sm(q[1]-.2,q[1],t));pon(f,fit('MONALISA',190,1000,col='#ffe14a',rot=4),W/2,235,e);pon(f,txt('67',250,'#ff4f5e',rot=-6),W/2,410,e*(1+.06*math.sin(u*18)))
    for q in on('contador'):
        u=sm(q[0],q[1]-.35,t);v=int(round(67*u));pon(f,txt(str(v),300,'#ffe14a' if v<67 else '#ff4f5e'),W/2,330,1+.14*max(0,1-(67*u%1)*3)*(v<67)+(.25*max(0,1-(t-q[1]+.35)/.2) if v==67 else 0));pon(f,txt('SEGUNDOS PENSANDO',62),W/2,505)
    if X.get('contador') and t>X['contador'][0][1]:pon(f,txt('67',300,'#ff4f5e'),W/2,330);pon(f,txt('SEGUNDOS PENSANDO',62),W/2,505)
    for q in on('sello'):
        u=(t-q[0])/.13;k_=1+1.6*max(0,1-u)**2;pon(f,fit(q[2],170,1000,col='#e01f35',font='anton',st=7,stc='#fff3e6',rot=13),W/2,400,k_,min(1,u+.2))
    for q in on('meme'):
        u=t-q[0];pon(f,fit(q[2],128,1000,col='#ffffff',font='anton',st=14,stc='#000000',sp=14),W/2,330,back(u/.18))
    for q in on('texto'):
        u=t-q[0];big={'67%':300,'F':380,'...':200,'…':200}.get(q[2],170);C='#ffe14a' if q[2] not in('F','67%') else '#7dff9a' if q[2]=='67%' else '#ffffff';pon(f,fit(q[2],big,1000,col=C,rot=0 if len(q[2])<4 else 4*math.sin(u*9)//1),W/2,320,back(u/.16,2.4)*(1-.0*u))
    for q in on('repe'):
        pon(f,txt('REPETICIÓN',78,'#ffffff','anton',6),330,250,1,1 if n//10%2 else .35);f[::6]=(f[::6]*.72).astype('uint8');cv2.circle(f,(95,250),22,(255,40,50),-1)
    for q in on('termo'):
        u=sm(.3,5.2,t);x=955;cv2.rectangle(f,(x-34,420),(x+34,1050),(255,255,255),-1,cv2.LINE_AA);cv2.circle(f,(x,1090),66,(255,255,255),-1,cv2.LINE_AA);cv2.circle(f,(x,1090),50,(230,25,40),-1,cv2.LINE_AA);yt=int(1060-610*u+(6*math.sin(n*1.7) if u>.6 else 0));cv2.rectangle(f,(x-20,max(434,yt)),(x+20,1070),(230,25,40),-1)
        pon(f,txt(f'{int(36+u*631)}°',78,'#ff4f5e'),x-35,360,1+.05*math.sin(n)*(u>.6))
    for q in on('silaba'):
        u=t-q[0];B=[(0,'P-'),(.26,'P-'),(.57,'PU-'),(.85,'PU-')];r=random.Random(4)
        for a0,s in B:
            x,y=r.choice((230,850)),r.randint(330,620)
            if u>=a0:pon(f,txt(s,190,'#ffffff',rot=r.randint(-18,18)),x,y,back((u-a0)/.1,3),max(0,1-(u-a0)/.6))
    for q in on('seis7'):
        b=math.sin((t)*12.566);e=back((t-q[0])/.2);pon(f,txt('6',300,'#ffe14a',rot=8),185,360-70*b,e);pon(f,txt('7',300,'#5fe0ff',rot=-8),895,360+70*b,e)
    for q in on('onoma'):
        u=(t-1.0);j=int(u/.35);v=u-j*.35;s=['¡PIUM!','¡PASTEL!','¡PAF!','¡CONFETI!','¡BOING!'][j%5];x,y=[(330,420),(760,520),(330,620),(700,380),(540,500)][j%5];pon(f,txt(s,150,['#ffe14a','#ff8fd0','#7dff9a','#5fe0ff','#ff8a3b'][j%5],rot=[12,-10,8,-12,5][j%5]),x,y,back(v/.1,3)*min(1,960/txt(s,150).shape[1]+.2),1 if v<.28 else .5)
    for q in on('confeti2d'):
        r=random.Random(9)
        for _ in range(70):x,v,w,h0,C=r.randint(0,W),r.uniform(900,1900),r.randint(12,28),r.uniform(-900,-20),hexc(r.choice(['#ff3b5c','#ffd23f','#3bd16f','#3ba7ff','#b45cff']));y=h0+v*(t-q[0]);a_=math.sin(t*9+x);cv2.rectangle(f,(int(x+30*a_),int(y)),(int(x+30*a_+w*abs(a_)+4),int(y+w)),C,-1)
    for q in on('fin')+on('finroto'):
        f[:]=(14,8,22);br='finroto' in X;gr=max(0,t-1.1) if br else 0;im=txt('FIN',430,'#fff3dc',st=0,sombra=False)
        if not br:pon(f,im,W/2,H*.44,back((t-.1)/.3))
        else:
            h,w=im.shape[:2];l,rr=im.copy(),im.copy();cut=(w//2+22*np.sign(np.sin(np.arange(h)/17))).astype(int)
            for y in range(h):l[y,cut[y]:,3]=0;rr[y,:cut[y],3]=0
            pon(f,l,W/2-260*gr**1.5*3,H*.44+2400*gr**2);pon(f,rr,W/2+260*gr**1.5*3,H*.44+2000*gr**2)
            m=(np.clip(1-np.hypot((xx-W*.5)/360,(yy-H*.45)/300),0,1)*max(0,t-.9)*260)[...,None];f=np.clip(f+m*[1,.92,.7],0,255).astype('uint8')
    for q in X.get('wipe',[]):
        if t<q[1]:u=t/q[1];x=int(W*(1-(1-u)**2));f[:,x:]=(20,10,30)
    for q in on('negro'):f[:]=0
    for q in X.get('flash',[]):
        if q[0]<=t<q[0]+q[1]:f=cv2.addWeighted(f,1,np.full_like(f,255),(1-(t-q[0])/q[1])**1.3*.95,0)
    for q in on('fundido'):f=(f*(1-(t-q[0])/(q[1]-q[0]))).astype('uint8')
    subt(f,T);return f
def localiza(n):
    for i,p in enumerate(PLANOS):
        if n<p.f0+p.n:return i
    return len(PLANOS)-1
if __name__=='__main__':
    srt()
    if '--solo' in sys.argv:
        k=sys.argv.index('--solo');os.makedirs(sys.argv[k+1],exist_ok=True)
        for s in sys.argv[k+2].split(','):
            n=int(float(s)*30);Image.fromarray(marco(n,localiza(n),n/30)).save(f'{sys.argv[k+1]}/t{float(s):07.2f}.jpg',quality=90)
        sys.exit()
    a,b=(float(x) for x in sys.argv[3:5]) if len(sys.argv)>4 else (0,TOTAL);n0,n1=round(a*30),round(b*30)
    c=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-an','-c:v','libx264','-preset','medium','-crf','20','-maxrate','5M','-bufsize','10M','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709',sys.argv[2]],stdin=subprocess.PIPE)
    for n in range(n0,n1):c.stdin.write(marco(n,localiza(n),n/30).tobytes())
    c.stdin.close();sys.exit(c.wait())
