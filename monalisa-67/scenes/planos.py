"""Guion tecnico: cada plano = set + lineas + actores + animacion + camara + fx + sfx. Sin bpy."""
import json,os,math
from math import sin,cos,pi
from animations.acciones import *
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MF=json.load(open(R+'/voices/manifest.json'));PLANOS=[]
class Plano:pass
def S(id,set_,guion,elenco='',mus=None,sfx=(),fx=(),props='',step=2):
    """guion: 'n02 .1 m01 .5' -> lineas y pausas (s)"""
    def deco(f):
        p=Plano();p.id,p.set,p.elenco,p.mus,p.props,p.step,p.f=id,set_,elenco.split(),mus,props.split(),step,f;p.T={};p.F={};t=0
        for k in guion.split():
            if k in MF:p.T[k]=t;t+=MF[k]['dur'];p.F[k]=t
            else:t+=float(k)
        p.n=max(1,round(t*30));p.dur=p.n/30
        def tt(e):
            if not isinstance(e,str):return e
            for s in('-','+'):
                if s in e[1:]:a,b=e.rsplit(s,1);return tt(a)+float(s+b)
            return p.F[e[:-1]] if e.endswith('>') else p.T[e] if e in p.T else p.dur if e=='fin' else float(e)
        p.tt=tt;p.sfx=[(n,tt(a),g) for n,a,g in sfx];p.fx=[(x[0],*[tt(a) for a in x[1:3]],*x[3:]) for x in fx];PLANOS.append(p);return f
    return deco
class Ctx:
    """lo que ve cada funcion de plano"""
    def __init__(s,p,t):s.p,s.t,s.T,s.F,s.dur=p,t,p.T,p.F,p.dur;s.pose={};s.obj={};s.cam=None;s.ps={}
    def set(s,n,*L,e=1,seed=None,mudo=False):
        t=s.t;d=dict(B0);d.update(DEF.get(n,{}))
        for l in L:d.update(l)
        sd=sum(map(ord,n))%7 if seed is None else seed;dead=d.get('dead',0)
        if not dead:
            for k,v in idle(t,sd,e).items():d[k]=d.get(k,0)+v
            d['ld']*=parpadeo(t,sd)
        for l,a in s.T.items():     # lip-sync automatico
            m=MF[l];ch=m['ch']
            if mudo or not(ch==n or(ch=='todos' and n in('monalisa','giovanni','perro','bebe')) or(ch=='bebe' and n=='monalisa') or(ch=='leonardo' and n=='policia')):continue
            i=(t-a)*60
            if 0<=i<len(m['vis'])-1:
                v=m['vis'][int(i)];en=v[0]
                if ch in('bebe','todos') and n=='monalisa':d['bo'],d['bw'],d['br']=v[0]*1.1,v[1],v[2];d['belly']=d.get('belly',0)*(1+.07*en)
                if ch=='bebe':continue
                d['mo'],d['mw'],d['mr']=v[0]*d.get('mamp',1),v[1],v[2];d['ms']=d.get('ms',.3)*.6;d['hrx']=d.get('hrx',0)-3.5*en+1.5;d['bz']=d.get('bz',0)+.015*en;d['bh']=d.get('bh',0)+.25*en;d['hrz']=d.get('hrz',0)+2.5*sin(t*5.3)
        d.pop('mamp',0);s.pose[n]=d;return d
    def shot(s,tg,w,az=0,el=3,f=55,roll=0,dof=0):
        """encuadre: w = ancho visible; az/el en grados"""
        d=w*f/36;a,e=math.radians(az),math.radians(el);s.cam=((tg[0]+d*sin(a)*cos(e),tg[1]-d*cos(a)*cos(e),max(.12,tg[2]+d*sin(e))),tg,f,roll,dof)
    def o(s,n,loc=None,rot=None,sc=None,vis=True):s.obj[n]=(loc,rot,sc,vis)
def mezcla(a,b,x):return a+(b-a)*x
def rampa(t,*k):
    for (a,u),(b,v) in zip(k,k[1:]):
        if t<b:return u+(v-u)*sm(a,b,t)
    return k[-1][1]
# ============ ESCENA 1 ============
@S('101','terraza','.25 n01 .2','monalisa liso',mus='renac',fx=[('titulo',0,1.5,'MONALISA 67'),('punch','n01+4.6',.35,.1)],sfx=[('boom',0,.7),('pop','n01+2.3',.6),('pop','n01+4.65',1),('mono','n01+4.75',.8)])
def _(c):
    t=c.t;q=c.T['n01'];x=sm(1.0,2.0,t);mn=back((t-q-4.65)/.3) if t>q+4.65 else 0
    c.set('monalisa',K(t,(0,{**CRUZ,'rz':-8}),(q+2.4,{**CRUZ,'lh':24,'hrz':10,'bs':.5,'ld':.6,'ms':0}),(q+4.7,{**CRUZ,**SERIO,'lh':0,'ld':1.0,'bh':.6,'ms':-.7})),dict(x=.15,mono=mn))
    w=walk(t,2.2) if t<2.0 else {}
    c.set('liso',dict(PICARO),w,K(t,(0,{}),(2.0,dict(Rx=.25,Ry=-.5,Rz=.25,Rp=2,rz=28)),(q+3.4,{**RISA,**SENALA,'rz':34,'Rx':.6,'Rz':.1})) if t>=2. else {},dict(x=mezcla(-3.4,-1.15,x),y=.25))
    if t<q+2.6:c.shot((mezcla(.1,-.35,x),0,mezcla(2.95,2.4,x)),mezcla(2.7,3.3,x),az=mezcla(-14,4,x),el=3)
    else:c.shot((-.38,0,2.72),mezcla(2.7,2.35,lin(q+2.6,c.dur,t)),az=7,el=1)
@S('102','terraza','.1 n02 .12 m01 .3','monalisa liso',mus='tension',fx=[('punch','m01',.25,.16),('shake','m01','m01>',13),('lines','m01','m01>')],sfx=[('swell','n02',.5),('hit','m01',.9)])
def _(c):
    t=c.t;g=c.T['m01'];a=sm(g,c.F['m01'],t)
    c.set('monalisa',K(t,(0,{**SERIO,**CRUZ,'hrx':14,'ld':.5}),(g-.25,{**ENOJO,**PUNOS,'sq':.9}),(g,{**ENOJO,**PUNOS,'brx':13,'hs':1.2,'eb':1.1,'bt':1.3,'Lz':-.05,'Rz':-.05,'sq':1.06,'ld':1.0}),tr=.13),temblor(t,1.2*(t>g)) if t>g else {},dict(x=.1,mono=1,red=.25*a,sway2=-8*a,sway=8*sin(t*23)*a))
    c.set('liso',dict(x=-1.5,y=1.2,rz=25),PICARO);c.shot((.1,0,2.88),mezcla(1.9,1.45,sm(g-.1,g+.15,t)),az=8,el=-2)
@S('103','terraza','.1 n03 .35 l01 .45','liso monalisa',mus='renac',fx=[('punch','l01+.35',.4,.12)],sfx=[('bongo','l01>+.05',.9)])
def _(c):
    t=c.t;g=c.T['l01']
    c.set('liso',K(t,(0,{**SORPRESA,'mo':0,'hrx':-8,'sway2':-22}),(.5,{**PICARO,'hry':8}),(g+.3,{**PICARO,'bs':1.3,'hry':14,'ld':.4,'ms':1.3,'Rx':.5,'Ry':-.6,'Rz':.3})),dict(x=-.2,rz=12));c.set('monalisa',dict(x=1.5,y=1.1,rz=-30,mono=1),ENOJO,PUNOS);c.shot((-.15,0,2.9),mezcla(1.75,1.4,lin(0,c.dur,t)),az=-9,el=0)
@S('104','terraza','2.5','monalisa',mus='nada',fx=[('zoom',0,1.15,1.0,1.2),('gray',.35,2.5)],sfx=[('whoosh',0,.5),('apagado',.35,1.0)])
def _(c):
    t=c.t;tic=(1 if .9<t<1.0 or 1.3<t<1.38 or 1.7<t<1.76 else 0)
    c.set('monalisa',{**SERIO,'mono':1,'ld':.95-.35*sm(1.5,2.3,t)-.3*tic,'ll':.15+.5*tic,'ms':-.5-.3*tic,'bs':.3*tic,'lh':0,'hrx':7*sm(1.5,2.4,t)},e=.2);c.shot((0,0,2.99),mezcla(1.7,.95,sm(0,.5,t)),el=0,f=45)
