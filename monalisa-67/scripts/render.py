"""Render reanudable. render.py SALIDA ids|todo [--res WxH] [--spp n] [--at 0.3,0.7 (fracciones, prueba)] [--parte i/n]"""
import sys,os,time,argparse,random;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import scripts.motor as M;from scripts.motor import *
import scripts.escena as E,scenes.sets as Z
from characters.personajes import ELENCO
from scenes.planos import PLANOS,Ctx,S as _S
M.FONT=R+'/assets/fonts/luckiest-guy.ttf'
a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('ids');a.add_argument('--res',default='720x1280');a.add_argument('--spp',type=int,default=3);a.add_argument('--at');a.add_argument('--parte',default='0/1');a.add_argument('--hilos',type=int,default=0);A=a.parse_args()
W,H=map(int,A.res.split('x'));os.makedirs(A.out,exist_ok=True)
def prep(p):
    sc=E.reset(W,H,A.spp)
    if A.hilos:sc.render.threads_mode='FIXED';sc.render.threads=A.hilos
    O=dict(Z.SETS[p.set]());P={};act={n:ELENCO[n]() for n in p.elenco}
    for k in p.props:
        if k=='coche' :pass
        elif k=='pared':
            w=mat('#b88f66',.85,bump=.25,bscale=3);box((0,-6.2,4),(14,.2,8),w);[box((x,-.8,4),(.2,11,8),w) for x in(-6,6)];[box((x,-6.05,3),(1.5,.1,1.9),mat('#b98a35',.35,.8)) for x in(-2.2,2.2)];[box((x,-5.98,3),(1.2,.08,1.6),mat(c,.6)) for x,c in((-2.2,'#3a6fb8'),(2.2,'#b8433a'))];text('67',1.2,Z.GOLDm(),None,(0,-6.0,3.2),rot=(math.pi/2,0,math.pi))
        elif k=='puffs':P['puff']=Z.Puff(24,size=.6)
        elif k=='vapor':P['vapor']=[Z.Puff(5,'#ffffff',s,.45,.27) for s in range(6)]
        elif k=='confeti':P['conf']=Z.Confeti(80,2,(0,.5,1.5),8,4.5)
        elif k=='estrellas':P['estr']=Z.Confeti(26,4,(0,-.3,1.5),4,4,.16,['#ffd23f','#fff4b0'])
        elif k=='anillos':P['anillo']=[torus(1,.03,mat(c,emis=5)) for c in('#ff5fd0','#5fe0ff','#ffe45f')]
        elif k=='corazones':P['cor']=[(Z.corazon(0,0,-50,.12+.05*(i%3)),i) for i in range(9)]
        elif k=='maleta':e=empty();b=mat('#7a4a24',.5,bump=.3);box((0,0,0),(.75,.25,.5),b,e);[box((x,0,0),(.06,.27,.52),mat('#3a2010',.5),e) for x in(-.22,.22)];tube(spl([(-.12,0,.25),(0,0,.38),(.12,0,.25)],8),.025,mat('#3a2010',.5),e);O[k]=e
        elif k=='arana':
            e=empty();q=mat('#18121c',.5);ell((0,0,0),.11,q,e);ell((0,-.1,-.05),.075,q,e);[ell((s*.03,-.165,-.04),.022,mat('#ffffff',.1,emis=.6),e) for s in(-1,1)];[tube(spl([(0,0,0),(s*.17,-.1+.07*i,.1),(s*.26,-.14+.09*i,-.1)],7),.012,q,e,6) for s in(-1,1) for i in range(4)];tube([(0,0,0),(0,0,6)],.006,mat('#ffffff',emis=.4),e,5);O[k]=e
        elif k=='gota':O[k]=ell((0,0,-9),1,mat('#a8dcff',.03,coat=1,emis=.25))
        elif k in('moto','balon'):
            r=getattr(Z,k)();O[k],P['ruedas_']=r if k=='moto' else (r,P.get('ruedas_'))
        elif k=='corona':
            e=empty();g=Z.GOLDm();torus(.4,.05,g,e);[(tube([(.4*math.cos(x),.4*math.sin(x),0),(.43*math.cos(x),.43*math.sin(x),.32)],[.07,.02],g,e,8),ell((.43*math.cos(x),.43*math.sin(x),.36),.045,mat('#e0204a',.1,coat=1),e)) for x in np.linspace(0,6.28,8)[:-1]];O[k]=e
        elif k=='caballete':Z.caballete(.25,.9,0) if False else Z.caballete(-.0,-1.0,-35) if False else None
        elif k=='marco':
            g=mat('#d9a032',.28,.9,bump=.5,bscale=9);[box(x,y,g,bev=.05) for x,y in(((-1.22,-.5,2.3),(.16,.14,3.2)),((1.22,-.5,2.3),(.16,.14,3.2)),((0,-.5,3.9),(2.6,.14,.16)),((0,-.5,.75),(2.6,.14,.16)))]
        elif k=='pincel' and 'leonardo' in act:h=act['leonardo'].hands[1];tube([(0,-.09,-.12),(0,-.1,.38)],[.018,.014],mat('#7a4a22',.5),h);ell((0,-.1,.43),(.03,.03,.075),mat('#c81e3c',.5),h)
        elif k=='celu':h=act['monalisa'].hands[1];box((0,-.12,.2),(.17,.03,.33),mat('#20222b',.2,.6),h);box((0,-.137,.2),(.15,.005,.29),mat('#7fc8ff',emis=1.5),h)
        elif k=='vomito':m=mat('#8fd81e',.12,coat=1,emis=.12);P[k]=(mesh(np.zeros((30*14,3)),grid_faces(30,14),m),[ell((0,0,-50),.1,m) for _ in range(16)],[ell((0,0,-50),.1,m) for _ in range(6)],[ell((0,0,-50),.05,mat(c,.3,emis=.5)) for c in Z.COL*2])
        elif k in('balas','balas2'):
            r=random.Random(7);P[k]=[]
            for i in range(10):
                e=empty();c=mat('#fff6e6',.7,bump=.3)
                if i%2:ell((0,0,0),(.3,.3,.1),mat('#d89a4a',.6),e);ell((0,0,.08),(.25,.25,.13),c,e);ell((0,0,.22),.06,mat('#d01030',.1,coat=1),e)
                else:ell((0,0,0),.16,mat(Z.COL[i%6],.2,coat=1),e);torus(.17,.03,mat('#ffffff',.4),e)
                P[k].append((e,r.uniform(-1,1),r.uniform(-.6,.9),r.uniform(0,6)))
        elif k=='fantasmas':
            for i in range(3):O[f'f{i}']=Z.fantasma()
        elif k=='rayos':
            for i in range(14):x=i/14*6.28;tube([(.55+1.1*math.cos(x),3,1.7+1.1*math.sin(x)),(.55+7*math.cos(x),3,1.7+7*math.sin(x))],[.05,.5],mat('#ffe27a',emis=1.4),None,8)
        elif k=='luces':P['luces']=[E.area((x,-1,6),(x*.6,.5,0),0,.8,c) for x,c in((-3,'#ff30a0'),(0,'#30e0ff'),(3,'#ffe030'))]
    return act,O,P
