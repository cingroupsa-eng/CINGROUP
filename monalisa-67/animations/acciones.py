"""Biblioteca de acciones reutilizables (sin bpy: pura matematica t -> pose)."""
import math
from math import sin,cos,pi
DEF=dict(monalisa=dict(ms=.55),madre=dict(ms=-.5,ld=.6,bt=.35),liso=dict(ms=.8,ld=.62),giovanni=dict(ms=.1),mayra=dict(ms=-.15,ld=.66,bt=.5),cr7=dict(ms=.7),maduro=dict(ms=-.2,ld=.66),conejo=dict(ms=.6),
 perro=dict(ms=.7,Lx=-.5,Rx=.5,Lz=-.75,Rz=-.75),elefante=dict(ms=.7,ld=.72),krampus=dict(ms=.9,mk=.3),flan=dict(ms=.8,Lz=-.7,Rz=-.7))
B0=dict(sq=1,s=1,ld=.82,ll=.15,eb=1,hs=1.12,ms=.35,Lx=-.62,Ly=-.1,Lz=-1.0,Rx=.62,Ry=-.1,Rz=-1.0,vis=1)
def sm(a,b,t):x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)
def lin(a,b,t):return max(0,min(1,(t-a)/(b-a)))
def back(x,o=1.9):x=max(0,min(1,x))-1;return x*x*((o+1)*x+o)+1
def pulse(t,a,d=.3):return 0 if t<a or t>a+d else sin(pi*(t-a)/d)
def K(t,*ks,tr=.2,o=1.9,d=None):
    """pose a pose con rebote: cada pose se sostiene y salta a la siguiente en `tr` s"""
    d={**B0,**(d or {})};cur=dict(ks[0][1])
    for a,p in ks[1:]:
        if t<a:break
        x=back((t-a)/tr,o);keys=set(cur)|set(p);cur={k:(p.get(k,d.get(k,0)) if k in('Lp','Rp','vis','prop') else cur.get(k,d.get(k,0))+(p.get(k,d.get(k,0))-cur.get(k,d.get(k,0)))*x) for k in keys}
    return cur
def parpadeo(t,s):
    k=(t+s*1.37)%(2.6+.5*sin(s*3));return 1-max(0,1-abs(k-.1)/.09)
def idle(t,s=0,e=1):
    """capa aditiva: respiracion, peso, micro-mirada"""
    a=t*2*pi
    return dict(bz=.012*sin(a*.45+s)*e,bry=1.2*sin(a*.23+s*2)*e,brz=1.5*sin(a*.19+s)*e,hry=2*sin(a*.27+s*1.7)*e,hrz=2.5*sin(a*.21+s*.9)*e,hrx=1.2*sin(a*.4+s)*e,Lz=.03*sin(a*.45+s+.6)*e,Rz=.03*sin(a*.45+s+1)*e,lh=3*sin(a*.33+s)*e,ear=6*max(0,sin(a*.8+s))**6,ear2=6*max(0,sin(a*.8+s+.5))**6,tail=5*sin(a*.6),trunk=.05*sin(a*.5),trunk2=5*sin(a*.35))
def walk(t,f=1.7,am=1):
    a=t*2*pi*f/2;st=.42*am;return dict(FLy=-st*cos(a),FLz=max(0,sin(a))*.22*am,FRy=st*cos(a),FRz=max(0,-sin(a))*.22*am,bz=.06*am*abs(sin(a)),bry=4*am*sin(a),brz=7*am*cos(a),Ly=-.1+.4*am*cos(a),Ry=-.1-.4*am*cos(a),Lz=-.95,Rz=-.95,Lx=-.6,Rx=.6,hry=-3*am*sin(a),sway=-5*sin(a-.6))
def run(t,f=3,am=1):
    d=walk(t,f,1.25*am);a=t*pi*f;d.update(brx=16,hrx=-12,bz=.16*abs(sin(a)),Lx=-.75,Rx=.75,Lz=-.25+.25*sin(a),Rz=-.25-.25*sin(a),Ly=-.6+.3*cos(a),Ry=-.6-.3*cos(a),FLz=max(0,sin(a))*.42,FRz=max(0,-sin(a))*.42,sway2=-14);return d