@S('105','terraza','.1 n04 .15 a01 .5','madre monalisa',mus='tension',fx=[('punch','a01+1.45',.35,.1)],sfx=[('whoosh',.15,.6),('chancla','a01+.2',.7),('chancla','a01+1.5',.9),('redoble','a01>+.05',.9)])
def _(c):
    t=c.t;g=c.T['a01'];z=back((t-.15)/.35)
    q=sin((t-g)*2*pi*1.9);d={**SERIO,'bt':.7,'prop':1,'Rx':.55,'Ry':-.75,'Rz':.25+.16*q,'Rp':1,'Lx':-.5,'Lz':-.7,'rz':16}
    c.set('madre',K(t,(0,d),(c.F['a01']+.05,{**d,'ld':.35,'bs':.9,'ms':-.9,'Rz':.1})),dict(x=-.62,y=-.1,z=-3.4*(1-z)));c.set('monalisa',K(t,(0,{**SERIO,'mono':1}),(.35,{**SORPRESA,'mo':0,'mono':1,'hrz':-18,'lh':-22}),(g+1.5,{**LLANTO,'mono':1,'hrx':10})),CRUZ,dict(x=.68,y=.35,rz=-12,mono=1));c.shot((-.05,0,2.55),mezcla(2.75,2.4,lin(0,c.dur,t)),az=5,el=2)
@S('106','terraza','.1 n05 1.5','monalisa',mus='tictac',fx=[('contador',.35,4.2)],sfx=[('ding',4.3,.9)],props='puffs arana')
def _(c):
    t=c.t;k=sm(.35,4.2,t);c.set('monalisa',{**SERIO,'mono':max(0,1-t*2),'Rx':.12,'Ry':-.56,'Rz':.12,'Lx':.05,'Ly':-.5,'Lz':-.5,'Rp':1,'bs':.7*sin(t*3)},dict(lv=16*sin(t*2.1),lh=18*sin(t*1.3),hry=9*sin(t*1.7),rz=-10));c.sol=k*2*pi*3;c.o('arana',(.72,-.35,mezcla(5.2,3.0,sm(1,3,t))+.06*sin(t*6)),(0,0,t*2));c.shot((.1,0,2.7),mezcla(2.5,1.9,k),az=mezcla(-10,8,k),el=2)
@S('107','terraza','.05 n06 -1.2','monalisa liso',mus='renac',fx=[('sello',.35,1.5,'DIVORCIADA')],sfx=[('sello',.35,1),('whoosh',.72,.7),('golpe',1.05,.7)])
def _(c):
    t=c.t;x=lin(.72,1.15,t);c.set('monalisa',K(t,(0,{**PICARO,**CADERA}),(.6,{**PICARO,'Lx':-1.2,'Ly':-.4,'Lz':-.1,'bry':-6}),tr=.12),dict(x=.55));c.set('liso',K(t,(0,{**LLANTO}),(.7,SORPRESA)),dict(x=-.9-4*x*x,ry=-70*x,z=1.3*sin(pi*x),Lz=.3 if x else -1,Rz=.3 if x else -1));c.shot((-.1,0,2.35),3.0,el=2)
@S('108','orfanato','2.9','monalisa',mus='triste',fx=[('wipe',0,.25)],sfx=[('viento',0,.5),('pasos',.2,.5)],props='maleta hojas')
def _(c):
    t=c.t;y=mezcla(-1.2,1.5,lin(0,2.9,t));w=walk(t,2);c.set('monalisa',{**LLANTO,'hrx':12},w,dict(y=y,rz=180+ (150*sm(1.9,2.3,t)),Rx=.55,Ry=0,Rz=-1,Rp=1));c.o('maleta',(-.75,y,.35+.03*sin(t*11)),(0,.1*sin(t*11),pi/2));c.shot((0,y*.4,mezcla(3.3,2.6,sm(0,2.5,t))),mezcla(6.2,4.4,sm(0,2.9,t)),az=mezcla(-7,5,lin(0,2.9,t)),el=-1,f=42)
# ============ ESCENA 2 ============
@S('201','orfanato','.1 n07 .7','monalisa elefante',mus='circo',fx=[('shake',.62,1.1,20),('punch',.6,.25,.1)],sfx=[('caida',0,.7),('boom',.6,1),('trompa',1.0,.9)],props='puffs')
def _(c):
    t=c.t;f=lin(.1,.6,t)**2;b=1-.38*pulse(t,.6,.35)+.12*pulse(t,.95,.25);h=pulse(t,.62,.45)*.6
    c.set('elefante',K(t,(0,SORPRESA),(1.0,{**RISA,'trunk':1,'Lx':-.9,'Rx':.9,'Lz':.2,'Rz':.2})),dict(x=.85,z=7*(1-f),sq=b,ear=30*(1-f),ear2=30*(1-f)));c.set('monalisa',K(t,(0,{**SERIO,'lv':25,'hrx':-14}),(.6,{**SORPRESA,**CARA})),dict(x=-1.05,z=h));c.ps['puff']=(t-.6,(.85,-.2,.1),.8);c.shot((0,0,2.0),3.9,az=-4,el=1,f=45)
@S('202','orfanato','.1 n08 .7 e01 1.5','elefante monalisa',mus='nada',fx=[('zoom',.1,2.9,1.0,1.28),('punch','e01+.7',.3,.1)],sfx=[('grillos','.3',.5),('grillos','e01>+.1',.8)])
def _(c):
    t=c.t;g=c.T['e01'];c.set('elefante',K(t,(0,{'ld':.72,'ms':.2,'bs':.3}),(g,{'ms':.9,'bh':.5,'ld':.95,'hry':7,'trunk':.25}),(c.F['e01']+.35,{'ms':1.1,'ld':.8,'hry':-9,'bs':.6})),dict(z=0,trunk2=12*sin(t*2),x=.0),e=.6);c.shot((.0,0,2.75),mezcla(2.7,2.0,sm(0,g,t)),az=-4,el=-1,f=50)
@S('203','orfanato','.1 n09 .35','monalisa elefante',mus='tension',fx=[('punch',.25,.3,.13),('shake',.5,1.7,7)],sfx=[('hervidor',.3,.7)],props='vapor')
def _(c):
    t=c.t;a=sm(.1,.9,t);c.set('monalisa',K(t,(0,{**CONFUSO}),(.25,{**ENOJO,**PUNOS,'hs':1.18,'bt':1.3})),dict(red=.65*a,x=0),temblor(t,a));c.ps['vapor']=(t-.35,(0,0,3.05));c.shot((0,0,2.9),1.9,el=-3,az=5)
@S('204','orfanato','.1 n10 2.6','elefante monalisa',mus='fiesta',fx=[('meme',3.2,7.1,'EL ELEFANTE NO\nTIENE CONTEXTO')],sfx=[('trompa',.2,.6),('pasos',4.4,.9),('pasos',5.6,.9),('bongo',3.2,.8)],step=1)
def _(c):
    t=c.t;b=4.0
    if t<b:c.set('elefante',baile_ele(t),dict(x=.3,rz=360*sm(1.9,2.5,t)))
    else:
        x=mezcla(.3,-5.5,lin(b+.3,c.dur,t));c.set('elefante',walk(t,1.7,1.2) if t>b+.3 else {},dict(x=x,rz=-80*sm(b,b+.3,t),ms=.5,ld=.55,hrz=35*pulse(t,5.0,.8),trunk2=15*sin(t*5)))
    c.set('monalisa',K(t,(0,CONFUSO),(1.6,{**SERIO,'bs':.9}),(4.3,{**CONFUSO,'hrz':-25,'lh':-25,'ld':1.1}),(6.0,{**SERIO,'lh':0,'ld':1,'ms':-.6,'hrz':0})),CRUZ,dict(x=1.35,y=1.0,rz=-10));c.shot((.25,0,2.05),mezcla(3.7,3.3,lin(0,3,t)),az=mezcla(-10,8,lin(0,c.dur,t)),el=1,f=45)
@S('205','calle','.15 n11 .85','monalisa',mus='silbido',fx=[('flash','n11+1.72',.18),('shake','n11+1.72','n11+2.3',26),('texto','n11>+.0','fin','F')],sfx=[('ciudad',0,.4),('claxon','n11+.85',.9),('choque','n11+1.72',1),('silbido','n11+1.95',.9)],props='coche puffs celu estrellas',step=1)
def _(c):
    t=c.t;h=c.T['n11']+1.72
    if t<h:c.set('monalisa',walk(t,2.1,.8),{'hrx':20,'lv':-20,'ld':.5,'Rx':.18,'Ry':-.62,'Rz':-.25,'Rp':1,'ms':.5},SORPRESA if t>h-.22 else {},dict(y=mezcla(3.4,1.4,lin(0,h,t)),hrz=35*sm(h-.3,h-.12,t)))
    else:
        u=t-h;c.set('monalisa',SORPRESA,dict(y=1.4-1.2*u,x=.3*u,z=7.5*u-1.0*u*u,ry=640*u,mo=1,Lx=-1.1,Rx=1.1,Lz=.5,Rz=.5,s=1-.15*u))
    c.o('coche',(mezcla(-30,0,lin(h-.75,h,t)) if t<h else 30*(t-h),1.4,.04*abs(sin(t*30))),(0,0,0));c.ps['puff']=(t-h,(0,1.0,1.0),.9);c.shot((0,1.4,2.0+2.2*sm(h+.1,h+.7,t)),4.4,az=6,el=3-4*sm(h,h+.6,t),f=42)
