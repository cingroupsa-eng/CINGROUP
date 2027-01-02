"""Decorados y utileria. Cada set devuelve dict de objetos dinamicos."""
import random
from scripts.motor import *
import scripts.escena as E
R_=os_=None
import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));TX=ROOT+'/textures/'
def procedural(kind,a,b,sc,rough=.6,mortar='#555555',w=.5,h=.25):
    m=mat(a,rough,name=f'{kind}{a}{b}{sc}');nt=m.node_tree;bs=nt.nodes['Principled BSDF']
    if nt.nodes.get('P'):return m
    L=lambda h:[((int(h[i:i+2],16)/255)+.055)**2.4/1.055**2.4 for i in(1,3,5)]+[1]
    tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.name='P';nt.links.new(tc.outputs['Object'],mp.inputs[0])
    if kind=='checker':t=nt.nodes.new('ShaderNodeTexChecker');t.inputs['Scale'].default_value=sc;t.inputs[1].default_value=L(a);t.inputs[2].default_value=L(b);nt.links.new(mp.outputs[0],t.inputs[0])
    else:
        t=nt.nodes.new('ShaderNodeTexBrick');t.inputs['Scale'].default_value=sc;t.inputs['Color1'].default_value=L(a);t.inputs['Color2'].default_value=L(b);t.inputs['Mortar'].default_value=L(mortar);t.inputs['Mortar Size'].default_value=.018;t.inputs['Brick Width'].default_value=w;t.inputs['Row Height'].default_value=h
        mp.inputs['Rotation'].default_value=(math.pi/2,0,0) if kind=='brick' else (0,0,math.pi/2);nt.links.new(mp.outputs[0],t.inputs[0])
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs[0].default_value=.5;bp.invert=True;nt.links.new(t.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs[0],bs.inputs['Normal'])
    nt.links.new(t.outputs[0],bs.inputs['Base Color']);return m
def plane(loc,sx,sy,m,rot=(0,0,0)):return mesh([(-sx/2,-sy/2,0),(sx/2,-sy/2,0),(sx/2,sy/2,0),(-sx/2,sy/2,0)],[(0,1,2,3)],m,None,loc,rot,False)
def col(x,y,h=5,r=.3,m=None,z=0):
    m=m or mat('#efe3cc',.6,bump=.15,bscale=8);lathe([(0,r*1.5,r*1.5),(.12,r*1.5,r*1.5),(.2,r*1.15,r*1.15),(.4,r,r),(h-.5,r*.86,r*.86),(h-.3,r,r),(h-.15,r*1.4,r*1.4),(h,r*1.5,r*1.5)],m,None,loc=(x,y,z))
def cipres(x,y,z,h):lathe([(0,.05,.05),(h*.08,h*.13,h*.13),(h*.4,h*.15,h*.15),(h*.8,h*.07,h*.07),(h,.01,.01)],mat('#2f5230',.9,bump=.8,bscale=6),None,24,loc=(x,y,z))
def nube(x,y,z,s,m=None):
    m=m or mat('#fff6ee',.9,emis=.25);return [ell((x+a*s,y,z+b*s),(c*s,c*s*.7,c*s*.7),m) for a,b,c in((0,0,1),(.9,-.1,.7),(-.9,-.15,.65),(.4,.4,.7),(-.4,.35,.6))]
def terraza():
    E.mundo('#5fa3dc','#ffd9a0',1.15);E.luces((0,0,2.3),1000,170,1100,'#ffd9a8','#a9c8ff','#ffe3b0')
    plane((0,2,0),14,11,procedural('checker','#d9b98c','#8a4f36',1.1,.35))
    st=mat('#ead9ba',.65,bump=.2,bscale=8);box((0,4.1,1.35),(14,.4,.22),st);box((0,4.1,.1),(14,.45,.2),st)
    for i in range(23):lathe([(0,.1,.1),(.2,.14,.14),(.45,.17,.17),(.8,.07,.07),(1.05,.12,.12)],st,None,16,loc=(-5.5+i*.5,4.1,.2))
    for x in(-3.1,3.1):col(x,3.6,7,.34,st)
    g=[mat(c,.9,bump=.4,bscale=2) for c in('#7f9a52','#94a866','#8fb0a0','#9dbccb')]
    for i,(x,y,z,r,k) in enumerate([(-9,16,-5,8,0),(7,20,-5,9,1),(-2,34,-7,13,1),(-20,45,-4,15,2),(18,50,-4,17,2),(0,70,-2,18,3),(-30,75,4,18,3),(28,80,3,20,3)]):ell((x,y,z),(r,r*.7,r*.75),g[k])
    w=mat('#86c3d6',.05,coat=1);ell((1,11,-1.2),(9,5,.5),w)
    for x,y,z,h in[(-4.2,9,-1,4),(-5.4,10,-1,5),(4.6,10,-1,4.5),(6,12,0,5),(5.4,16,1,4)]:cipres(x,y,z,h)
    nube(-7,40,17,3);nube(6,45,20,3.5);nube(1,50,25,3);sol=ell((-1,60,13),3,mat('#fff1c0',emis=5));return dict(sol=sol)
