"""Musica y efectos 100% sintetizados + mezcla con ducking. Salida: audio/mezcla.wav"""
import sys,os,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from scenes.planos import PLANOS,TOTAL,MF
SR=48000;rg=np.random.default_rng(67);tt=lambda d:np.arange(int(d*SR))/SR
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def noi(d):return rg.normal(0,1,int(d*SR))
def env(n,a=.005,d=.3):t=np.arange(n)/SR;return np.minimum(t/a,1)*np.exp(-t/d)
def sw(f,ph=0):return np.sin(2*np.pi*np.cumsum(f)/SR+ph)
def nota(m):return 440*2**((m-69)/12)
def rev(x,d=1.2,w=.25):ir=noi(d)*np.exp(-tt(d)*5/d);ir=flt(ir,5000);ir/=np.sqrt((ir**2).sum());y=fftconvolve(x,ir);y[:len(x)]+=0;o=np.zeros(len(y));o[:len(x)]=x;return o*(1-w*.4)+y*w
def pluck(f,d=1.2,b=.5):
    n=int(SR/f);e=flt(rg.uniform(-1,1,n),min(9000,f*14));x=np.zeros(int(d*SR));x[:n]=e;a=np.zeros(n+2);a[0]=1;a[n]=-(1-b)*.996;a[n+1]=-b*.996;return lfilter([1],a,x)*.5
def saw(f,t,h=12):return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,h) if np.mean(f)*k<12000)
def cuerda(f,d,a=.12,v=5.3,br=2600):t=tt(d);p=sum(saw(f*c*(1+.0),t+.0006*np.sin(2*np.pi*v*t+c*9)*min(1,d)) for c in(.997,1,1.004));e=np.minimum(t/a,1)*np.minimum((d-t)/.12,1);return flt(p*e,br)*.13
def piano(f,d=2):t=tt(d);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.2+.9*k))/k**1.3 for k in range(1,9))*np.minimum(t/.003,1)*.4
def campa(f,d=1.5):t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,3),(2.76,.5,5),(5.4,.3,8),(8.9,.12,12)))*.35
def metal(f,d,a=.03):t=tt(d);return flt(saw(f,t+.00018*np.sin(2*np.pi*5.5*t),16)*np.minimum(t/a,1)*np.minimum((d-t)/.05,1),min(4500,f*7))*.3
def bombo(d=.4,f=48):t=tt(d);return np.tanh(2.2*sw(f+150*np.exp(-t*38))*np.exp(-t*8))*.9
def b808(f,d):t=tt(d);return np.tanh(2.6*sw(f*(1+.9*np.exp(-t*30)))*np.exp(-t*1.8)*np.minimum((d-t)/.03,1))*.75
def caja(d=.22):return flt(noi(d),1500,'high')*env(int(d*SR),.001,.05)*.45+np.sin(2*np.pi*190*tt(d))*env(int(d*SR),.001,.05)*.4
def palma():x=sum(np.roll(np.pad(flt(noi(.12),[900,4500],'band')*env(int(.12*SR),.001,.03),(0,2400)),k) for k in(0,500,1000));return x*.5
def hat(d=.05):return flt(noi(d),7500,'high')*env(int(d*SR),.001,d/3)*.28
def cencerro(f=560):t=tt(.25);return flt(np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.48*t)),[450,5200],'band')*env(len(t),.001,.07)*.4
def put(b,x,t,g=1):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    if i<len(b):x=x[:len(b)-i];b[i:i+len(x)]+=x*g
# -------- musica --------
def seq(d,bpm,f):
    b=np.zeros(int(d*SR)+SR);q=60/bpm;n=int(d/q)+1
    for i in range(n):f(b,i,i*q,q)
    return b[:int(d*SR)]