@S('206','galeria','.1 n12 .25','',mus='triste',fx=[('wipe',0,.2)],sfx=[('violin',.1,.5)],props='')
def _(c):
    t=c.t;k=sm(0,c.dur,t);c.shot((0,2.8,mezcla(2.75,2.15,k)),mezcla(1.9,3.7,k),az=mezcla(-10,4,k),el=0)
@S('207','galeria','.1 n13 .1','leonardo',mus='triste',fx=[('punch',2.55,.25,.08)],sfx=[('pop',.1,.5),('silbato',1.35,.6),('golpe',1.95,.9)],props='pincel')
def _(c):
    t=c.t;a=1.5;v=caer(t,a,1,.45) if t>a else {};c.set('leonardo',K(t,(0,{'Rx':.75,'Ry':-.4,'Rz':.25,'Rp':1,'rz':-10}),(.8,{**DRAMA,'Lx':.0,'Ly':-.55,'Lz':-.3,'Rx':.85,'Rz':.5,'hry':-14,'hrx':-12,'mo':.4}),(a+.38,{**MUERTO,'Lx':-.9,'Rx':.9,'Lz':-.2,'Rz':.2})),v,dict(x=mezcla(.9,-1.3,sm(a,a+.4,t)),y=.6));c.shot((0,.6,mezcla(2.3,1.2,sm(a,a+.4,t))),3.7,el=11,az=-3)
@S('208','galeria','.05 n14 .25','leonardo',mus='nada',fx=[('punch',.05,.14,.22),('punch',.28,.14,.34),('punch',.52,.14,.48),('texto',.05,.95,'¡NONONO!'),('shake',.05,.8,12)],sfx=[('hit',.05,1),('hit',.28,1),('hit',.52,1)],step=1)
def _(c):
    t=c.t;c.set('leonardo',{**ENOJO,'Rx':.45,'Ry':-.95,'Rz':.3,'Rp':2,'hrz':24*sin(t*2*pi*2.1),'bry':-8*sin(t*2*pi*2.1)},dict(mo=.5+.3*sin(t*25),mr=.9,Rx=.5+.25*sin(t*2*pi*2.1),y=.3));c.shot((0,.3,2.95),2.1,el=-1)
@S('209','calle','.05 n15 .25','monalisa',mus='silbido',fx=[('repe',0,'fin'),('flash',1.2,.18),('shake',1.2,1.8,24)],sfx=[('rebobina',0,.7),('claxon',.5,.8),('choque',1.2,1),('silbido',1.4,.8)],props='coche puffs celu estrellas',step=1)
def _(c):
    t=c.t;h=1.2
    if t<h:c.set('monalisa',walk(t,1.2,.8),{'hrx':18,'lv':-20,'ld':.5,'Rx':.18,'Ry':-.62,'Rz':-.25,'Rp':1},SORPRESA if t>h-.35 else {},dict(y=mezcla(2.6,1.4,lin(0,h,t)),rz=0,hrz=-60*sm(h-.45,h-.2,t)))
    else:u=t-h;c.set('monalisa',SORPRESA,dict(y=1.4,x=5*u,z=5*u-1.2*u*u,ry=720*u,mo=1,Lx=-1.1,Rx=1.1,Lz=.5,Rz=.5))
    c.o('coche',(mezcla(-16,-.3,lin(h-1.0,h,t)**1.3) if t<h else -.3+26*(t-h),1.4,.04*abs(sin(t*30))),(0,0,0));c.ps['puff']=(t-h,(0,1.0,1.0),.9);c.shot((.2+1.2*sm(h,h+.6,t),1.4,1.9+.9*sm(h,h+.6,t)),4.3,az=-38,el=4,f=42)
@S('210','celular','.1 n16 1.1','',mus='misterio',fx=[('zoom','n16+2.3','n16+2.7',1.0,1.9,.06),('texto','n16+2.55','fin','67%')],sfx=[('notif','n16>-.75',1),('boom','n16>-.7',.5)],props='')
def _(c):
    t=c.t;g=c.T['n16']+2.4;v=sin((t-g)*95)*pulse(t,g,.6);c.o('cel',(0,0,2.5+.05*sin(t*2)),(math.radians(4*sin(t*1.3)),0,math.radians(mezcla(-38,0,back(t/1.0,1.2))+3*v)));c.shot((0,0,2.5),mezcla(2.9,2.5,lin(0,g,t)),el=0)
# ============ ESCENA 3 ============
MODELO={**CRUZ,'rz':-16,'hrz':8,'ld':.72,'ms':.6}
@S('301','estudio','.1 n17 .15 v01 .35','leonardo monalisa',mus='romance',fx=[('wipe',0,.25)],sfx=[('pincel',.5,.5),('pincel',1.2,.5),('brillo','v01>',.6)],props='caballete pincel')
def _(c):
    t=c.t;g=c.T['v01'];q=sin(t*9)*(t<g-.2);c.set('leonardo',K(t,(0,{'Rx':.15,'Ry':-.9,'Rz':.05,'Rp':1,'hrx':6,'lv':-6,'rz':38,'mw':.3}),(g-.15,{**PICARO,'rz':16,'Rx':.75,'Ry':-.55,'Rz':.3,'Rp':1,'hry':-10,'Lx':-.5,'Lz':-.7}),(g+.8,{**PICARO,'rz':10,'Rx':.8,'Ry':-.5,'Rz':.35,'Rp':1,'hry':8,'bs':1.1,'Lx':-.1,'Ly':-.5,'Lz':-.35})),dict(x=-.75));
    if t<g-.15:c.pose['leonardo']['Rz']+=.1*q
    c.set('monalisa',MODELO,dict(x=1.0,y=1.1),e=.35);c.shot((mezcla(.1,-.5,sm(g-.4,g,t)),0,mezcla(2.35,2.75,sm(g-.4,g,t))),mezcla(3.7,2.1,sm(g-.4,g,t)),az=mezcla(-10,6,lin(0,c.dur,t)),el=1)
@S('302','estudio','.1 n18 .25','monalisa',mus='romance',fx=[('punch',1.75,.25,.07),('punch',2.9,.25,.07)],sfx=[('chirrido',1.0,.6),('chirrido',1.75,.6),('chirrido',2.9,.6),('gota',3.6,.7)],props='marco gota')
def _(c):
    t=c.t;lh=rampa(t,(0,0),(1.0,0),(1.12,-16),(1.75,-16),(1.85,-38),(2.9,-38),(3.0,-8),(3.3,-8),(3.4,-40));c.set('monalisa',MODELO,dict(lh=lh,ld=.72,ms=.6-.25*lin(2,4,t),y=.2),e=.06);c.o('gota',(.42,-.42,3.3-.55*lin(2.8,4.2,t)),None,.05);c.shot((.0,0,2.55),mezcla(2.75,1.9,sm(.2,4,t)),el=0)
@S('303','estudio','.1 m02 .35','monalisa leonardo',mus='romance',fx=[('punch','m02+3.1',.3,.08)],sfx=[('risita','m02>',.0)],props='marco')
def _(c):
    t=c.t;g=c.T['m02'];c.set('monalisa',K(t,(0,{**MODELO,'lh':-34}),(g+1.3,{**MODELO,'lh':-34,'bs':.6}),(g+3.1,{**MODELO,**VERGUENZA,'lh':-30,'Rx':-.18,'Ry':-.5,'Rz':.28,'hrx':9,'hry':8,'red':.25})),dict(mamp=.55,y=.2),e=.4);c.shot((.0,0,2.7),mezcla(1.95,1.7,lin(0,c.dur,t)),az=-7,el=0)