def aplica(p,t,act,O,P):
    c=Ctx(p,t);p.f(c)
    for n,r in act.items():
        if n in c.pose:r.set(c.pose[n])
        else:r.set(dict(vis=0))
    for n,(l,ro,s,v) in c.obj.items():
        o=O.get(n)
        if o is None:continue
        if l is not None:o.location=l
        if ro is not None:o.rotation_euler=ro
        if s is not None:o.scale=(s,)*3
        for x in [o,*o.children_recursive]:x.hide_render=not v
    for w in O.get('ruedas',[])+(P.get('ruedas_') or []):w.rotation_euler[1]=t*25
    q=c.ps
    if 'puff' in P and 'puff' in q:P['puff'].set(*q['puff'])
    if 'vapor' in P and 'vapor' in q:
        u,o=q['vapor']
        for i,f in enumerate(P['vapor']):s=-1 if i%2 else 1;k=(u-i*.13)%.78 if u>i*.13 else -1;f.set(k,(o[0]+s*(.62+k*.9),o[1]-.1,o[2]+.1+.5*max(k,0)),.7)
    if 'conf' in P and 'conf' in q:P['conf'].set(q['conf'])
    if 'estr' in P:P['estr'].set(q.get('estr',q.get('puff',(-1,)))[0]) if 'estr' in q else P['estr'].set(q['puff'][0] if 'puff' in q else -1)
    if 'anillo' in P and 'anillo' in q:
        u,k=q['anillo']
        for i,o in enumerate(P['anillo']):z=(u*1.1+i/3)%1;o.location=(0,0,z*4.2);o.rotation_euler=(.25*math.sin(u*9+i),.25*math.cos(u*7+i),0);s=(1.5-.5*k)*math.sin(math.pi*z)+.01;o.scale=(s,)*3;o.hide_render=not 0<k<1
    if 'cor' in P and 'cor' in q:
        for o,i in P['cor']:
            k=q['cor']*.7-i*.11;o.hide_render=k<0
            if k>=0:k%=1.1;o.location=(.75*math.sin(i*2.4)*(1+k*.4)+.08*math.sin(k*9+i),-.55-.2*(i%2),1.9+.2*(i%3)+k*2.1);o.rotation_euler=(0,.3*math.sin(k*8+i),0);o.scale=(min(1,k*5)*(1.1-k)*1.3+.01,)*3
    if 'vomito' in P and 'vomito' in q:
        u,d=q['vomito'];tb,dr,ch,cf=P['vomito'];on=0<u<d+.3;r=act['monalisa'];bpy.context.view_layer.update();hm=r.head.matrix_world;mo=np.array(hm@Vector((0,-.56,.24)));dv=np.array(hm.to_3x3()@Vector((0,-1,.1)));dv/=np.linalg.norm(dv)
        tb.hide_render=not on
        s=np.linspace(0,1,24);a0=max(0,(u-d))*3;a1=min(1,u*3.2);s=(a0+(a1-a0)*s)*.62
        pp=mo+dv*s[:,None]*3.1+np.array([0,0,-4.9*1.35])*(s**2)[:,None];pp[:,2]=np.maximum(pp[:,2],.06)
        if on and a1>a0:Q,RR=capped(pp,.1+.11*s+.02*np.sin(s*40-u*30));tb.data.vertices.foreach_set('co',tube_v(Q,RR,14).astype('float32').ravel());tb.data.update()
        for i,o in enumerate(dr+cf):
            f=((u*1.9+i*.137)%1)*.62;on2=0<u-f*.5<d;o.hide_render=not on2;b=mo+dv*f*3.1+np.array([0,0,-6.6])*f*f;o.location=b+np.array([math.sin(i*7),math.cos(i*5),math.sin(i*3)])*(.12+.35*f);o.scale=(.045+.05*(i%3)/2,)*3
        e=mo+dv*.62*3.1+np.array([0,0,-6.6*.62**2])
        for i,o in enumerate(ch):g=sm_(.35,1.4,u);o.hide_render=g<=0;o.location=(e[0]+math.sin(i*2.1)*.5*g,e[1]+math.cos(i*2.1)*.35*g,.0);o.scale=(.5*g+.01,.4*g+.01,.05+.05*g)
    if 'balas' in P and 'balas' in q:
        u,o=q['balas']
        for i,(e,x,z,f) in enumerate(P['balas'][:5]):
            k=u-i*.35;v=0<=k<.45
            for y in e.children:y.hide_render=not v
            if v:e.location=(o[0]+x*k*2.5,o[1]-k*5.5,o[2]+z*k*2+.3*k);e.rotation_euler=(1.5,f+k*9,0);e.scale=(.6+k*1.5,)*3
    if 'balas2' in P and 'balas2' in q:
        for i,(e,x,z,f) in enumerate(P['balas2']):k=(q['balas2']*.24+i*.13)%1.2;e.location=(x*2.6*(1-k*.3),-3.6+k*8,2.1+z*1.2-.6*k*k);e.rotation_euler=(1.3+f*.2,f+k*5,0)
    if 'luces' in P:
        for i,l in enumerate(P['luces']):l.data.energy=(900 if int(t*4)%3==i else 60) if t>1.8 else 0
    if p.set=='terraza' and hasattr(c,'sol'):
        k=c.sol;d=.5+.5*math.cos(k);bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.12+.68*d;O['sol'].location=(-16*math.sin(k)*1.1,60,2+13*math.cos(k))
        L=[o for o in bpy.context.scene.objects if o.type=='LIGHT'];L[0].data.energy=250+800*d;L[2].data.energy=500+600*d
    E.cam(c.cam[0],c.cam[1],c.cam[2],c.cam[3],c.cam[4])
def sm_(a,b,t):x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)
if __name__=='__main__':
    ids=[p for p in PLANOS if A.ids=='todo' or p.id in A.ids.split(',')];i0,nn=map(int,A.parte.split('/'));jobs=[];tot=0
    for p in ids:
        fr=[min(p.n-1,int(float(x)*p.n)) for x in A.at.split(',')] if A.at else list(range(0,p.n,p.step));jobs.append((p,fr))
    if nn>1:   # reparte por trozos de 24 cuadros
        ch=[(p,fr[k:k+24]) for p,fr in jobs for k in range(0,len(fr),24)];jobs=ch[i0::nn]
    last=None
    for p,fr in jobs:
        todo=[f for f in fr if not os.path.exists(f'{A.out}/{p.id}_{f:04d}.jpg')]
        if not todo:continue
        if last is not p:S_=prep(p);last=p
        for f in todo:
            t=time.time();aplica(p,f/30,*S_);tmp=f'{A.out}/tmp{i0}_{p.id}_{f:04d}.jpg';E.render(tmp);os.replace(tmp,f'{A.out}/{p.id}_{f:04d}.jpg');print('OK',p.id,f,round(time.time()-t,2),flush=True)