def estudio():
    E.mundo('#3b2f45','#6a4a3a',.45);E.luces((0,0,2.3),950,130,1000,'#ffd2a0','#8fa8ff','#ffcf90')
    plane((0,2,0),14,12,procedural('wood','#8a5632','#6d4024',.8,.45,'#2a160c',1.6,.28));pl=mat('#c49a6c',.85,bump=.25,bscale=3);box((0,4.6,4),(14,.2,8),pl)
    wd=mat('#5a3219',.5,bump=.3,bscale=6);box((0,4.45,.25),(14,.12,.5),wd);[box((x,4.4,4),(.25,.2,8),wd) for x in(-4.2,-1.05,1.9)]
    # ventana con paisaje
    fr=mat('#4a2a15',.5);plane((-2.65,4.46,3.3),1.9,2.6,mat('#a8d4f0',.5,emis=1.6),(math.pi/2,0,0));[ell((-2.65+x,4.5,2.2),(.8,.06,.6),mat('#6f9a5a',.8,emis=.5)) for x in(-.5,.5)]
    for a in((-2.65,4.4,4.65,2.1,.12),(-2.65,4.4,1.95,2.1,.12),(-2.65,4.4,3.3,.08,2.6),(-3.65,4.4,3.3,.12,2.7),(-1.65,4.4,3.3,.12,2.7),(-2.65,4.4,3.3,1.9,.08)):box(a[:3],(a[3],.14,a[4]),fr)
    for i,(x,z,c) in enumerate([(.0,3.9,'#b8433a'),(.9,3.5,'#3a6fb8'),(.2,2.6,'#d8a83a'),(1.1,4.5,'#4a8a5a')]):box((x,4.45,z),(.62,.06,.72),mat('#b98a35',.35,.8));box((x,4.41,z),(.5,.05,.6),mat(c,.6));ell((x,4.38,z+.05),(.12,.02,.16),mat('#f0caa0',.6));ell((x,4.38,z-.22),(.2,.02,.16),mat('#2a2a40',.6))
    # puerta con bisagra
    d=empty(None,(2.45,4.42,0));box((.75,0,1.95),(1.5,.12,3.9),mat('#7a4524',.45,bump=.3,bscale=5),d);[box((.75,-.08,z),(1.1,.05,1.3),mat('#5f3418',.5),d) for z in(1.1,2.8)];ell((1.35,-.14,1.9),.08,mat('#e8b53a',.2,1),d);plane((3.2,4.48,1.95),1.5,3.9,mat('#fff3d0',emis=0.9),(math.pi/2,0,0));[box(a,b,wd) for a,b in(((2.35,4.4,2),(.18,.22,4.1)),((4.05,4.4,2),(.18,.22,4.1)),((3.2,4.4,4.05),(1.9,.22,.2)))]
    return dict(puerta=d)
def caballete(x,y,rz):
    e=empty(None,(x,y,0));e.rotation_euler=(0,0,D(rz));w=mat('#8a5a2c',.5);[tube([(a,0,0),(a*.3,.15,3.3)],.045,w,e,8) for a in(-.7,.7)];tube([(0,.9,0),(0,.15,3.1)],.045,w,e,8);box((0,-.08,1.15),(1.5,.16,.08),w,e);box((0,-.03,2.1),(1.45,.06,1.8),mat('#f4ead6',.8),e,(D(-5),0,0));return e