@S('304','estudio','.1 n19 .1 v02 .4','leonardo monalisa',mus='romance2',fx=[('punch','v02+.6',.3,.07),('punch','v02+2.55',.3,.1)],sfx=[('brillo','v02+1.3',.6),('pop','v02+1.4',.4),('pop','v02+1.9',.4)],props='corazones')
def _(c):
    t=c.t;g=c.T['v02'];c.set('leonardo',K(t,(0,{**PICARO}),(g,{**SORPRESA,'mo':0,'hrz':8}),(g+.8,{**PICARO,'brx':9,**PECHO,'Lx':-.75,'Ly':-.6,'Lz':-.2,'Lu':1}),(g+2.5,{**PICARO,'brx':14,'bs':1.2,'hry':12,'Rx':.35,'Ry':-.9,'Rz':.25,'Rp':2})),dict(x=-.1,rz=10));c.ps['cor']=t-g-1.2;c.shot((-.05,0,2.9),mezcla(2.2,1.75,lin(0,c.dur,t)),az=-8,el=0)
@S('305','estudio','.1 n20 .2 m03 .45','monalisa',mus='misterio',fx=[('zoom',0,2.3,1.0,1.35)],sfx=[('crujido',.3,.7),('swell','m03',.6)],props='marco')
def _(c):
    t=c.t;k=sm(.3,2.2,t);c.set('monalisa',MODELO,dict(ld=.3+1.15*k,ll=.3*(1-k),lh=-20*(1-k),bh=1.2*k,ms=.5-.6*k,eb=1+.14*k,rz=-16+16*k,hrz=8-8*k,y=.2),K(t,(0,{}),(c.T['m03']+.55,{'hry':10,'bs':.5})) if t>c.T['m03']+.5 else {},e=.2);c.shot((0,0,2.96),1.35,el=0)
@S('306','estudio','.05 m04 .1','monalisa leonardo',mus='misterio',props='',sfx=[('swell','m04+1.5',.6)])
def _(c):
    t=c.t;g=c.T['m04'];c.set('monalisa',K(t,(0,{**DRAMA,'ld':1.1,'bs':.5}),(g+.7,{**SERIO,'Rx':.5,'Ry':-.75,'Rz':.3,'Rp':2,'bt':.5,'ld':.9}),(g+1.9,{**DRAMA,'Rx':.1,'Ry':-.5,'Rz':-.3,'hrz':20,'lh':20,'lv':12})),dict(x=.45,rz=-20));c.set('leonardo',K(t,(0,PICARO),(g+1.,{**CONFUSO}),(g+2.2,{**VERGUENZA,'ld':1.1,'lh':20})),dict(x=-.85,y=.9,rz=25,red=.15));c.shot((.1,0,2.72),mezcla(2.7,2.3,lin(0,c.dur,t)),az=mezcla(10,-4,sm(0,c.dur,t)),el=1)
@S('307','sueno','.15 c01 .3','conejo',mus='arpa',fx=[('onda',0,.35)],sfx=[('boing',.2,.6),('boing',.85,.6),('brillo',1.3,.6),('beso',2.2,.8)],step=1)
def _(c):
    t=c.t;f=abs(sin(t*pi*1.55));c.set('conejo',K(t,(0,{'Lx':-.7,'Ly':-.5,'Lz':.1,'Rx':.7,'Ry':-.5,'Rz':.1,'bh':.5}),(1.0,{'Lx':.0,'Ly':-.5,'Lz':-.3,'Rx':.05,'Ry':-.55,'Rz':-.3,'hry':12}),(1.9,{**PICARO,'hry':-12,'Rx':.5,'Ry':-.7,'Rz':.25,'Lx':-.5,'Lz':-.5})),dict(z=.55*f*(t<1.9),sq=.9+.16*f,sway2=-14*(f-.5),FLz=.1*f,FRz=.1*f));c.shot((0,0,1.75),2.7,az=mezcla(-10,10,lin(0,c.dur,t)),el=1)
@S('308','estudio','.1 m05 .9','monalisa leonardo',mus='nada',fx=[('flash','m05>+.1',.2),('zoom','m05>+.1','m05>+.35',1.0,1.5,.05),('shake','m05>+.1','m05>+.8',14)],sfx=[('trueno','m05>+.08',1)])
def _(c):
    t=c.t;g=c.F['m05'];c.set('monalisa',K(t,(0,{**DRAMA,'ms':-.2,'ld':1,**PECHO}),(.9,{**DRAMA,**PECHO,'hrx':8,'lv':-5,'ld':1.15})),dict(x=.0 if t<g+.1 else 3))
    c.set('leonardo',K(t,(0,{**SERIO}),(g,{**SORPRESA,'mo':.15,'ld':1.5,'bt':-1})),dict(x=0 if t>=g+.1 else -3,red=.2));c.shot((0,0,2.95),1.75 if t<g+.1 else 1.6,el=0 if t<g else -4)
# ============ ESCENA 4 ============
@S('401','estudio','.15 n21 .3 n22 .35 n23 .2 n24 .15','leonardo',mus='tension',fx=[('termo',.2,6.6),('shake',4.0,'fin',9),('zoom',5.2,'fin',1,1.22)],sfx=[('hervidor',3.0,.7),('latido',.3,.8),('latido',1.3,.8),('latido',2.1,.9),('latido',2.8,1),('latido',3.4,1),('latido',3.9,1),('chirrido',5.3,.5)],props='vapor')
def _(c):
    t=c.t;r=.12+.88*sm(.3,4.0,t);p=.02*sin(t*22)*sm(2,4,t);lab=sm(4.3,5.4,t);tb=sm(3.5,5,t)
    c.set('leonardo',K(t,(0,{**VERGUENZA,'ld':1.15}),(1.9,{**VERGUENZA,'ld':1.3,'lv':22,'Lx':-.5,'Ly':-.5,'Lz':-.35,'Rx':.5,'Ry':-.5,'Rz':-.35,'Lp':1,'Rp':1}),(4.2,{**DRAMA,'ld':1.45,'lv':0,'Lx':-.45,'Ly':-.5,'Lz':.0,'Rx':.45,'Ry':-.5,'Rz':.0,'Lp':1,'Rp':1})),temblor(t,tb*1.3),dict(red=r,hs=1.12*(1+.16*sm(1.8,4.4,t)+p),eb=1+.16*sm(2,5,t),mo=lab*(.35+.28*sin(t*31)),mr=lab*(.6+.4*sin(t*19)),ms=-.2));c.ps['vapor']=(t-3.0,(0,0,3.1));c.shot((0,0,2.98),mezcla(2.3,1.75,sm(0,6,t)),el=-2,az=5*sin(t*.5))
@S('402','estudio','.15 v03 .25','leonardo',mus='nada',fx=[('shake',0,'v03>',13),('zoom','v03+1.1','v03>',1.,1.25),('silaba','v03','v03+1.15')],sfx=[('hit','v03>',.8)],step=1)
def _(c):
    t=c.t;g=c.T['v03'];c.set('leonardo',K(t,(0,{**DRAMA,'ld':1.45}),(g+1.2,{**VERGUENZA,'ld':.95,'lv':-4,'Lx':-.03,'Ly':-.52,'Lz':-.4,'Rx':.06,'Ry':-.56,'Rz':-.4,'hry':12}),tr=.25),temblor(t,1.6*(t<g+1.2)) if t<g+1.2 else {},dict(red=1,hs=1.28-.1*sm(g+1.1,g+1.5,t),eb=1.12));c.shot((0,0,2.98),1.75,el=-2,az=-4)
@S('403','estudio','n25 2.1','leonardo perro',mus='magia',fx=[('anime',.1,2.35),('flash',2.3,.35),('shake',1.2,2.4,16),('texto',2.55,'fin','¡GUAU!')],sfx=[('magia',0,.9),('arranque',2.3,.9),('boom',2.3,.8),('ladrido',2.75,1)],props='puffs estrellas anillos',step=1)
def _(c):
    t=c.t;h=2.3;u=lin(.15,h,t);sp=1500*u*u*u;k=1+.16*sin(t*26)*sm(.5,2,t)
    if t<h:c.set('leonardo',DRAMA,dict(z=.9*sm(.2,1.5,t),rz=sp,red=1-u,sq=k,s=mezcla(1,.72,u*u),mo=.9,Lx=-1.1,Rx=1.1,Lz=.5*u,Rz=.5*u,Ly=0,Ry=0,hrx=-15),e=0);c.set('perro',dict(vis=0))
    else:c.set('leonardo',dict(vis=0));v=t-h;c.set('perro',K(v,(0,{**SORPRESA,'sq':.7,'Lz':.4,'Rz':.4,'Lx':-.9,'Rx':.9}),(.12,{**RISA,'ld':.9,'ll':.2,'sq':1.05,'hrx':-4})),dict(z=.9*(1-lin(0,.35,v)**2),tail=40*sin(t*18)))
    c.ps['puff']=(t-h,(0,-.3,1.6),.8);c.ps['anillo']=(t,u);c.ps['estr']=(t-h,(0,0,1.8));c.shot((0,0,mezcla(2.6,1.9,sm(h-.2,h+.2,t))),mezcla(3.1,2.7,u),el=mezcla(-4,2,u),az=0)