def b67(t,f=2.,am=1):
    """el gesto 67: palmas arriba subiendo y bajando alternadas"""
    a=t*2*pi*f/2;q=sin(a);q=math.copysign(abs(q)**.6,q);return dict(Lx=-.58,Rx=.58,Ly=-.78,Ry=-.78,Lz=-.38+.27*q*am,Rz=-.38-.27*q*am,Lu=1,Ru=1,bz=-.07+.07*abs(q),bry=5*q*am,hry=-7*q*am,hrz=5*q,sq=1+.03*abs(q),sway=-6*sin(a-.7),ear=12*q,ear2=-12*q,tail=30*q)
def b67x4(t,f=2.):
    d=b67(t,f);q=d['hry']/-7;d.update(FLy=-.8,FRy=-.8,FLz=.42-.25*q,FRz=.42+.25*q,brx=-22,hrx=18);return d
def baile_ele(t):
    """bailecito original: cadera, trompa-helice y giro"""
    a=t*2*pi*1.15;return dict(bx=.16*sin(a),bry=-13*sin(a),hry=10*sin(a),bz=-.1+.12*abs(sin(a)),Lx=-.8,Rx=.8,Lz=.1+.45*sin(a),Rz=.1-.45*sin(a),Ly=-.3,Ry=-.3,FLz=.18*max(0,sin(a)),FRz=.18*max(0,-sin(a)),sq=1+.05*sin(2*a),trunk=.5+.5*sin(2*a),trunk2=45*sin(a),ear=18*sin(a),ear2=-18*sin(a),ms=1,ld=.5)
def fiesta(t,s=0):
    a=t*2*pi*1.1+s;return dict(bz=-.06+.16*abs(sin(a)),bry=9*sin(a),Lx=-.6,Rx=.6,Lz=.45+.3*sin(a),Rz=.45-.3*sin(a),Ly=-.35,Ry=-.35,hry=-10*sin(a),sq=1+.05*cos(2*a),FLz=.15*max(0,sin(a)),FRz=.15*max(0,-sin(a)),sway=-9*sin(a-.6))
def temblor(t,a=1):return dict(hrz=2.2*a*sin(t*71),hry=1.8*a*sin(t*57),bx=.012*a*sin(t*83),ms=.0)
def caer(t,a,lado=1,z=.42):
    """caida caricaturesca con rebote"""
    x=lin(a,a+.38,t)**2;b=abs(sin((t-a-.38)*9))*math.exp(-(t-a-.38)*6)*.25 if t>a+.38 else 0;return dict(ry=lado*(88*x-8*b*3),z=z*x+b,rz=0)
# --- estados emocionales ---
ENOJO=dict(bt=1.1,bh=-.3,ld=.8,la=.9,ll=.35,ms=-.75)
SORPRESA=dict(bh=1.3,bt=-.35,ld=1.4,ll=0,ms=-.1,mo=.35,mr=.5,eb=1.08)
PICARO=dict(bs=.8,ld=.55,ll=.3,ms=1.1,mk=.5)
RISA=dict(ld=.12,ll=.75,ms=1.3,mo=.55,mw=.5,bh=.5,hrx=-10)
CONFUSO=dict(bs=1,bt=-.2,hry=13,ms=-.3,mk=.5,ld=.95)
VERGUENZA=dict(bt=-1,bh=.6,ld=.9,lv=-12,ms=.1,mw=-.3,hrx=6)
LLANTO=dict(bt=-1.3,bh=.4,ld=.35,ll=.5,ms=-1.2)
ASCO=dict(bt=.5,ld=.45,ll=.65,ms=-1.1,mk=.5,mw=.3)
DRAMA=dict(bt=-1,bh=1,ld=1.35,ms=-.5)
MUERTO=dict(dead=1,mo=.35,ms=-.6,mt=1,mr=.2,bt=-.4)
SERIO=dict(ms=-.15,ld=.62,bh=0,bt=.1)
CRUZ=dict(Lx=-.02,Ly=-.52,Lz=-.74,Rx=.14,Ry=-.6,Rz=-.69)   # manos de La Gioconda
CADERA=dict(Lx=-.5,Ly=-.12,Lz=-.7,Rx=.5,Ry=-.12,Rz=-.7)
SENALA=dict(Rx=.3,Ry=-1.05,Rz=-.12,Rp=2)
PECHO=dict(Rx=.05,Ry=-.5,Rz=-.35)
CARA=dict(Lx=-.5,Ly=-.45,Lz=.42,Rx=.5,Ry=-.45,Rz=.42)
PUNOS=dict(Lx=-.7,Ly=-.45,Lz=-.45,Rx=.7,Ry=-.45,Rz=-.45,Lp=1,Rp=1)