def orfanato():
    E.mundo('#6f8fd0','#ffd9c0',1.0);E.luces((0,0,2.3),900,170,900,'#ffdcb8','#9fc0ff','#dfe8ff')
    plane((0,2,0),60,60,mat('#7d9159',.95,bump=.5,bscale=4));plane((0,0,.01),2.6,14,procedural('wood','#b9a68c','#a08d74',1.,.8,'#6a5a48',.6,.4))
    b=procedural('brick','#8f5a48','#7a4638',1.1,.8,'#c0ad98');box((0,7,3),(10,2,6),b,bev=0);rf=mat('#3c3f58',.7,bump=.4);mesh([(-5.6,5.6,5.9),(5.6,5.6,5.9),(5.6,8.4,5.9),(-5.6,8.4,5.9),(-4,7,8.3),(4,7,8.3)],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)],rf,smooth=False)
    wd=mat('#4b2f1e',.5);box((0,5.95,1.5),(1.7,.2,3.0),wd);ell((.55,5.8,1.5),.08,mat('#e8b53a',.2,1));[box((0,5.5-.4*i,.3-.1*i),(2.6+.4*i,.9,.2),mat('#b8ad9c',.8)) for i in range(3)]
    for x in(-3.3,3.3):
        for z in(1.9,4.3):box((x,5.97,z),(1.2,.12,1.4),mat('#efe3cc',.6));box((x,5.92,z),(1.,.1,1.2),mat('#ffd98a',.3,emis=.9));box((x,5.86,z),(.07,.06,1.2),wd);box((x,5.86,z),(1,.06,.07),wd)
    box((0,5.85,4.1),(4.4,.16,1.0),mat('#f0e2c0',.6));text('ORFANATO',.72,mat('#a3202e',.4),None,(0,5.72,4.1));[cipres(x,9,0,6) for x in(-6.5,6.5)];[ell((x,4.4,.3),(.7,.5,.5),mat('#4f7a3c',.9,bump=.8,bscale=7)) for x in(-3.6,-2.5,2.5,3.6)];return {}
def coche():
    e=empty();y=mat('#ffc81e',.18,coat=1);bk=mat('#15151a',.3);g=mat('#223344',.05,coat=1)
    box((0,0,.75),(4.2,1.8,.75),y,e,bev=.22);box((-.15,0,1.38),(2.2,1.55,.75),y,e,bev=.25);box((-.15,-.02,1.4),(1.9,1.6,.48),g,e,bev=.1);box((-.15,0,1.42),(2.26,1.3,.46),g,e,bev=.1);w=[]
    for x in(-1.35,1.35):
        for s in(-1,1):q=empty(e,(x,s*.85,.42));torus(.28,.15,bk,q,(0,0,0),(D(90),0,0));ell((0,0,0),(.2,.1,.2),mat('#cfd3da',.2,1),q);w.append(q)
    [ell((2.05,s*.6,.85),(.1,.2,.16),mat('#fffbe0',emis=5),e) for s in(-1,1)];box((-.15,0,1.88),(.8,.4,.26),mat('#ffffff',.3,emis=.6),e);text('TAXI 67',.2,mat('#111111'),e,(-.15,-.22,1.88),ext=.01);text('67',.6,bk,e,(-.2,-.93,.75),ext=.01);e['w']=1;return e,w