@S('404','estudio','.1 n26 1.1','perro monalisa',mus='brainrot',fx=[('seis7',.3,'fin'),('punch',2.2,.25,.1)],sfx=[('ladrido',3.3,.8),('whoosh',1.1,.5)],props='pared',step=1)
def _(c):
    t=c.t;c.set('perro',b67x4(t,4.0),dict(z=.75+.1*sin(t*6),ms=1.2,mo=.45,mt=.8,ld=.95,rz=0));c.set('monalisa',CONFUSO,dict(x=1.5,y=1.6,rz=-20));a=360*sm(.9,3.7,t);c.pose['monalisa']['vis']=0 if 12<a<345 else 1;c.shot((0,0,2.15),mezcla(2.9,3.3,pulse(t,.9,2.8)),az=a,el=5,f=36)
@S('405','estudio','.1 n27 .15 m06 .2 n28 .2 p01 .5','monalisa perro',mus='romance2',fx=[('punch','m06',.25,.1),('punch','p01+.85',.35,.14)],sfx=[('bongo','p01>',.9),('brillo','p01+.8',.6)])
def _(c):
    t=c.t;g,h=c.T['m06'],c.T['n28'];q=c.T['p01']
    c.set('monalisa',K(t,(0,{**SERIO,'lv':-18,'hrx':12,'hrz':-14}),(.8,{**CONFUSO,'lv':-16,'hrz':-16}),(g,{**SORPRESA,'lv':-14,'hrz':-14,**PECHO})),dict(x=.72,y=.2,rz=-22 if t<h else -35));c.set('perro',K(t,(0,{'ld':1,'ms':.9}),(q,{**PICARO,'rz':0}),(q+.8,{**PICARO,'bs':1.3,'ld':.42,'hry':13,'Rx':.45,'Ry':-.75,'Rz':.15,'ms':1.3})),dict(x=-.75,tail=35*sin(t*16)))
    if t<h:c.shot((.45,0,2.6),2.15,az=10,el=-1)
    else:c.shot((-.7,0,1.95),mezcla(1.95,1.6,sm(q,c.dur,t)),az=-6,el=0)
@S('406','estudio','.1 n29 1.3','monalisa perro',mus='nada',fx=[('shake',1.05,2.4,8)],sfx=[('glup',.3,.9),('vomito',1.0,1),('salpica',1.3,.6)],props='vomito',step=1)
def _(c):
    t=c.t;v=1.0;f=pulse(t,.25,.7);c.set('monalisa',K(t,(0,ASCO),(.25,{**ASCO,'ld':1.2,'mw':-.4,'hs':1.2,'Lx':-.1,'Ly':-.5,'Lz':-.5}),(v,{'ld':.1,'ll':.5,'bt':-1,'bh':.8,'brx':16,'hrx':2,'Lx':-.5,'Ly':-.5,'Lz':-.5,'Rx':.5,'Ry':-.5,'Rz':-.5})),dict(x=.45,rz=-38,red=0),dict(mo=.95,mr=.5) if v<t<2.35 else {},temblor(t,1.2) if v<t<2.35 else {});c.set('perro',K(t,(0,PICARO),(v+.1,{**SORPRESA,'hrz':18,'lh':20})),dict(x=-1.15,y=.9));c.ps['vomito']=(t-v,1.35);c.shot((-.05,-.1,2.05),3.1,el=1,az=8)
@S('407','estudio','3.0 n30 .2 m07 .5','monalisa perro',mus='nada',fx=[('zoom','m07+1.1','m07>',1.,1.35),('punch','m07+.95',.3,.1),('texto',.9,2.6,'…')],sfx=[('grillos',.4,.35),('globo','m07-.1',.9),('telenovela','m07>-.15',1)])
def _(c):
    t=c.t;g=c.T['m07'];b=back((t-g+.1)/.5,2.6) if t>g-.1 else 0;c.set('monalisa',K(t,(0,{**SERIO,'ld':.75,'ms':-.2,'lh':0}),(1.5,{**SERIO,'lh':-25,'ld':.75}),(2.2,{**SERIO,'lh':0,'ld':.75}),(g-.1,{**DRAMA,'ld':1.2,'Lx':-.1,'Ly':-.75,'Lz':-.5}),(g+1.0,{**DRAMA,'Rx':.3,'Ry':-.45,'Rz':.45,'Lx':-.1,'Ly':-.78,'Lz':-.5,'hrx':-10,'hry':12})),dict(x=.5,belly=b,rz=-8),e=.3);c.set('perro',K(t,(0,{'ld':.95,'ms':0}),(g+.9,{**SORPRESA,'hrz':20})),dict(x=-.85,y=.25,rz=12),e=.3);c.shot((-.05,0,2.25),mezcla(2.9,2.6,sm(g,g+.5,t)),el=0)
# ============ ESCENA 5 ============
@S('501','estudio','.1 n31 .15 g01 .9','giovanni',mus='telenovela',fx=[('punch','g01',.2,.14),('punch','g01+.45',.2,.28),('punch','g01+.9',.3,.45),('flash',.45,.2),('novela',.3,'fin')],sfx=[('portazo',.4,1),('telenovela','g01',1),('telenovela','g01+.45',.9)],props='puffs puerta')
def _(c):
    t=c.t;g=c.T['g01'];z=back((t-.4)/.3);c.set('giovanni',K(t,(0,{}),(.4,{**DRAMA,'Lx':-1.1,'Rx':1.1,'Lz':.35,'Rz':.35,'rz':-20}),(1.0,{**SERIO,'bt':.8,**CADERA,'rz':35,'hrz':-30}),(g-.05,{**SORPRESA,**CARA,'ld':1.5,'bt':-1,'rz':0})),dict(vis=1 if t>.4 else 0,x=0,z=.6*(1-z),s=.6+.4*z,sway=10*sin(t*3)));c.ps['puff']=(t-.38,(0,-.2,1.5),.7);c.shot((0,0,2.7),mezcla(2.9,2.0,sm(g-.3,g,t)),el=-3,az=mezcla(-8,4,lin(0,c.dur,t)))
@S('502','estudio','.1 n32 .2 b01 .7','monalisa giovanni',mus='misterio',fx=[('zoom',1.6,2.35,1.,1.3),('punch','b01',.25,.12)],sfx=[('burbuja',1.2,.7),('bongo','b01+.45',.8)])
def _(c):
    t=c.t;g=c.T['b01'];c.set('monalisa',K(t,(0,DRAMA),(1.2,{**SORPRESA,'lv':-35,'hrx':22,'Lx':-.85,'Ly':-.45,'Lz':.0,'Rx':.85,'Ry':-.45,'Rz':.0})),dict(x=0,belly=1+.06*sin(t*14)*pulse(t,1.,1.),beye=back((t-1.3)/.3) if t>1.3 else 0));c.shot((0,-.2,mezcla(2.5,1.85,sm(.7,1.5,t))),mezcla(2.2,1.55,sm(.7,1.5,t)),el=0)
@S('503','estudio','.1 n33 .15 g02 .55','giovanni',mus='telenovela',fx=[('punch','g02+.35',.3,.15),('novela',0,'fin')],sfx=[('hit','g02>',.7)])
def _(c):
    t=c.t;g=c.T['g02'];c.set('giovanni',K(t,(0,{**CONFUSO}),(g-.05,{**SERIO,**PECHO,'bt':.7,'hrx':-6}),(g+.35,{**DRAMA,**PECHO,'brx':-6,'hry':10})),dict(rz=-10));c.shot((0,0,2.95),mezcla(2.0,1.6,lin(0,c.dur,t)),az=7,el=-3)
@S('504','estudio','.05 n34 .1 t01 .12 b02 .08 g03 .1 m08 .1 t02 .15','monalisa giovanni perro',mus='brainrot',fx=[('punch','t01',.2,.12),('punch','b02',.2,.15),('punch','g03',.2,.15),('punch','m08',.2,.15),('punch','t02',.25,.2),('seis7','t02','fin'),('confeti2d','t02','fin')],sfx=[('hit','t01',.8),('hit','b02',.7),('hit','g03',.7),('hit','m08',.7),('boom','t02',.9)],step=1)
def _(c):
    t=c.t;T=c.T;tt=t>=T['t02']-.05;L=b67(t,4.) if tt else {}
    c.set('monalisa',DRAMA,PECHO if not tt else {},L,dict(x=.05,belly=1,beye=1,y=-.1));c.set('giovanni',{**DRAMA},PECHO if not tt else {},L,dict(x=1.15,y=.3,rz=-8));c.set('perro',RISA,L,dict(x=-1.1,y=-.1,ld=.9))
    if t<T['b02']-.05 or tt:c.shot((0,0,2.25),3.75,el=1,az=3*sin(t*3),f=45)
    elif t<T['g03']-.05:c.shot((.05,-.3,1.65),1.3,el=0)
    elif t<T['m08']-.05:c.shot((1.15,.3,3.0),1.5,el=-3)
    else:c.shot((.05,0,2.95),1.5,el=-3)