def renac(d):   # danza de laud y flauta en sol mayor, melodia original
    M=[67,71,74,72,71,69,71,67, 69,72,76,74,72,71,69,66];B=[43,50,47,50,45,52,42,50]
    def f(b,i,t,q):
        m=M[i%16];put(b,pluck(nota(m),.9,.4),t,.75);put(b,pluck(nota(m+12),.4,.5),t+q/2,.28) if i%2 else None
        if i%2==0:put(b,pluck(nota(B[i//2%8]),1.4,.6),t,.9);put(b,flt(noi(.08),900)*env(int(.08*SR),.002,.03),t,.35)
        tq=tt(q*.9);put(b,(np.sin(2*np.pi*nota(m+12)*tq+.25*np.sin(2*np.pi*5*tq))+.04*rg.normal(0,1,len(tq)))*np.minimum(tq/.03,1)*np.minimum((q*.9-tq)/.05,1)*.09,t)
    return rev(seq(d,168,f),1.1)[:int(d*SR)]
def tension(d):
    t=tt(d);x=sum(cuerda(nota(m),d,.4)*(.6+.4*np.sign(np.sin(2*np.pi*9*t))) for m in(38,44,50,56))*.55+flt(noi(d),200)*.5*t/d
    for k in np.arange(0,d,.5):put(x,bombo(.5,42),k,.55)
    return x
def tictac(d):
    def f(b,i,t,q):put(b,flt(noi(.03),[1800 if i%2 else 2600,6000],'band')*env(int(.03*SR),.001,.008),t,1.2);put(b,pluck(nota([60,63,67,66][i%4]),.4,.3),t,.5)
    b=np.zeros(int(d*SR));t=0;q=.5;i=0
    while t<d:f(b,i,t,q);q=max(.07,q*.93);t+=q;i+=1
    return b
def triste(d):
    def f(b,i,t,q):
        M=[69,72,71,68,69,64,65,64];put(b,cuerda(nota(M[i%8]),q*1.05,.15),t,1.5)
        if i%2==0:[put(b,piano(nota(m),2.5),t+.02*k,.35) for k,m in enumerate([[45,57,60],[44,56,59],[45,57,60],[41,57,60]][i//2%4])]
    return rev(seq(d,62,f),1.8,.4)[:int(d*SR)]
def circo(d):
    def f(b,i,t,q):
        put(b,metal(nota([36,43][i%2]),q*.7),t,1.1) if 1 else 0;[put(b,metal(nota(m),q*.3),t+q/2,.35) for m in(60,64,67)]
        for k in(0,1):put(b,metal(nota([76,75,76,79,74,73,74,77][(2*i+k)%8]-12),q*.42),t+k*q/2,.5)
    return seq(d,150,f)
def fiesta(d):return brain(d,120,[57,60,64,62,60,57,55,57],0)
def brain(d,bpm=128,M=(64,64,67,64,62,60,59,60),hard=1,sil=0):   # phonk/dembow con cencerro, riff original
    def f(b,i,t,q):
        if t<sil:return
        put(b,bombo(),t,.95);rt=[33,33,36,31][i//4%4]
        if i%2==0:put(b,b808(nota(rt),q*1.7),t,.8)
        for k in(.75,1.5) if i%2==0 else():put(b,caja(),t+k*q,.8)
        if i%2:put(b,palma(),t,.8)
        for k in range(4):put(b,hat(),t+k*q/4,.5+.5*(k==2))
        for k in(0,1):
            if (i*2+k)%8 not in(3,):put(b,cencerro(nota(M[(i*2+k)%8]+12)),t+k*q/2,.55 if hard else .28)
        if not hard:put(b,metal(nota(M[i%8]-12),q*.5),t,.5)
    return np.tanh(seq(d,bpm,f)*1.15)*.85
def silbido(d):
    b=np.zeros(int(d*SR));
    for i in range(int(d/.22)+1):
        m=[79,0,76,79,84,0,83,79,81,0,77,81,79,0,0,0][i%16]
        if m:t=tt(.2);put(b,np.sin(2*np.pi*nota(m)*t+.3*np.sin(2*np.pi*6*t))*np.minimum(t/.02,1)*np.minimum((.2-t)/.03,1)*.3,i*.22)
        if i%2==0:put(b,pluck(nota([48,55,52,55][i//2%4]),.5),i*.22,.7)
    return b
def misterio(d):
    t=tt(d);x=sum(cuerda(nota(m),d,.8,3,1200) for m in(45,48,52,54))*.7
    for i,k in enumerate(np.arange(.1,d,.55)):put(x,pluck(nota([69,72,75,78,75,72][i%6]),.5,.2),k,.45)
    return rev(x,1.5,.3)[:len(t)]
def romance(d,des=0):
    C=[[48,55,64,67],[45,52,60,69],[41,57,60,65],[43,55,62,71]];M=[76,79,77,76,74,72,74,76]
    def f(b,i,t,q):
        c=C[i//4%4];put(b,pluck(nota(c[[0,1,2,3][i%4]]),1.4,.5),t,.8)
        if i%4==0:[put(b,cuerda(nota(m),q*4.1,.4),t,.55) for m in c[1:]]
        if i%2==0:x=cuerda(nota(M[i//2%8]-(1 if des and i%8==6 else 0)),q*2,.15);put(b,x,t,1.3)
    return rev(seq(d,126,f),1.6,.35)[:int(d*SR)]
def arpa(d):
    b=np.zeros(int(d*SR));E=[60,64,67,71,72,76,79,83,84,88,91]
    for i,k in enumerate(np.arange(0,d,.075)):put(b,pluck(nota(E[abs((i%20)-10)]),1,.3),k,.42)
    return rev(b,1.6,.4)[:len(b)]
def magia(d):
    t=tt(d);x=np.zeros(len(t))
    for i,k in enumerate(np.arange(0,min(d,2.3),.06)):put(x,campa(nota(60+i*1.0),.6),k,.3)
    for m in(48,55,60,64):u=np.minimum(t/2.3,1);x+=saw(1,np.cumsum(nota(m)*2**(u*1.0))/SR,8)*.05*(t<2.3)*(.4+u)
    y=brain(max(d-2.3,.05),140);put(x,y,2.3,.8);return x
def telenovela(d):
    b=np.zeros(int(d*SR))
    for i,k in enumerate(np.arange(0,d,1.7)):
        c=[[45,57,60,64],[41,53,57,60],[40,52,56,62]][i%3];[put(b,piano(nota(m),2.4),k+.01*j,.55) for j,m in enumerate(c)];[put(b,cuerda(nota(m+12),1.75,.1),k,.7) for m in c[1:]];put(b,cuerda(nota([76,77,74][i%3]),1.7,.3,6.5),k,1.3)
    return rev(b,1.8,.35)[:len(b)]
def epica(d):
    def f(b,i,t,q):
        put(b,bombo(.6,40),t,.9);put(b,caja(.15),t+q*.5,.25);r=[38,38,34,36][i//4%4]
        for k in range(4):put(b,cuerda(nota(r+12+[0,7,12,7][k]),q*.27,.01,5,1800),t+k*q/4,1.2)
        if i%4==0:
            [put(b,metal(nota(r+m),q*3.8,.08),t,.5) for m in(12,19,24,27)];tv=tt(q*4);[put(b,flt(saw(nota(r+m),tv+.00013*np.sin(2*np.pi*5*tv),10),[500,1400],'band')*np.minimum(tv/.15,1)*np.minimum((q*4-tv)/.2,1),t,.35) for m in(24,31,36,39)]
    return rev(seq(d,112,f),1.8,.35)[:int(d*SR)]
def navidad(d):
    y=brain(d,140,[64,67,69,67,72,71,67,64],0)*.75
    for i,k in enumerate(np.arange(0,d,60/280)):put(y,flt(noi(.09),6000,'high')*env(int(.09*SR),.002,.03),k,.35);i%2==0 and put(y,campa(nota([76,79,81,79,84,83,79,76][i//2%8]),.7),k,.4)
    return y
def himno(d):   # marcha pomposa original
    def f(b,i,t,q):put(b,bombo(.3,55),t,.6);put(b,caja(),t+q*.5,.4);put(b,caja(),t+q*.75,.3);[put(b,metal(nota(m),q*.85),t,.55) for m in([60,64,67],[60,65,69],[59,62,67],[60,64,72])[i//2%4]];put(b,metal(nota([36,31][i%2]),q*.6),t,.9)
    return rev(seq(d,104,f),1.2,.2)[:int(d*SR)]
def brainrot67(d):
    y=brain(d,120,[64,71,67,64,62,69,60,59],1,1.8);b=np.zeros(len(y));h=np.arange(0,1.8,.225)
    for i,k in enumerate(h):put(b,caja(.12),k,.3+.08*i);put(b,metal(nota(52+i*2),.2),k,.6)
    return b+y
def final(d):return np.concatenate([np.zeros(int(.7*SR)),brain(d-.7,140,[64,71,67,76,62,69,60,59])*np.minimum(1,(d-.7-tt(d-.7))/.4)])[:int(d*SR)]
def sirena_m(d):t=tt(d);return saw(1,np.cumsum(750+280*np.sign(np.sin(2*np.pi*1.6*t)))/SR,6)*.06+brain(d,150)*.35
MUS=dict(renac=renac,tension=tension,tictac=tictac,triste=triste,circo=circo,fiesta=fiesta,silbido=silbido,misterio=misterio,romance=romance,romance2=lambda d:romance(d,1),arpa=arpa,magia=magia,telenovela=telenovela,epica=epica,navidad=navidad,himno=himno,brainrot=brain,brainrot67=brainrot67,final=final,sirena=sirena_m)
# -------- efectos --------
def fx(n):
    t=tt
    if n=='boom':a=t(1.6);return np.tanh(3*sw(38+60*np.exp(-a*9))*np.exp(-a*2.6))*.9
    if n in('hit','golpe'):a=t(.35);return np.tanh(4*sw(60+190*np.exp(-a*30))*np.exp(-a*12))*.7+flt(noi(.35),2500)*env(len(a),.001,.04)*.6
    if n=='pop':a=t(.09);return sw(300+1400*a/.09)*env(len(a),.003,.04)*.8
    if n=='mono':return np.concatenate([sw(np.linspace(420,760,int(d*SR)))*np.hanning(int(d*SR))*g for d,g in((.09,.5),(.07,0),(.09,.6),(.06,0),(.14,.8),(.05,0),(.18,.9))])*.6
    if n=='whoosh':a=t(.4);x=noi(.4);return flt(x,[500,3500],'band')*np.sin(np.pi*a/.4)**2*.8
    if n=='swell':a=t(1.);return flt(noi(1.),2500)*(a**3)*.5+sum(cuerda(nota(m),1,.9) for m in(57,60,63))*a
    if n=='bongo':b=np.zeros(int(.9*SR));[put(b,sw(f*(1+.5*np.exp(-t(.3)*40)))*env(int(.3*SR),.001,.08),k,.9) for k,f in((0,210),(.13,160),(.3,110))];return b
    if n=='redoble':b=np.zeros(int(1.2*SR));put(b,caja(),0);put(b,caja(),.14);put(b,bombo(),.28);put(b,flt(noi(.8),5000,'high')*env(int(.8*SR),.002,.25),.28,.4);return b
    if n=='apagado':   # acorde descendente original de "sistema que se apaga"
        b=np.zeros(int(2.4*SR));[put(b,campa(nota(m),1.6),k,.55) for k,m in((0,79),(.22,74),(.45,70),(.75,63))];a=t(1.1);put(b,sw(220*2**(-3*a))*np.exp(-a*1.5)*.35,1.0);return rev(b,1.2,.35)
    if n=='chancla':return flt(noi(.12),[700,3800],'band')*env(int(.12*SR),.001,.025)*1.5
    if n=='ding':return campa(1568,1.4)
    if n=='sello':b=fx('hit')*.9;put(b,flt(noi(.1),3000)*env(int(.1*SR),.001,.02),0);return b
    if n=='viento':a=t(2.5);return flt(noi(2.5),[250,900],'band')*(.5+.5*np.sin(a*2.4))*np.sin(np.pi*a/2.5)*.9
    if n in('pasos','tacon'):b=np.zeros(int(2.*SR));[put(b,(sw(90+60*np.exp(-t(.1)*50)) if n=='pasos' else flt(noi(.1),2200,'high')*1.3)*env(int(.1*SR),.001,.025),k,.8) for k in([0,.5,1,1.5] if n=='pasos' else [0])];return b
    if n=='caida':a=t(.6);return sw(1700*2**(-2.2*a/.6))*.35*np.minimum((.6-a)/.05,1)
    if n=='trompa':a=t(.9);f=380+260*np.sin(np.pi*np.minimum(a/.5,1))+25*np.sign(np.sin(2*np.pi*27*a));return flt(np.tanh(2*saw(1,np.cumsum(f)/SR,14)),[400,4200],'band')*np.sin(np.pi*a/.9)**.5*.55
    if n=='grillos':a=t(1.5);return np.sin(2*np.pi*4300*a)*(np.sin(2*np.pi*32*a)>0)*((a*2.2)%1<.45)*.22
    if n=='hervidor':a=t(1.6);return (sw(900+1500*(a/1.6)**1.5+12*np.sin(2*np.pi*9*a))*.28+flt(noi(1.6),4000,'high')*.3)*(a/1.6)**1.2*np.minimum((1.6-a)/.05,1)
    if n=='ciudad':return flt(noi(3.),500)*.35
    if n=='claxon':a=t(.75);return flt((np.sign(np.sin(2*np.pi*415*a))+np.sign(np.sin(2*np.pi*523*a))),3000)*np.minimum(a/.01,1)*np.minimum((.75-a)/.02,1)*.3
    if n=='choque':b=np.zeros(int(1.3*SR));put(b,fx('hit'),0,1.3);put(b,flt(noi(.9),[800,7000],'band')*env(int(.9*SR),.001,.16),0,1);[put(b,campa(f,.5),k,.3) for k,f in((.1,2100),(.18,2900),(.3,1700),(.45,2500))];return b
    if n=='silbido':a=t(1.1);return sw(700*2**(1.6*a/1.1))*.3*np.minimum((1.1-a)/.1,1)
    if n=='silbato':a=t(.6);return sw(1600*2**(-1.8*a/.6)+30*np.sin(a*60))*.3*np.minimum((.6-a)/.05,1)
    if n=='violin':return cuerda(nota(64),1.1,.2,6.5)*2.6
    if n=='rebobina':a=t(.5);return sw(900+700*np.sin(2*np.pi*13*a))*.25+flt(noi(.5),3000,'high')*.2
    if n=='notif':b=np.zeros(int(1.3*SR));[put(b,campa(nota(m),.9),k,.85) for k,m in((0,88),(.11,93),(.22,97))];return b     # aviso original de tres notas
    if n=='pincel':a=t(.4);return flt(noi(.4),[2500,8000],'band')*np.abs(np.sin(2*np.pi*3*a))*.35
    if n=='brillo':b=np.zeros(int(1.2*SR));[put(b,campa(nota(84+m),.7),i*.05,.35) for i,m in enumerate((0,4,7,11,12,16,19,24))];return b
    if n=='chirrido':a=t(.16);return flt(saw(1,np.cumsum(700+500*a/.16+90*np.sin(a*900))/SR,8),[600,5000],'band')*np.hanning(len(a))*.5
    if n=='gota':a=t(.15);return sw(500+1500*(a/.15)**2)*env(len(a),.002,.05)*.7
    if n=='crujido':a=t(1.5);return flt(noi(1.5)*(np.sin(2*np.pi*(9+22*a)*a)>.93),[500,3000],'band')*1.6
    if n=='boing':a=t(.45);return sw(190+150*np.sin(2*np.pi*13*a)*np.exp(-a*4)+220*a)*env(len(a),.003,.2)*.7
    if n=='beso':a=t(.14);return (flt(noi(.14),[1500,5000],'band')*.6+sw(900+2200*a/.14)*.6)*np.hanning(len(a))
    if n=='trueno':a=t(2.4);return np.tanh(flt(noi(2.4),220)*6*np.exp(-a*1.6)*(1+.6*np.sin(a*19)))*.9+flt(noi(2.4),3000)*np.exp(-a*16)*1.0
    if n=='latido':b=np.zeros(int(.5*SR));[put(b,sw(52+30*np.exp(-t(.2)*30))*env(int(.2*SR),.004,.06),k,g*1.6) for k,g in((0,1),(.2,.7))];return b
    if n=='magia':a=t(2.3);return sw(200*2**(3.2*a/2.3)+40*np.sin(2*np.pi*14*a))*.18*(a/2.3)+flt(noi(2.3),5000,'high')*.2*(a/2.3)**2
    if n=='arranque':b=np.zeros(int(2.2*SR));[(put(b,campa(nota(m),1.4),k,.45),put(b,cuerda(nota(m),1.4),k,.36)) for k,m in((0,63),(.16,70),(.32,75),(.55,79),(.55,67))];return rev(b,1.4,.3)   # "sistema que arranca", original
    if n=='ladrido':
        b=np.zeros(int(.75*SR))
        for k in(0,.3):a=t(.17);f=330+320*np.sin(np.pi*a/.17);x=np.tanh(2.5*saw(1,np.cumsum(f)/SR,14)+.9*noi(.17));put(b,flt(x,[350,2600],'band')*np.sin(np.pi*a/.17)**.6,k,.95)
        return b
    if n=='glup':a=t(.28);return sw(260-170*np.sin(np.pi*a/.28))*np.hanning(len(a))*1.1
    if n=='vomito':a=t(1.45);w=np.abs(np.sin(2*np.pi*(8+3*np.sin(a*4))*a));return (flt(noi(1.45),[250,1700],'band')*1.3*w+np.tanh(3*saw(1,np.cumsum(115+25*np.sin(a*30))/SR,12))*.25*w)*np.minimum(a/.05,1)*np.minimum((1.45-a)/.25,1)
    if n in('salpica','plop'):b=np.zeros(int(.8*SR));put(b,flt(noi(.5),[400,3500],'band')*env(int(.5*SR),.002,.09),0,1.1);[put(b,fx('gota'),k,.5) for k in(.08,.2,.33)];return b
    if n=='globo':a=t(.5);return flt(saw(1,np.cumsum(260+500*(a/.5)**2+60*np.sin(a*260))/SR,9),3500)*np.minimum((.5-a)/.03,1)*.4
    if n=='telenovela':b=np.zeros(int(2.2*SR));[(put(b,piano(nota(m),2.1),0,.5),put(b,cuerda(nota(m),1.6,.02),0,.75)) for m in(33,45,52,57,60,63,69)];put(b,fx('boom'),0,.5);return rev(b,1.6,.3)
    if n=='portazo':b=np.zeros(int(.7*SR));put(b,fx('hit'),0,1.3);put(b,flt(noi(.3),900)*env(int(.3*SR),.001,.08),0,1);return b
    if n=='burbuja':return np.concatenate([fx('gota')*g for g in(.6,.8,1,.7)])
    if n=='rayon':a=t(.45);return flt(noi(.45)*.5+saw(1,np.cumsum(900-1400*a+500*np.sin(a*38))/SR,6),[500,6000],'band')*np.minimum((.45-a)/.05,1)*.7
    if n in('puerta','reja'):
        a=t(1.7);x=flt(saw(1,np.cumsum((150 if n=='puerta' else 420)+70*np.sin(a*5)+30*np.sin(a*31))/SR,16)*(np.sin(2*np.pi*(17+8*a)*a)>-.2),[400,3800],'band')*np.sin(np.pi*a/1.7)*.35
        if n=='reja':x[-int(.35*SR):]+=fx('hit')[:int(.35*SR)]*.9
        return x
    if n=='clic':b=np.zeros(int(.25*SR));[put(b,flt(noi(.04),2500,'high')*env(int(.04*SR),.001,.01),k,1.3) for k in(0,.11)];return b
    if n=='pium':a=t(.4);return np.tanh(2*sw(1500*np.exp(-a*13)+140))*env(len(a),.001,.13)*.9
    if n=='grito_lento':a=t(3.6);return flt(np.tanh(saw(1,np.cumsum(150+45*np.sin(a*1.9)+5*np.sin(a*27))/SR,18)),[300,1200],'band')*np.sin(np.pi*a/3.6)*.6
    if n=='angel':b=np.zeros(int(1.8*SR));[put(b,cuerda(nota(m),1.7,.3),0,.8) for m in(72,76,79,84)];put(b,fx('brillo'),.1,.7);return rev(b,1.6,.4)
    if n=='campana':return rev(campa(392,2.5),1.5,.3)
    if n=='moto':a=t(1.9);r=55+75*np.minimum(a/.8,1)+30*np.sin(a*5);return np.tanh(3*flt(saw(1,np.cumsum(r)/SR,20)+.4*noi(1.9),1800))*np.minimum(a/.1,1)*np.minimum((1.9-a)/.3,1)*.5
    if n=='grieta':return flt(noi(.5)*(rg.random(int(.5*SR))>.992)*9,1200,'high')*.6
    if n=='explosion':a=t(2.2);return np.tanh(5*flt(noi(2.2),400)*np.exp(-a*2))*.9+flt(noi(2.2),4000)*np.exp(-a*9)*.8
    if n=='cascabel':b=np.zeros(int(1.4*SR));[put(b,flt(noi(.12),6500,'high')*env(int(.12*SR),.001,.035)+campa(3100,.12)*.2,k,.7) for k in np.arange(0,1.3,.16)];return b
    if n=='derrape':a=t(.5);return flt(saw(1,np.cumsum(1250-300*a+50*np.sin(a*200))/SR,5)+noi(.5)*.5,[900,5000],'band')*np.minimum((.5-a)/.15,1)*.35
    if n=='balon':return sw(130+190*np.exp(-t(.15)*40))*env(int(.15*SR),.001,.05)
    if n=='risa':
        b=np.zeros(int(1.3*SR))
        for i in range(6):a=t(.13);x=saw(1,np.cumsum(175-12*i+40*np.sin(np.pi*a/.13))/SR,20)+.25*noi(.13);put(b,(flt(x,[550,1000],'band')*1.3+flt(x,[1000,1700],'band'))*np.hanning(len(a)),i*.19,.85)
        return b
    if n=='estadio':a=t(2.2);return flt(noi(2.2),[400,2200],'band')*np.sin(np.pi*a/2.2)*(.8+.2*np.sin(a*23))*.7
    if n=='plof':a=t(.25);return sw(120+90*np.sin(a*55)*np.exp(-a*9))*env(len(a),.003,.08)*1.1
    if n=='gelatina':a=t(.9);return sw(170+120*np.sin(2*np.pi*7.5*a)*np.exp(-a*2))*np.exp(-a*3)*.5
    if n=='bolsillo':return flt(noi(.35),[1500,6000],'band')*np.abs(np.sin(tt(.35)*40))*.5
    if n=='sirena':a=t(1.6);return sw(800+350*np.sin(2*np.pi*1.4*a))*.25
    if n=='silbato_poli':a=t(.5);return sw(2700+130*np.sign(np.sin(2*np.pi*38*a)))*np.minimum((.5-a)/.04,1)*.3
    return None
def main():
    N=int(TOTAL*SR)+SR;voz,mus,sfx=np.zeros(N),np.zeros(N),np.zeros(N);C={}
    for p in PLANOS:
        for l,a in p.T.items():x,_=sf.read(f'{R}/voices/wav/{l}.wav');put(voz,x,p.t0+a,1.0)
        for n,a,g in p.sfx:
            if n not in C:
                C[n]=fx(n)
                if C[n] is None:
                    if g>0:print('SIN EFECTO',n)
                    continue
                C[n]=C[n]/max(1e-6,np.abs(C[n]).max())
                sf.write(f'{R}/audio/sfx_{n}.wav',C[n]*.8,SR) if '--stems' in sys.argv else None
            put(sfx,C[n],p.t0+a,g*.5) if C[n] is not None else None
    i=0
    while i<len(PLANOS):
        j=i
        while j+1<len(PLANOS) and PLANOS[j+1].mus==PLANOS[i].mus:j+=1
        p=PLANOS[i];d=sum(q.dur for q in PLANOS[i:j+1])
        if p.mus and p.mus!='nada':
            x=MUS[p.mus](d)[:int(d*SR)];x=x/np.sqrt(np.mean(x**2)+1e-9)*.085;f=int(.04*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);put(mus,x,p.t0,1.35 if p.mus in('brainrot67','final','epica') else 1)
        i=j+1
    e=flt(np.abs(voz),6);e=np.clip(e/.05,0,1);duck=1-.66*e;out=voz*1.15+mus*duck+sfx*(1-.38*e)
    sf.write(R+'/audio/stem_musica.wav',mus*duck,SR);sf.write(R+'/audio/stem_efectos.wav',sfx,SR);sf.write(R+'/audio/stem_voces.wav',voz,SR)
    out=np.tanh(out*1.25)*.93;dl=int(.011*SR);am=mus*duck*.35;L=out+am-np.roll(am,dl);RR=out-am+np.roll(am,dl);o=np.stack([L,RR],1);o/=max(1,np.abs(o).max()/.95);sf.write(R+'/audio/mezcla.wav',o,SR)
    v=np.abs(voz)>.02;r=lambda x:20*np.log10(np.sqrt(np.mean(x[v]**2))+1e-9);print('dB durante voz -> voz %.1f  musica %.1f  efectos %.1f'%(r(voz*1.15),r(mus*duck),r(sfx*(1-.38*e))))
if __name__=='__main__':main()