def calle():
    E.mundo('#4f9be8','#dff0ff',1.2);E.luces((0,0,2.3),1000,200,900,'#fff0d0','#b0d0ff','#ffffff')
    plane((0,1.5,0),80,7,mat('#4a4c55',.85,bump=.3,bscale=20));[box((-2.1+i*.84,1.5,.006),(.45,5.6,.012),mat('#f2f2ee',.7),bev=0) for i in range(6)];[box((s*(4+i*2.4),1.5,.006),(1.3,.14,.012),mat('#ffd23f',.7),bev=0) for s in(-1,1) for i in range(5)]
    cb=mat('#b9b5ac',.8);box((0,7,.08),(80,4,.16),cb);box((0,-4.2,.08),(80,4.2,.16),cb)
    for i,(x,w,h,c) in enumerate([(-9,4,7,'#e0785a'),(-5,3.6,9,'#f2c46a'),(-1.4,3.4,7.5,'#6fb7b0'),(2.2,3.6,10,'#d86f8f'),(6,3.8,8,'#8f86d0'),(10,4,9,'#e8a860')]):
        box((x,10,h/2),(w,2,h),mat(c,.8),bev=.05);box((x,8.95,h),(w+.15,.3,.3),mat('#fff3e0',.7))
        for k in range(int(h//2)):
            for q in(-1,1):box((x+q*w*.23,8.97,1.9+k*2),(w*.25,.1,1.15),mat('#fff3e0',.6));box((x+q*w*.23,8.92,1.9+k*2),(w*.2,.1,1.0),mat('#3f6a8a',.1,coat=1))
    sf=empty(None,(3.1,5.3,0));tube([(0,0,0),(0,0,3.4)],.08,mat('#2a2c33',.4),sf);box((0,-.05,3.8),(.5,.35,1.2),mat('#2a2c33',.4),sf);[ell((0,-.22,3.8+z),(.15,.08,.15),mat(c,emis=e),sf) for z,c,e in((.36,'#ff2a2a',6),(0,'#5a4a10',0),(-.36,'#0f4a20',0))]
    nube(-6,40,15,2.6);nube(7,42,18,3);c,w=coche();return dict(coche=c,ruedas=w)
def marco(x,z,w,h,m,d=None):
    g=mat('#d9a032',.28,.9,bump=.5,bscale=9);e=empty(d,(x,0,z));[box(a,b,g,e,bev=.07) for a,b in(((0,0,h/2+.13),(w+.55,.22,.28)),((0,0,-h/2-.13),(w+.55,.22,.28)),((-w/2-.13,0,0),(.28,.22,h)),((w/2+.13,0,0),(.28,.22,h)))]
    v=[(-w/2,-.02,-h/2),(w/2,-.02,-h/2),(w/2,-.02,h/2),(-w/2,-.02,h/2)];o=mesh(v,[(0,1,2,3)],m,e,smooth=False);u=o.data.uv_layers.new(name='u');u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]);return e
def galeria():
    E.mundo('#2a1420','#40202a',.5);E.luces((0,0,2.5),800,120,700,'#ffe0b0','#a0b0ff','#ffd0a0');plane((0,2,0),20,14,procedural('wood','#7a4a28','#5d351b',.8,.3,'#22120a',1.6,.28));box((0,3,4),(20,.2,9),mat('#7b1e2e',.85,bump=.25,bscale=10));box((0,2.85,.3),(20,.14,.6),mat('#4a1420',.5));box((0,2.85,5.6),(20,.14,.14),mat('#d9a032',.3,1))
    e=marco(0,3.0,2.5,3.1,imgmat(TX+'cuadro.png'));e.location.y=2.8;box((0,2.86,.98),(1.3,.05,.28),mat('#e8b53a',.25,1));text('SIN TERMINAR',.14,mat('#22120a',.5),None,(0,2.82,.98),ext=.005);return dict(marco=e)
def celular():
    E.mundo('#1b1038','#5a2f8a',.6);E.luces((0,0,2.5),500,200,1200,'#ffffff','#80a0ff','#ff90e0');e=empty(None,(0,0,2.5));box((0,.07,0),(1.55,.14,3.1),mat('#20222b',.2,.8),e,bev=.065);v=[(-.71,-.012,-1.48),(.71,-.012,-1.48),(.71,-.012,1.48),(-.71,-.012,1.48)];o=mesh(v,[(0,1,2,3)],imgmat(TX+'pantalla.png',.9),e,smooth=False);u=o.data.uv_layers.new(name='u');u.data.foreach_set('uv',[0,0,1,0,1,1,0,1])
    rnd=random.Random(3);[ell((rnd.uniform(-4,4),rnd.uniform(4,9),rnd.uniform(-1,7)),rnd.uniform(.1,.35),mat(rnd.choice(['#ff5fc0','#5fd0ff','#ffd95f']),emis=2)) for _ in range(24)];return dict(cel=e)
def sueno():
    E.mundo('#ff9fd0','#ffe6f4',1.0);E.luces((0,0,1.6),700,250,900,'#fff0f6','#ffc0ff','#ffffff');m=mat('#fff0f8',.9,emis=.3);rnd=random.Random(5);[nube(rnd.uniform(-5,5),rnd.uniform(1.5,7),rnd.uniform(-.8,.1),rnd.uniform(.8,1.5),m) for _ in range(14)];[nube(x,0,-.55,.9,m) for x in(-1.4,0,1.4)];h=[corazon(rnd.uniform(-2.2,2.2),rnd.uniform(1.5,3),rnd.uniform(1,5),.25) for _ in range(9)];return dict(corazones=h)