@S('505','estudio','1.9','monalisa giovanni perro',mus='nada',fx=[('gray',0,1.9),('marco',0,1.9),('punch',0,.2,.05)],sfx=[('rayon',0,1),('grillos',.5,.6)])
def _(c):
    t=c.t;d=dict(lh=0,ld=1.1);P={**b67(.12,4.),'bry':0,'hry':0};c.set('monalisa',SERIO,P,d,dict(x=.05,belly=1,beye=1,y=-.1),e=.05);c.set('giovanni',SERIO,P,d,dict(x=1.15,y=.3),e=.05);c.set('perro',SERIO,P,d,dict(x=-1.1,y=-.1,ms=0),e=.05);c.shot((0,0,2.25),mezcla(3.75,3.55,lin(0,1.9,t)),el=1,f=45)
# ============ ESCENA 6 ============
@S('601','estudio','.2 n35 .25 n36 .2','mayra',mus='misterio',fx=[('zoom',2.2,'fin',1,1.12)],sfx=[('puerta',.9,.9),('tacon',2.6,.7),('tacon',3.1,.7),('tacon',3.6,.7)],props='puerta')
def _(c):
    t=c.t;a=sm(.7,2.6,t);w=sm(2.5,4.2,t);c.o('puerta',None,(0,0,math.radians(-105*a)));c.set('mayra',walk(t,2.) if 2.5<t<4.1 else {},{**SERIO,'bt':.6},K(t,(0,{}),(4.15,{**SERIO,'bt':.8,'ld':.55,'lh':-28,'hrz':-16,'Lx':-.5,'Lz':-.7}),(4.75,{**SERIO,'bt':.8,'ld':.55,'lh':28,'hrz':16,'Lx':-.5,'Lz':-.7}),tr=.3) if t>4.1 else {},dict(x=3.2-.9*w,y=5.4-2.9*w));c.shot((mezcla(3.1,2.3,w),mezcla(4.2,2.5,w),mezcla(2.3,2.75,w)),mezcla(3.3,2.2,w),el=-1,az=-6)
@S('602','estudio','.15 n37 1.5','mayra',mus='nada',fx=[('zoom',0,'fin',1.,1.3),('texto',2.0,3.3,'...')],sfx=[('viento',.1,.5),('latido',1.9,.8),('latido',2.7,.8)])
def _(c):
    t=c.t;c.set('mayra',{**SERIO,'bt':.7,'ld':.6-.12*sm(1.5,3,t),'ms':-.3},dict(x=0,lh=0),e=.3);c.shot((0,0,2.98),1.7,el=-2,az=3)
@S('603','estudio','2.7','mayra',mus='epica',fx=[('punch',.45,.25,.12),('flash',1.0,.08),('flash',1.35,.08),('flash',1.7,.08),('flash',2.05,.08),('flash',2.4,.08),('shake',1.0,2.7,16),('onoma',1.0,2.7)],sfx=[('brillo',.4,.9),('clic',.75,.9),('pium',1.0,1),('pium',1.35,1),('pium',1.7,1),('pium',2.05,1),('pium',2.4,1)],props='balas',step=1)
def _(c):
    t=c.t;k=((t-1.0)%.35)/.35 if t>1 else 1;r=(1-k)**2*.22 if t>1 else 0;c.set('mayra',K(t,(0,{**SERIO,'bt':.8,'Rx':.5,'Ry':.1,'Rz':-.8}),(.4,{**PICARO,'bt':1,'prop':1,'Rx':.35,'Ry':-.7,'Rz':.25,'Rp':1,'Lx':-.5,'Lz':-.7}),(.85,{**ENOJO,'ms':1,'prop':1,'Rx':.25,'Ry':-1.05,'Rz':-.15,'Rp':1,'Lx':.1,'Ly':-.85,'Lz':-.3,'brx':6})),dict(x=-.1));d=c.pose['mayra'];d['prop']=1 if t>.4 else 0;d['Ry']+=r*1.5;d['Rz']+=r;d['brx']=d.get('brx',0)-45*r;c.ps['balas']=(t-1.0,(.3,-1.6,2.0));c.shot((.05,0,2.55),2.6,az=mezcla(-16,10,lin(0,2.7,t)),el=-3,f=40)
@S('604','estudio','4.2','monalisa giovanni perro leonardo',mus='epica',fx=[('camlenta',0,4.2),('flash',1.3,.1),('flash',2.3,.1),('flash',3.2,.1)],sfx=[('grito_lento',.2,.8),('plop',1.3,1),('plop',2.3,1),('plop',3.2,1)],props='balas2 puffs')
def _(c):
    t=c.t;u=t*.42;c.pose={}
    for n,x,y,s in(('monalisa',.1,-.2,0),('giovanni',1.15,.5,.4),('perro',-1.1,-.1,.8)):
        a=u+s;r=run(a,2.6);z=.35*max(0,sin(a*pi*2.6));c.set(n,DRAMA,r,dict(x=x+.15*sin(a*3),y=y+1.0-.5*lin(0,4,t),z=z,mo=.85+.1*sin(t*5),mr=.3,ld=1.35,hrz=14*sin(a*4),sway=-12*sin(a*5),belly=1 if n=='monalisa' else 0,beye=1,bo=.8,rz=8*sin(a*2)),e=.2)
    c.set('leonardo',dict(vis=0));c.ps['balas2']=t;c.shot((0,.5,2.15),mezcla(4.0,3.4,lin(0,4.2,t)),el=-4,az=mezcla(-10,10,lin(0,4.2,t)),f=40)
@S('605','estudio','.9 n38 .9','monalisa giovanni perro',mus='triste',fx=[('shake',.3,.9,14)],sfx=[('golpe',.38,1),('golpe',.55,1),('golpe',.72,1),('angel',1.3,.8)],props='fantasmas puffs',step=1)
def _(c):
    t=c.t
    for i,(n,x,y,l,a) in enumerate([('monalisa',-1.5,1.0,1,.0),('giovanni',2.1,2.6,-1,.17),('perro',-1.0,-.9,1,.34)]):c.set(n,K(t,(0,DRAMA),(a+.3,MUERTO)),dict(Lx=-.9,Rx=.9,Lz=.1,Rz=.1),caer(t,a,l,.5),dict(x=x,y=y,belly=1 if n=='monalisa' else 0,beye=0),e=0)
    for i in range(3):u=t-1.1-.2*i;c.o(f'f{i}',((-.1,.75,-.85)[i]+.12*sin(t*3+i),(.3,1.8,-1.1)[i],.3+1.5*max(0,u)),(0,.12*sin(t*4+i),.3*sin(t*2+i)),max(.01,min(.9,u*2.2)),u>0)
    c.shot((.5,.7,mezcla(.9,1.3,sm(1,2.4,t))),4.9,el=34,f=42)
@S('606','vacio','.15 n39 1.0','',mus='nada',fx=[('fin',0,'fin')],sfx=[('campana',.1,.7)])
def _(c):c.shot((0,0,2),3)
# ============ ESCENA 7 ============
@S('701','vacio','.1 n40 .75','',mus='nada',fx=[('finroto',0,'fin'),('shake',.9,'fin',16)],sfx=[('moto',.35,1),('grieta',1.1,.9)])
def _(c):c.shot((0,0,2),3)
@S('702','carcel','.15 n41 .25 k01 .6','krampus',mus='navidad',fx=[('flash',0,.25),('punch','k01',.3,.15),('texto','k01','k01>+.4','¡FELIZ NAVIDAD!'),('shake','k01','k01>',8)],sfx=[('explosion',0,1),('moto',0,.7),('cascabel','.3',.7),('derrape',.85,.7)],props='moto confeti puffs',step=1)
def _(c):
    t=c.t;g=c.T['k01'];x=back(t/.9,1.1);px=mezcla(-7,0,min(1,x));w=max(0,1-t/1.0);z=1.6*sin(pi*lin(0,.8,t));rz=-38*sm(.6,1.0,t);c.o('moto',(px,0,z),(0,-.5*sin(pi*lin(0,1.,t)),math.radians(rz)));a=math.radians(rz)
    c.set('krampus',K(t,(0,{**RISA,'ld':.8}),(g-.1,{**RISA,'ld':.8,'bs':.8,'mt':1,'Lx':-.95,'Ly':-.3,'Lz':.75,'Lp':1,'hrx':-10})),dict(x=px-.35*cos(a),y=-.35*sin(a),z=z+.05,rz=0 if t>1 else 40*(1-t),bz=-.02,Rx=.6,Ry=-.6,Rz=-.5,Rp=1,FLx=-.35,FLz=.45,FRx=.35,FRz=.45,FLy=-.35,FRy=-.35));c.ps['conf']=t;c.ps['puff']=(t-.02,(0,1,1.5),.7);c.shot((-.1,0,mezcla(2.3,2.75,sm(g-.2,g+.1,t))),mezcla(4.2,2.7,sm(g-.2,g+.1,t)),el=-2,az=mezcla(-10,6,lin(0,c.dur,t)),f=42)
@S('703','carcel','.1 n42 .5','cr7 maduro krampus',mus='brainrot',fx=[('punch',1.35,.25,.1),('lines',1.1,1.7)],sfx=[('balon',.2,.6),('balon',.75,.6),('moto',.7,.8),('whoosh',1.35,.9),('risa',1.6,.5)],props='moto balon',step=1)
def _(c):
    t=c.t;h=1.35;kx=mezcla(-6,6.5,lin(.85,1.85,t));c.o('moto',(kx,-1.0,.05*abs(sin(t*40))),(0,0,0));c.set('krampus',{**RISA,'ld':.8},dict(x=kx-.35,y=-1.0,rz=60,FLx=.1,FLz=.45,FRz=.45,Rx=.6,Ry=-.7,Rz=-.3,Lx=-.5,Ly=-.9,Lz=-.1 if t<h else .8,brx=6,vis=1 if .8<t<1.95 else 0))
    b=abs(sin(t*pi*1.8));p=(-.8,-.75,.5+1.1*b) if t<h else (kx-.75,-1.2,3.2 if t>h+.1 else 2.3);c.o('balon',p,(t*7,t*3,0),1,t<1.95);c.set('cr7',K(t,(0,{'ms':1.2,'lv':-10,'hrx':8}),(h+.05,{**SORPRESA,**CARA})),dict(x=-.8,FRy=-.35*(1-b) if t<h else 0,FRz=.35*(1-b) if t<h else 0,rz=0,hrz=30*sm(h,h+.25,t)));c.set('maduro',K(t,(0,{**SERIO,'Lx':-.1,'Ly':-.62,'Lz':-.45,'Rx':.12,'Ry':-.66,'Rz':-.42}),(h+.05,{**SORPRESA,'hrz':25})),dict(x=.95,y=.5,rz=-8));c.shot((0,0,2.2),3.9,el=1,f=42,az=3)
@S('704','carcel','.1 r01 .1 r02 .35','cr7 maduro',mus='brainrot',fx=[('punch','r01+1.0',.25,.15),('shake','r01+1.0','r01+1.6',18),('texto','r01+.2','r01>','¡SIUUUU!'),('punch','r02',.25,.12)],sfx=[('whoosh',.2,.7),('boom','r01+1.0',.9),('estadio','r01+.9',.7)],props='puffs',step=1)
def _(c):
    t=c.t;g=c.T['r01'];l=g+1.0;u=lin(g+.1,l,t);z=2.0*4*u*(1-u) if u<1 else 0;q=c.T['r02'];ab={'Lx':-.95,'Ly':.25,'Lz':-.75,'Rx':.95,'Ry':.25,'Rz':-.75}
    c.set('cr7',K(t,(0,{'sq':.8,'bz':-.1,**ENOJO,'ms':.3}),(g+.1,{'Lx':-.9,'Rx':.9,'Lz':.7,'Rz':.7,'ms':1}),(l-.1,{**ab,'bt':.7,'ms':.6,'brx':-7,'FLx':-.22,'FRx':.22}),(q-.05,{**LLANTO,**CARA,'ld':.9})),dict(x=-.3,z=z,rz=360*sm(.15,.95,u),red=.0));d=c.pose['cr7'];d['sq']=d.get('sq',1)*(1-.25*pulse(t,l,.3));c.set('maduro',K(t,(0,{**CONFUSO}),(g+.3,{**SORPRESA,'lv':15}),(q,{**SERIO,'lh':-25,'hrz':-20})),dict(x=1.15,y=1.2));c.ps['puff']=(t-l,(-.3,-.1,.1),.7);hh=sm(q-.15,q,t);c.shot((mezcla(-.05,-.3,hh),0,mezcla(2.2+.35*z,3.0,hh)),mezcla(4.0,1.9,hh),el=mezcla(-5,-1,hh),f=42)
@S('705','carcel','.15 u01 .5','maduro cr7 krampus',mus='himno',fx=[('zoom',.2,'fin',1.,1.15),('punch','u01+1.2',.3,.08)],sfx=[('redoble','u01>',.9)])
def _(c):
    t=c.t;g=c.T['u01'];q=sin((t-g)*7);c.set('maduro',K(t,(0,{**SERIO,'bt':.6}),(g,{**ENOJO,'Rx':.55,'Ry':-.75,'Rz':.3,'Rp':2,'Lx':-.5,'Lz':-.7,'hrx':-6}),(g+1.15,{**DRAMA,'bt':.5,'Rx':.75,'Ry':-.55,'Rz':.45,'Lx':-.75,'Ly':-.55,'Lz':.45,'hrx':-9})),dict(x=.1,rz=10));c.pose['maduro']['Rz']+=.12*q;c.set('cr7',LLANTO,dict(x=-1.25,y=1.2,rz=20,hrz=25));c.shot((.05,0,2.98),2.1,el=-4,az=-6)
@S('706','carcel','.55 k02 .4','krampus maduro',mus='navidad',fx=[('punch','k02+.75',.25,.08),('punch','k02+3.0',.35,.16),('shake','k02+3.0','k02>',7)],sfx=[('risa',0,1),('cascabel','k02+2.9',.8)],props='moto corona')
def _(c):
    t=c.t;g=c.T['k02'];c.set('krampus',K(t,(0,{**RISA,'mo':.7}),(g,{**PICARO,'Rx':.45,'Ry':-.95,'Rz':-.1,'Ru':1}),(g+1.0,{**PICARO,**PECHO,'Rp':2,'hry':-9}),(g+3.0,{'ms':1.3,'bs':1,'mt':.5,'Lx':-.75,'Ly':-.5,'Lz':.35,'Rx':.75,'Ry':-.5,'Rz':.35,'hrx':-9})),dict(x=0,bz=.04*sin(t*26) if t<.55 else 0,rz=6));c.o('moto',(.3,1.6,0),(0,0,-.3));c.o('corona',(-.02,.02,mezcla(6,3.72,back((t-g-2.9)/.3,1.)) if t>g+2.9 else 9),(0,.1,0));c.shot((0,0,2.95),mezcla(2.5,2.1,lin(0,c.dur,t)),el=-3,az=mezcla(8,-6,lin(0,c.dur,t)))
@S('707','carcel','3.2','flan maduro cr7 krampus',mus='misterio',fx=[('punch',2.5,.25,.08)],sfx=[('reja',.2,1),('plof',1.2,.7),('plof',1.75,.7),('plof',2.3,.7),('grillos',2.5,.6)],props='')
def _(c):
    t=c.t;a=sm(.15,1.0,t);w=sm(1.0,2.6,t);c.o('reja',(1.5+1.75*a,2.5,0),None);b=abs(sin(t*pi*1.8))*(1<t<2.6);c.set('flan',walk(t,1.8,.8) if 1<t<2.6 else {},dict(x=mezcla(2.4,1.0,w),y=mezcla(3.5,.4,w),sq=1+.1*sin(t*11)*(.3+w*(1-w)*3),sway=9*sin(t*9)*(.3+b),ld=.75,ms=.5,Lz=-.7,Rz=-.7,rz=-10))
    for n,x,y,l in(('maduro',-.15,1.0,26),('cr7',-1.25,.6,28)):c.set(n,K(t,(0,{**CONFUSO,'hrz':22}),(1.2,{**SORPRESA,'hrz':22,'mo':.2}),(2.6,{**SERIO,'ld':1.05,'hrz':20})),dict(x=x,y=y,lh=l))
    c.set('krampus',dict(vis=0));c.shot((mezcla(.9,.15,w),0,2.0),mezcla(3.5,3.9,w),el=1,f=42,az=mezcla(-6,2,w))