def corazon(x,y,z,s,c='#ff2f6a'):
    a=np.linspace(0,2*math.pi,40,endpoint=False);X=16*np.sin(a)**3/17;Z=(13*np.cos(a)-5*np.cos(2*a)-2*np.cos(3*a)-np.cos(4*a))/17;v=[];n=40
    for r,d in((.0,-.45),(.55,-.4),(.9,-.2),(1,0),(.9,.2),(.55,.4),(0,.45)):v.append(np.stack([X*r,d+0*a,Z*r],1))
    o=mesh(np.concatenate(v)*s,grid_faces(7,n),mat(c,.2,coat=1,emis=.25),None,(x,y,z));return o
def moto():
    e=empty();bk=mat('#101015',.35);cr=mat('#d8dbe2',.15,1);rd=mat('#c0102a',.15,coat=1,metal=.2);w=[]
    for x in(-1.0,1.15):q=empty(e,(x,0,.5));torus(.38,.13,bk,q,(0,0,0),(D(90),0,0));torus(.25,.02,cr,q,(0,0,0),(D(90),0,0));[tube([(0,0,0),(.26*math.cos(a),0,.26*math.sin(a))],.014,cr,q,6) for a in np.linspace(0,6.28,9)[:-1]];w.append(q)
    ell((.3,0,1.12),(.52,.24,.24),rd,e);ell((-.45,0,1.05),(.55,.24,.1),bk,e);ell((-1.05,0,1.05),(.4,.17,.12),rd,e);ell((.05,0,.65),(.4,.24,.3),cr,e);tube([(1.15,0,.5),(.85,0,1.5)],.05,cr,e);tube(spl([(.75,-.5,1.62),(.85,-.25,1.55),(.85,.25,1.55),(.75,.5,1.62)],12),.035,cr,e);ell((1.02,0,1.3),(.14,.18,.18),mat('#fffbe0',emis=8),e)
    for s in(-1,1):tube(spl([(.1,s*.25,.5),(-.5,s*.3,.38),(-1.5,s*.32,.5)],10),np.linspace(.05,.09,10),cr,e);e0=text('67',.3,GOLDm(),e,(.3,s*.27,1.12),rot=(math.pi/2,0,0 if s<0 else math.pi),ext=.01)
    return e,w
def GOLDm():return mat('#e8b53a',.22,1)
def carcel():
    E.mundo('#33415a','#5a6a80',.55);E.luces((0,0,2.3),950,190,900,'#fff0d8','#90b8ff','#a8d0ff')
    plane((0,2,0),20,14,procedural('checker','#8a8f98','#7a7f88',.7,.5));b=procedural('brick','#8d949c','#7d848d',.9,.8,'#5c626b');box((0,4.6,4),(20,.3,8),b,bev=0)
    plane((0,4.43,5.0),1.7,1.0,mat('#9fc8ff',emis=1.8),(math.pi/2,0,0));st=mat('#3b4048',.3,.9);[tube([(x,4.36,4.5),(x,4.36,5.5)],.05,st) for x in np.linspace(-.7,.7,5)]
    box((0,4.4,3.75),(3.6,.1,.75),mat('#1d3f8f',.5));text('CÁRCEL - USA',.42,mat('#ffffff',.5,emis=.3),None,(0,4.32,3.75),ext=.02);[box((s*2.5,4.4,3.75),(1.1,.08,.1),mat('#c81e2e',.5)) for s in(-1,1)]
    for i in range(3):box((-3.1,3.6,.7+i*1.5),(1.9,1.4,.12),st);box((-3.1,3.6,.86+i*1.5),(1.8,1.3,.2),mat('#c9ced6',.8,bump=.3))
    # celda derecha con puerta corredera
    for x in np.linspace(1.5,4.5,10)[5:]:tube([(x,2.7,0),(x,2.7,4.3)],.06,st)
    box((3,2.7,4.35),(3.3,.18,.16),st);d=empty(None,(1.5,2.55,0));[tube([(x,0,.05),(x,0,4.2)],.06,st,d) for x in np.linspace(0,1.6,6)];[box((.8,0,z),(1.7,.12,.12),st,d) for z in(.1,2.1,4.2)];box((3,4.3,2.1),(3.,.1,4.2),mat('#1a1e26',.9));return dict(reja=d)