@S('708','carcel','.1 f01 .45','flan',mus='misterio',fx=[('zoom','f01+1.6','f01>',1,1.18),('punch','f01+2.1',.3,.08)],sfx=[('gelatina',.1,.5),('bongo','f01>+.05',.9)])
def _(c):
    t=c.t;g=c.T['f01'];c.set('flan',K(t,(0,{'ms':.6}),(g,{'bh':.9,'ld':1.1,'Lx':-.75,'Ly':-.5,'Lz':.1,'Rx':.75,'Ry':-.5,'Rz':.1}),(g+1.5,{'bs':.9,'bh':.5,'ld':1.15,'hry':7,'Lx':-.7,'Ly':-.6,'Lz':-.3,'Rx':.6,'Ry':-.8,'Rz':.2,'Rp':2})),dict(x=0,sway=7*sin(t*10)*(.4+.6*pulse(t,g,2.8)),sq=1+.03*sin(t*12)));c.shot((0,0,1.35),2.3,el=1,az=-6)
@S('709','carcel','.15 u02 .2 r03 .5','maduro cr7',mus='himno',fx=[('punch','u02+1.0',.25,.06),('punch','r03+.7',.3,.1)],sfx=[('pop','r03',.5)])
def _(c):
    t=c.t;g,h=c.T['u02'],c.T['r03'];c.set('maduro',K(t,(0,CONFUSO),(g,{**SERIO,'Rx':.5,'Ry':-.9,'Rz':.1,'hrz':-10}),(g+1.1,{**CONFUSO,'bh':.9,'Lx':-.85,'Ly':-.5,'Lz':.1,'Rx':.85,'Ry':-.5,'Rz':.1,'Lu':.8,'Ru':.8}),(h,{**SERIO,'hrz':-25,'lh':-25})),dict(x=.6,y=.2));c.set('cr7',K(t,(0,{**CONFUSO}),(h,{**SORPRESA,'mo':0,'Rx':.6,'Ry':-.7,'Rz':.3,'Rp':2}),(h+.7,{**DRAMA,'bh':1.2,'ld':1.2,'Lx':-.5,'Ly':-.8,'Lz':-.1,'Rx':.3,'Ry':-.8,'Rz':-.1,'hry':-10})),dict(x=-.85,y=0))
    k=sm(h-.15,h,t);c.shot((mezcla(.5,-.75,k),0,2.95),mezcla(2.15,1.9,k),el=-2,az=mezcla(-5,6,k))
@S('710','carcel','1.9','flan',mus='arpa',fx=[('punch',.55,.3,.15),('texto',.7,1.8,'¡EMPANADA!')],sfx=[('bolsillo',.15,.8),('angel',.55,1)],props='rayos')
def _(c):
    t=c.t;c.set('flan',K(t,(0,{'Rx':.45,'Ry':-.3,'Rz':-.75,'lv':-25,'ms':.4,'ld':.7}),(.5,{'prop':1,'Rx':.55,'Ry':-.75,'Rz':.35,'ms':1.2,'bh':1,'ld':1.15,'lv':10,'lh':18,'mo':.4})),dict(sway=10*sin(t*12)*pulse(t,.5,1.2),prop=1 if t>.5 else 0));c.shot((.12,0,1.4),mezcla(2.4,2.0,sm(.4,.6,t)),el=0,az=5)
@S('711','carcel','5.6','krampus cr7 maduro flan',mus='brainrot67',fx=[('seis7',1.8,5.4),('flashbeat',1.8,5.4),('punch',1.8,.25,.12)],sfx=[('cascabel',0,.8),('estadio',1.8,.5)],props='confeti moto luces',step=1)
def _(c):
    t=c.t;h=1.8;L=b67(t,4.0);c.set('krampus',fiesta(t,0) if t<h else L,RISA,dict(x=0,y=-.2,ld=.9,rz=360*sm(.7,1.2,t)))
    for n,x,y in(('cr7',-1.35,.5),('maduro',1.3,.6)):c.set(n,K(t,(0,CONFUSO),(.9,PICARO),(h,RISA)),L if t>h else dict(bry=6*sin(t*9)*lin(.8,1.5,t)),dict(x=x,y=y))
    c.set('flan',dict(ms=1.1),L if t>h else {},dict(x=-.75,y=-1.35,sway=10*sin(t*12.5),s=.85));c.ps['conf']=t-h;c.o('moto',(1.2,2.0,0),(0,0,.4));c.shot((0,0,mezcla(2.5,2.1,sm(h-.3,h,t))),mezcla(2.8,4.4,sm(h-.3,h,t)),el=mezcla(-3,5,sm(h,5,t)),az=0 if t<h else 16*sin((t-h)*1.6),f=40,roll=4*sin(t*12.566) if t>h else 0)
@S('712','carcel','1.1 m09 .65','monalisa',mus='nada',fx=[('zoom',0,.5,1.,1.25),('punch','m09',.25,.1)],sfx=[('rayon',0,.9),('whoosh',.05,.6),('ladrido','m09>+.15',1)])
def _(c):
    t=c.t;g=c.T['m09'];c.set('monalisa',K(t,(0,{**SERIO,'ld':.8}),(g,{**DRAMA,'ld':1.2,'bh':.9,'bs':.3,'Lx':-.6,'Ly':-.6,'Lz':-.1,'Rx':.6,'Ry':-.6,'Rz':-.1,'Lu':.8,'Ru':.8}),(c.F['m09']+.18,{**SORPRESA,'hrz':-30,'lh':-25,'mo':.1})),dict(x=-3.0,y=1.9,rz=14),e=.4);c.shot((-2.95,1.9,2.85),mezcla(2.6,1.9,sm(0,.5,t)),az=8,el=1)
@S('713','carcel','.3 o01 .5','policia',mus='sirena',fx=[('policial',0,'fin'),('punch','o01',.25,.15),('punch','o01+.62',.25,.15),('shake','o01','o01>',8)],sfx=[('sirena',0,.7),('silbato_poli',.05,.8),('hit','o01',.7)],props='',step=1)
def _(c):
    t=c.t;g=c.T['o01'];z=back(t/.25);c.set('policia',K(t,(0,{**ENOJO}),(g-.05,{**ENOJO,'Rx':.3,'Ry':-1.1,'Rz':.05,'brx':6}),(g+.62,{**ENOJO,'bt':1.3,'Lx':-.35,'Ly':-1.0,'Lz':-.25,'Lu':1,'Rx':.55,'Ry':-.6,'Rz':.35,'Rp':2,'brx':10})),dict(x=0,z=-3*(1-z)));c.shot((0,0,2.8),2.5,el=-5,f=42,az=4)
@S('714','carcel','2.1','krampus cr7 maduro flan monalisa policia',mus='nada',fx=[('zoom',.2,2.1,1,1.12)],sfx=[('grillos',.1,.9),('gelatina',1.2,.5)],props='')
def _(c):
    t=c.t;k=1 if t>1.1 else 0
    for n,x,y,s in(('maduro',1.45,1.0,1),('cr7',-1.45,1.0,1),('krampus',.45,.6,1),('policia',-.5,.5,1),('monalisa',-1.35,-.6,.95),('flan',1.05,-.7,.9)):c.set(n,SERIO,b67(.12,4) if n in('krampus','cr7','maduro','flan') else CRUZ if n=='monalisa' else {},dict(x=x,y=y,s=s,bry=0,hry=0,ld=.95,bh=.4*k,lh=0,ms=-.1,sway=6*sin(t*11)*(n=='flan')),e=.1)
    c.shot((0,0,2.2),4.5,el=3,f=42)
@S('715','negro','4.3','',mus='final',fx=[('negro',0,.7),('flash',.7,.5),('shake',.7,2.0,30),('texto',3.0,4.3,'FIN DEL MULTIVERSO'),('fundido',3.95,4.3)],sfx=[('explosion',.7,1),('boom',.7,1),('ladrido',3.3,.8)],props='confeti',step=1)
def _(c):
    t=c.t-.7;k=back(t/.35,2.5) if t>0 else 0;c.o('n67',(0,0,2.5+.08*sin(t*12.566)),(0,.06*sin(t*6.28),math.radians(14*sin(t*3.14))),max(.001,k*(1+.05*abs(sin(t*6.28)))));c.ps['conf']=t;c.shot((0,0,2.5),4.3,el=-2,az=6*sin(t*1.5),f=42)
PLANOS=[p for p in PLANOS if p.f is not None];T0=0
for p in PLANOS:p.t0=T0;p.f0=round(T0*30);T0+=p.dur
for p in PLANOS:p.step=999 if p.set=='vacio' else 2   # render rapido: 15 poses por segundo + interpolacion
TOTAL=T0
if __name__=='__main__':
    for p in PLANOS:print(p.id,round(p.t0,2),round(p.dur,2),p.step)
    print('TOTAL',TOTAL,'cuadros 3D',sum(math.ceil(p.n/p.step) for p in PLANOS))