def balon():
    e=empty();ell((0,0,0),.24,mat('#fbfbf8',.3,coat=.5),e);g=(1+5**.5)/2
    for v in[(0,a,b*g) for a in(-1,1) for b in(-1,1)]+[(a,b*g,0) for a in(-1,1) for b in(-1,1)]+[(b*g,0,a) for a in(-1,1) for b in(-1,1)]:
        v=np.array(v)/np.linalg.norm(v);o=ell(tuple(v*.212),(.085,.085,.035),mat('#15151a',.35),e);o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector(v).to_track_quat('Z','Y')
    return e
def negro():
    E.mundo('#07060c','#0c0814',.6);E.luces((0,0,2.5),1900,900,2200,'#fff0c0','#8090ff','#ff80c0');e=empty(None,(0,0,2.5));text('67',3.0,mat('#ffb81e',.28,.6,.55),e,ext=.35,font=ROOT+'/assets/fonts/luckiest-guy.ttf');return dict(n67=e)
def vacio():E.mundo('#1a0d2e','#4a1f5a',.5);E.luces((0,0,2.5));plane((0,2,0),30,30,mat('#1c1228',.3));return {}
def fantasma():
    e=empty();m=mat('#eef6ff',.5,emis=.5);lathe([(0,.32,.3),(.12,.36,.34),(.7,.33,.31),(1.0,.22,.21),(1.12,.01,.01)],m,e,32,fold=.12,nf=6);[ell((s*.12,-.3,.72),(.05,.03,.075),mat('#10131a',.4),e) for s in(-1,1)];ell((0,-.325,.55),(.05,.03,.06),mat('#10131a',.4),e);torus(.24,.03,mat('#ffd84a',emis=2.5),e,(0,0,1.32));[ell((s*.38,0,.55),(.16,.07,.08),m,e,(0,D(-s*35),0)) for s in(-1,1)];return e
COL=['#ff3b5c','#ffd23f','#3bd16f','#3ba7ff','#b45cff','#ff8a3b']
class Confeti:
    def __init__(s,n=70,seed=1,o=(0,1,0),v=7,sp=3.,size=.11,cols=COL):
        r=random.Random(seed);s.P=[];s.o=o
        for i in range(n):
            b=box((0,0,-50),(size,.012,size*.6),mat(cols[i%len(cols)],.4,emis=.25),bev=0);a=r.uniform(0,6.28);k=r.uniform(.2,1);s.P.append((b,(math.cos(a)*sp*k,math.sin(a)*sp*k*.5,v*r.uniform(.5,1.1)),r.uniform(0,9),r.uniform(4,11)))
    def set(s,t):
        for b,v,f,w in s.P:
            if t<0:b.hide_render=True;continue
            b.hide_render=False;d=(1-math.exp(-1.4*t))/1.4;b.location=(s.o[0]+v[0]*d+.12*math.sin(w*t*.5+f),s.o[1]+v[1]*d,max(.02,s.o[2]+v[2]*d-.9*t*t*.9));b.rotation_euler=(f+w*t,f*2+w*t*.7,f)
class Puff:
    def __init__(s,n=12,c='#ffffff',seed=1,r=1.2,size=.45,emis=.3):
        q=random.Random(seed);s.P=[(ell((0,0,-60),.01,mat(c,.95,emis=emis)),q.uniform(0,6.28),q.uniform(.4,1),q.uniform(-.3,1),q.uniform(.6,1)) for _ in range(n)];s.r,s.z=r,size
    def set(s,t,o,d=.6):
        for b,a,k,h,z in s.P:
            x=t/d;b.hide_render=not(0<=x<1)
            if 0<=x<1:q=1-(1-x)**3;b.location=(o[0]+math.cos(a)*k*s.r*q,o[1]+math.sin(a)*k*s.r*q*.6-.2,o[2]+h*s.r*q*.8+.3*x);b.scale=(s.z*z*(1-x**2)*(.4+q*.8),)*3
SETS=dict(terraza=terraza,estudio=estudio,orfanato=orfanato,calle=calle,galeria=galeria,celular=celular,sueno=sueno,carcel=carcel,negro=negro,vacio=vacio)
