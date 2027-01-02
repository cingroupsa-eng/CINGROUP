"""Motor 3D (Blender/bpy + Cycles CPU): primitivas, materiales y rig universal de personajes."""
import bpy,bmesh,math,numpy as np
from mathutils import Matrix,Vector,Euler
from scipy.interpolate import PchipInterpolator as Pch
D=math.radians;FONT=None
# ---------- materiales ----------
_m={}
def mat(c,rough=.5,metal=0,emis=0,bump=0,bscale=30,coat=0,stripes=None,name=None):
    """c: color hex. bump: relieve de tela/pelo."""
    k=(c,rough,metal,emis,bump,bscale,coat,str(stripes),name)
    if k in _m:return _m[k]
    h=c.lstrip('#');rgb=[int(h[i:i+2],16)/255 for i in(0,2,4)];lin=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in rgb]+[1]
    m=bpy.data.materials.new(name or c);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emis:b.inputs['Emission Color'].default_value=lin;b.inputs['Emission Strength'].default_value=emis
    if bump or stripes:
        tc=nt.nodes.new('ShaderNodeTexCoord')
        if stripes:
            mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stripes;nt.links.new(tc.outputs['Object'],mp.inputs[0])
            n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1;n.inputs['Detail'].default_value=2;nt.links.new(mp.outputs[0],n.inputs['Vector'])
            mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=[x*.45 for x in lin[:3]]+[1];mx.inputs[7].default_value=[min(1,x*1.5+.015) for x in lin[:3]]+[1]
            r=nt.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.65;nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[2],b.inputs['Base Color']);src=n.outputs[0]
        else:
            n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bscale;n.inputs['Detail'].default_value=2;nt.links.new(tc.outputs['Object'],n.inputs['Vector']);src=n.outputs[0]
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump or .3;bp.inputs['Distance'].default_value=.05;nt.links.new(src,bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
    _m[k]=m;return m
def imgmat(path,emis=0):
    m=bpy.data.materials.new('img');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(path)
    nt.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.6
    if emis:nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emis
    return m
def setcol(m,rgb):m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*rgb,1)
# ---------- primitivas ----------
def link(o,par=None):
    bpy.context.scene.collection.objects.link(o)
    if par:o.parent=par
    return o
def empty(par=None,loc=(0,0,0)):
    o=bpy.data.objects.new('ctl',None);o.location=loc;return link(o,par)
def mesh(v,f,m,par=None,loc=(0,0,0),rot=(0,0,0),smooth=True,mi=None):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(p) for p in v],[],[tuple(q) for q in f])
    for x in(m if isinstance(m,(list,tuple)) else [m]):me.materials.append(x)
    if mi is not None:me.polygons.foreach_set('material_index',np.asarray(mi,'int32'))
    if smooth:me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new('o',me);o.location=loc;o.rotation_euler=rot;return link(o,par)
def grid_faces(nr,ns,closed=True):
    F=[]
    for i in range(nr-1):
        for j in range(ns if closed else ns-1):
            a=i*ns+j;b=i*ns+(j+1)%ns;F.append((a,b,b+ns,a+ns))
    return F
def sphere_v(nr=18,ns=28):
    p=np.linspace(1e-3,math.pi-1e-3,nr)[:,None];a=np.linspace(0,2*math.pi,ns,endpoint=False)[None]
    return np.stack([np.sin(p)*np.cos(a),np.sin(p)*np.sin(a),-np.cos(p)*np.ones_like(a)],-1).reshape(-1,3),grid_faces(nr,ns)
_sp={}
def ell(loc,s,m,par=None,rot=(0,0,0)):
    if m.name not in _sp or _sp[m.name] is None:
        v,f=sphere_v();o=mesh(v,f,m,par,loc,rot);_sp[m.name]=o.data
    else:o=link(bpy.data.objects.new('e',_sp[m.name]),par);o.location=loc;o.rotation_euler=rot
    o.scale=(s,s,s) if np.isscalar(s) else s;return o
def tube_v(P,R,ns=12,flat=1):
    P=np.asarray(P,float);n=len(P);R=np.broadcast_to(R,(n,)).astype(float)
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    u=np.cross(T[0],[0,1,0.01]);u/=np.linalg.norm(u)+1e-9;U=np.zeros_like(P)
    for i in range(n):u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u)+1e-9;U[i]=u
    W=np.cross(T,U);a=np.linspace(0,2*math.pi,ns,endpoint=False)
    return (P[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*U[:,None]+flat*np.sin(a)[None,:,None]*W[:,None])).reshape(-1,3)
def capped(P,R):
    """redondea los extremos"""
    P=np.asarray(P,float);R=np.broadcast_to(R,(len(P),)).astype(float);a=np.array([.02,.5,.87]);d0=P[0]-P[1];d0/=np.linalg.norm(d0)+1e-9;d1=P[-1]-P[-2];d1/=np.linalg.norm(d1)+1e-9
    o=np.array([1,.87,.5]);return np.vstack([P[0]+d0*R[0]*o[:,None],P,P[-1]+d1*R[-1]*o[::-1,None]]),np.concatenate([a*R[0],R,a[::-1]*R[-1]])
def tube(P,R,m,par=None,ns=12,cap=True,flat=1,**k):
    if cap:P,R=capped(P,R)
    v=tube_v(P,R,ns,flat);return mesh(v,grid_faces(len(P),ns),m,par,**k)
def spl(P,n=16):
    P=np.asarray(P,float);t=np.linspace(0,1,len(P));return Pch(t,P)(np.linspace(0,1,n)) if len(P)>2 else np.linspace(P[0],P[1],n)
def torus(r,th,m,par=None,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),n=40):
    a=np.linspace(0,2*math.pi,n,endpoint=False);b=np.linspace(0,2*math.pi,10,endpoint=False)
    v=np.stack([np.outer(np.cos(a),r+th*np.cos(b)),np.outer(np.sin(a),r+th*np.cos(b)),np.outer(np.ones(n),th*np.sin(b))],-1).reshape(-1,3)
    f=[(i*10+j,((i+1)%n)*10+j,((i+1)%n)*10+(j+1)%10,i*10+(j+1)%10) for i in range(n) for j in range(10)]
    o=mesh(v,f,m,par,loc,rot);o.scale=sc;return o
def box(loc,s,m,par=None,rot=(0,0,0),bev=.03):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.45),segments=2,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new('b',me);o.location=loc;o.rotation_euler=rot;return link(o,par)
def lathe(prof,m,par=None,ns=48,fold=0,nf=14,mats=None,loc=(0,0,0),**k):
    """prof: [(z,rx,ry[,cy])]; fold: pliegues de tela; mats: [(zmin,indice)]"""
    p=np.array([(a+(0,)*(4-len(a))) for a in prof],float);zz=np.linspace(0,1,44);t=np.linspace(0,1,len(p));q=Pch(t,p)(zz);a=np.linspace(0,2*math.pi,ns*(2 if fold else 1),endpoint=False);ns=len(a)
    w=np.clip(1-(q[:,0]-q[0,0])/(np.ptp(q[:,0])*.62+1e-9),0,1)**1.3
    r=1+fold*w[:,None]*(np.sin(a*nf+.6*np.sin(3*a))[None]+.4*np.sin(a*nf*.5+1)[None])
    v=np.stack([q[:,1:2]*np.cos(a)*r,q[:,2:3]*np.sin(a)*r+q[:,3:4],q[:,0:1]*np.ones(ns)],-1).reshape(-1,3);f=grid_faces(44,ns);mi=None
    if mats:
        zc=(q[:-1,0]+q[1:,0])/2;ri=[max([i for z0,i in mats if z>=z0] or [0],key=lambda i:[z for z,j in mats if j==i][0]) for z in zc];mi=np.repeat(ri,ns)
    return mesh(v,f,m,par,loc,mi=mi,**k)
def text(s,size,m,par=None,loc=(0,0,0),rot=(math.pi/2,0,0),ext=.05,font=None):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ext;c.bevel_depth=ext*.25;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=4
    if font or FONT:c.font=bpy.data.fonts.load(font or FONT,check_existing=True)
    c.materials.append(m);o=bpy.data.objects.new('t',c);o.location=loc;o.rotation_euler=rot;return link(o,par)
def smooth(a,b,x):x=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return x*x*(3-2*x)
# ---------- superficie de cabeza / hocico ----------
class Surf:
    def __init__(s,prof,c=(0,0,0),p=2.2,mz=.3):
        q=np.array(prof,float);s.q=q;s.c=np.array(c,float);s.p=p;t=q[:,0];s.f=[Pch(t,q[:,i]) for i in(1,2,3)];s.z0,s.z1=t[0],t[-1];s.mz=mz
    def jawz(s,z,j):return z-j*smooth(s.mz+.02,s.mz-.2,z)
    def front(s,x,z,j=0):
        x=np.asarray(x,float)-s.c[0];z=np.asarray(z,float)-s.c[2]
        if j:g=np.linspace(s.z0,s.z1,80);z=np.interp(z,s.jawz(g,j),g)
        z=np.clip(z,s.z0+.01,s.z1-.01);w=s.f[0](z);return s.c[1]-s.f[1](z)*np.maximum(1-np.abs(x/np.maximum(w,1e-3))**s.p,.0)**(1/s.p)
    def verts(s,nr=44,ns=56,k=None):
        u=np.linspace(0,1,nr);z=s.z0+(s.z1-s.z0)*(.5-.5*np.cos(u*math.pi));a=np.linspace(0,2*math.pi,ns,endpoint=False);c,q=np.cos(a),np.sin(a)
        e=2/s.p;X=np.sign(c)*np.abs(c)**e;Y=np.sign(q)*np.abs(q)**e;W,F,B=[np.maximum(f(z),1e-3)[:,None] for f in s.f]
        v=np.stack([W*X,np.where(Y<0,F,B)*Y,z[:,None]*np.ones(ns)],-1);return v.reshape(-1,3)
    def mesh(s,m,par,jaw=True,nr=44,ns=56):
        v=s.verts(nr,ns);o=mesh(v+s.c,grid_faces(nr,ns),m,par)
        if jaw:
            o.shape_key_add(name='b');k=o.shape_key_add(name='j');v2=v.copy();v2[:,2]=s.jawz(v[:,2],.3);k.data.foreach_set('co',(v2+s.c).astype('float32').ravel());s.key=k
        return o
    def cap(s,m,par,mask,k=1.09,inn=.93,groove=.012,ng=46,nr=70,ns=130,zc=None):
        """casco de pelo: mask(x,y,z)->0..1 (1=pelo)"""
        v=s.verts(nr,ns);zc=zc or(s.z0+s.z1)*.5;w=mask(v[:,0],v[:,1],v[:,2]);a=np.arctan2(v[:,1],v[:,0]);r=inn+(k-inn)*w+groove*w*np.sin(a*ng+4*v[:,2])
        c=np.array([0,0,zc]);return mesh((v-c)*r[:,None]+c+s.c,grid_faces(nr,ns),m,par)
HUM=[(0,.12,.14,.12),(.08,.27,.33,.25),(.25,.40,.43,.42),(.45,.475,.46,.52),(.65,.5,.46,.57),(.85,.5,.46,.57),(1.05,.42,.40,.46),(1.18,.25,.24,.27),(1.25,.01,.01,.01)]
# ---------- boca deformable ----------
class Boca:
    N=26
    def __init__(s,surf,par,z,w=.17,lip='#a8453f',lr=.022,x=0,teeth=True,y0=.0):
        s.S,s.z,s.w,s.lr,s.x=surf,z,w,lr,x;s.N2=s.N;s.teeth=teeth;s.y0=y0
        n=s.N;F=[];mi=[]
        def g(k,base,m):
            for i in range(k-1):
                for j in range(n-1):a=base+i*n+j;F.append((a,a+1,a+n+1,a+n));mi.append(m)
        g(5,0,0);g(3,5*n,1);g(4,8*n,2);b=12*n;ring=2*n-2;ns=8
        for i in range(ring):
            for j in range(ns):F.append((b+i*ns+j,b+((i+1)%ring)*ns+j,b+((i+1)%ring)*ns+(j+1)%ns,b+i*ns+(j+1)%ns));mi.append(3)
        s.o=mesh(np.zeros((b+ring*ns,3)),F,[mat('#2a0508',.8),mat('#fffaf0',.25,coat=.5),mat('#d8596a',.45,coat=.3),mat(lip,.38,coat=.25)],par,mi=mi);s.set(0,0,0,0)
    def set(s,o,w,r,sm,skew=0,tong=0):
        n=s.N;hw=s.w*(1+.28*w-.48*r+.12*abs(sm));H=max(o,0)*s.w*1.55*(1+.2*r);u=np.linspace(-1,1,n);x=s.x+hw*np.sign(u)*np.abs(u)**.9
        k=sm*s.w*.42*(u*u-.35)+skew*s.w*.4*u;e=np.maximum(1-u*u,0)**.55;zu=s.z+k+.34*H*e*(1-.12*np.exp(-(u*6)**2))+.006*e;zl=s.z+k-.66*H*e-.006*e
        j=min(H*.55,.3);s.jaw=j;f=lambda X,Z,d:s.S.front(X,Z,j)-d+s.y0
        V=[]
        for i in range(5):z=zu+(zl-zu)*i/4;V.append(np.stack([x,f(x,z,.006),z],1))
        th=np.minimum(.34*(zu-zl),s.w*.5)*(1 if s.teeth else 0);xt=s.x+(x-s.x)*.97
        for i in range(3):z=zu-th*i/2;V.append(np.stack([xt,f(xt,z,.016),z],1))
        ut=s.x+(x-s.x)*.66;zl2=np.interp(ut,x,zl);h=(zu.max()-zl.min())*(.36+.3*tong)*np.maximum(1-u*u,0)**.5
        for i in range(4):q=i/3;z=zl2+h*q;V.append(np.stack([ut,f(ut,z,.012+.03*math.sin(q*math.pi)),z],1))
        lo=np.concatenate([np.stack([x,zu],1),np.stack([x,zl],1)[-2:0:-1]]);P=np.stack([lo[:,0],f(lo[:,0],lo[:,1],.008),lo[:,1]],1);m=len(P)
        T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;Nn=np.array([0,-1.,0]);B=np.cross(T,Nn);B/=np.linalg.norm(B,axis=1,keepdims=True)+1e-9
        edge=np.concatenate([e,e[-2:0:-1]])*.55+.45;a=np.linspace(0,2*math.pi,8,endpoint=False);rr=(s.lr*edge)[:,None,None]
        V.append((P[:,None]+rr*(np.cos(a)[None,:,None]*B[:,None]+.9*np.sin(a)[None,:,None]*Nn)).reshape(-1,3))
        s.o.data.vertices.foreach_set('co',np.concatenate(V).astype('float32').ravel());s.o.data.update()
# ---------- ojos ----------
class Ojo:
    def __init__(s,par,c,R,iris,skin,lash=True,sep=1,thick=.02,pup=15,ir=31):
        v,f=sphere_v(40,32);v=v[:,[0,2,1]]*[1,1,1];ang=[np.degrees(np.arccos(np.clip(-np.mean(v[list(q)],0)[1]/np.linalg.norm(np.mean(v[list(q)],0)),-1,1))) for q in f]
        mi=[0 if a<pup else 1 if a<ir else 3 if a<ir+4 else 2 for a in ang];f=[q[::-1] for q in f]
        s.base=empty(par,c);s.R=R;wh=mat('#fbf8f2',.12,coat=.6);import colorsys
        h=iris.lstrip('#');dk='#%02x%02x%02x'%tuple(int(int(h[i:i+2],16)*.4) for i in(0,2,4))
        s.ball=mesh(v*R,f,[mat('#050404',.05,coat=1),mat(iris,.2,coat=1),wh,mat(dk,.2,coat=1)],s.base,mi=mi)
        s.hl=[ell((-R*.3,-R*.97,R*.36),(R*.13,R*.05,R*.15),mat('#ffffff',emis=2.5),s.base),ell((R*.26,-R*.99,-R*.2),(R*.06,R*.03,R*.06),mat('#ffffff',emis=2.5),s.base)]
        v,f=sphere_v(36,36);k=[q for q in f if np.mean(v[list(q)],0)[2]>0];s.lid=[]
        for sg in(1,-1):
            e=empty(s.base);o=mesh(v*[1,1,sg]*R*1.07,[q if sg>0 else q[::-1] for q in k],skin,e);a=np.linspace(math.pi*1.02,math.pi*1.98,24);P=np.stack([np.cos(a),np.sin(a),0*a],1)*R*1.075
            if sg>0:
                tube(P,np.sin(np.linspace(0.12,math.pi-.12,24))*R*(.11 if lash else .07)+.002,mat('#1a100c',.5),e,8)
                if lash:
                    for q in(.02,.1,.19):
                        b=math.pi*1.02+q*math.pi*.96 if sep<0 else math.pi*1.98-q*math.pi*.96;d=np.array([math.cos(b),math.sin(b),0]);tube(spl([d*R*1.05,d*R*1.28+[0,0,R*.06],d*R*1.42+[0,0,R*.2]],6),np.linspace(R*.05,R*.012,6),mat('#1a100c',.5),e,6)
            s.lid.append(e)
        X=mat('#14100e',.5);s.x=[tube([(-R*.7*q,-R*1.15,-R*.7),(R*.7*q,-R*1.15,R*.7)],R*.15,X,s.base) for q in(1,-1)]
        s.sep=sep;s.set(0,0,1,0,0,0)
    def set(s,h,v,up,lo,an,dead,big=1):
        s.ball.rotation_euler=(D(-v),0,D(h));up=max(0,min(up,1.5));a=-14+62*up if up<1 else 48+30*(up-1)
        s.lid[0].rotation_euler=(D(-a),D(an*16*s.sep),0);s.lid[1].rotation_euler=(D(-(-50+34*lo)),0,0)
        s.base.scale=(big,)*3
        for o in s.x:o.hide_render=dead<.5
        for o in(s.ball,*s.hl,*[c for l in s.lid for c in l.children]):o.hide_render=dead>.5
# ---------- manos ----------
_h={}
def handmesh(m,pose,fat=1,n=4,paw=False):
    k=(m.name,pose,fat,n,paw)
    if k in _h:return _h[k]
    V=[];F=[];b=0
    def add(v,f):
        nonlocal b;V.append(v);F.extend([tuple(i+b for i in q) for q in f]);b+=len(v)
    v,f=sphere_v(12,16)
    if paw:add(v*[.15*fat,.13*fat,.15*fat]+[0,0,.08],f);[add(v*[.058*fat,.07*fat,.07*fat]+[x*fat,-.05,.2*fat+.02-abs(x)*.25],f) for x in(-.085,0,.085)]
    else:
        add(v*[.105*fat,.055*fat,.12*fat]+[0,0,.1],f)
        for i in range(n):
            x=(i-(n-1)/2)*.052*fat;L=(.15-.03*abs(i-1.2))*1.05;cl=pose==1 or(pose==2 and i!=(1))
            P=[(x,0,.17),(x*1.1,-.07,.24),(x*1.05,-.11,.19),(x,-.085,.13)] if cl else [(x,0,.17),(x*1.25,-.012,.17+L*.5),(x*1.4,-.035,.17+L)]
            Q,R=capped(spl(P,8),np.linspace(.031,.025,8)*fat);add(tube_v(Q,R,8),grid_faces(len(Q),8))
        P=[(.07*fat,-.01,.06),(.14*fat,-.04,.12),(.12*fat,-.09,.17)] if pose==1 else [(.07*fat,-.01,.05),(.15*fat,-.03,.11),(.19*fat,-.04,.18)]
        Q,R=capped(spl(P,7),np.linspace(.036,.027,7)*fat);add(tube_v(Q,R,8),grid_faces(len(Q),8))
    o=mesh(np.concatenate(V),F,m);me=o.data;bpy.data.objects.remove(o);_h[k]=me;return me
# ---------- rig ----------
BASE=dict(x=0,y=0,z=0,rz=0,rx=0,ry=0,s=1,sq=1,bx=0,by=0,bz=0,brx=0,bry=0,brz=0,hrx=0,hry=0,hrz=0,hs=1.12,lh=0,lv=0,ld=.82,ll=.15,la=0,eb=1,bh=0,bt=0,bs=0,
 mo=0,mw=0,mr=0,ms=.35,mk=0,mt=0,Lx=-.62,Ly=-.1,Lz=-1.0,Rx=.62,Ry=-.1,Rz=-1.0,Lu=0,Ru=0,Lp=0,Rp=0,FLx=0,FLy=0,FLz=0,FRx=0,FRy=0,FRz=0,red=0,belly=0,bo=0,bw=0,br=0,beye=0,dead=0,sway=0,sway2=0,ear=0,ear2=0,tail=0,trunk=0,trunk2=0,prop=0,vis=1,mono=0,cap=0,blw=0)
class Rig:
    """Rig universal. spec: dict con medidas y colores; extras los pone personajes.py"""
    def __init__(s,sp):
        s.sp=sp;s.root=empty();s.body=empty(s.root,(0,0,sp.get('hip',1.1)));s.hd=sp.get('hip',1.1);s.head=empty(s.body,(0,0,sp['neck']-s.hd));s.hair=empty(s.head,(0,0,sp.get('hairz',.9)))
        s.skin=mat(sp['skin'],.48,bump=sp.get('skb',.0),bscale=60,coat=.06,name='piel_'+sp['n']);s.skin0=np.array(s.skin.node_tree.nodes['Principled BSDF'].inputs[0].default_value[:3])
        s.S=Surf(sp.get('hp',HUM),mz=sp.get('mz',.27));s.S.mesh(s.skin,s.head);s.M=Surf(sp['muz'],sp['muzc'],mz=sp.get('mmz',.3)) if 'muz' in sp else s.S
        if 'muz' in sp:s.M.mesh(mat(sp.get('muzcol',sp['skin']),.6,bump=sp.get('skb',0),bscale=60),s.head)
        ex,ez,R=sp.get('ex',.19),sp.get('ez',.66),sp.get('er',.155);s.eyes=[]
        for g in(-1,1):s.eyes.append(Ojo(s.head,(g*ex,float(s.S.front(g*ex,ez))+R*sp.get('ein',.5),ez),R,sp.get('iris','#5a3a1c'),s.skin if 'lidc' not in sp else mat(sp['lidc'],.5),sp.get('lash',False),g))
        s.brow=[]
        bz=sp.get('bz',ez+R*1.5);bw=sp.get('bw',.15);bt=sp.get('brt',.028);bc=mat(sp.get('browc','#2a1a10'),.7,bump=.4)
        for g in(-1,1):
            e=empty(s.head,(g*ex,float(s.S.front(ex,bz))-.015,bz));u=np.linspace(-1,1,12);X=u*bw;P=np.stack([X,s.S.front(g*ex+X,bz+0*X)-s.S.front(ex,bz)+.0,.035*(1-u*u)],1);tube(P,bt*(1-.55*(u*g*.5+.5))*(1-.3*u*u),bc,e,8,flat=1.0);s.brow.append(e)
        s.mouth=Boca(s.M,s.head,sp.get('mz0',.27),sp.get('mw',.17),sp.get('lip','#a8554a'),sp.get('lr',.02),teeth=sp.get('teeth',True))
        s.sh=np.array(sp.get('sh',(.43,0,2.08)))-[0,0,s.hd];s.al=sp.get('al',1.15);sl=mat(*sp['sleeve']) if 'sleeve' in sp else s.skin;s.arms=[];s.hands=[]
        s.ar=sp.get('ar',(.155,.13,.105));s.hm=mat(sp.get('handc',sp['skin']),.5,name='mano_'+sp['n']) if 'handc' in sp else s.skin
        for g in(0,1):
            s.arms.append(mesh(np.zeros((20*14,3)),grid_faces(20,14),sl,s.body));o=link(bpy.data.objects.new('mano',handmesh(s.hm,0,sp.get('fat',1),sp.get('nf',4),sp.get('paw',False))),s.body);o.rotation_mode='QUATERNION';s.hands.append(o)
        s.cuff=[torus(1,.3,mat(*sp['cuff']),o,(0,0,.0),sc=(sp['cuffr'],)*3) for o in s.hands] if 'cuff' in sp else []
        s.legs=[];s.feet=[]
        if 'leg' in sp:
            lm=mat(*sp['leg']);s.fx=sp.get('fx',.2);s.lr=sp.get('lr_',(.19,.13))
            for g in(0,1):
                s.legs.append(mesh(np.zeros((16*14,3)),grid_faces(16,14),[lm,mat('#f7f7f2',.5)] if 'short' in sp else lm,s.root,mi=[1 if i<sp['short'] else 0 for i in range(15) for _ in range(14)] if 'short' in sp else None));e=empty(s.root);s.feet.append(e);q=sp.get('fs',1)
                if sp.get('pawf'):ell((0,-.08*q,.1*q),(.17*q,.25*q,.12*q),mat(*sp['shoe']),e);[ell((x*q,-.29*q,.08*q),.06*q,mat(*sp['shoe']),e) for x in(-.09,0,.09)]
                else:ell((0,-.1*q,.085*q),(.13*q,.27*q,.11*q),mat(*sp['shoe']),e);ell((0,.03,.14*q),(.12*q,.14*q,.14*q),mat(*sp['shoe']),e);box((0,-.09*q,.02),(.22*q,.44*q,.05),mat(sp.get('sole','#22150e'),.6),e)
        s.h={};s.bellyobj=None;s.fx_=[]
    def limb(s,o,A,B,L,pole,r,nr,ns,bend=1):
        A,B=np.array(A,float),np.array(B,float);d=B-A;l=np.linalg.norm(d)+1e-6
        if l>L*.995:B=A+d/l*L*.995;d=B-A;l=L*.995
        h=math.sqrt(max((L/2)**2-(l/2)**2,0));p=np.array(pole,float);p-=d*(p@d)/(l*l);p/=np.linalg.norm(p)+1e-6;E=(A+B)/2+p*h*bend
        t=np.linspace(0,1,nr-6)[:,None];C=E*1.36-(A+B)*.18;q=(1-t)**2*A+2*t*(1-t)*C+t*t*B
        P,R=capped(q,np.interp(t[:,0],np.linspace(0,1,len(r)),r));o.data.vertices.foreach_set('co',tube_v(P,R,ns).astype('float32').ravel());o.data.update();f=q[-1]-q[-3];return B,f/(np.linalg.norm(f)+1e-9)
    def set(s,p):
        q={**BASE,**s.sp.get('pose',{}),**p};s.last=q;r=s.root;v=q['vis']>.5
        if getattr(s,'_v',None)!=v:
            s._v=v
            for o in s.all():o.hide_render=not v
        if not v:return
        k=q['sq'];r.location=(q['x'],q['y'],q['z']);r.rotation_euler=(D(q['rx']),D(q['ry']),D(q['rz']));w=1/math.sqrt(k);S=q['s'];r.scale=(S*w,S*w,S*k)
        s.body.location=(q['bx'],q['by'],s.hd+q['bz']);s.body.rotation_euler=(D(q['brx']),D(q['bry']),D(q['brz']))
        s.head.rotation_euler=(D(q['hrx']),D(q['hry']),D(q['hrz']));s.head.scale=(q['hs'],)*3
        s.hair.rotation_euler=(D(q['sway2']),D(q['sway']),0)
        for i,e in enumerate(s.eyes):e.set(q['lh'],q['lv'],q['ld'],q['ll'],q['la'],q['dead'],q['eb'])
        ez=s.sp.get('ez',.66);R=s.sp.get('er',.155);bz=s.sp.get('bz',ez+R*1.5)
        for i,b in enumerate(s.brow):g=-1 if i==0 else 1;b.location.z=bz+.09*(q['bh']+g*q['bs'])-.03*max(q['bt'],0);b.rotation_euler=(0,D(-g*q['bt']*24),0)
        s.mouth.set(q['mo'],q['mw'],q['mr'],q['ms'],q['mk'],q['mt']);
        for S_ in {id(s.S):s.S,id(s.M):s.M}.values():
            if S_ is s.M and hasattr(S_,'key'):S_.key.value=s.mouth.jaw/.3
        for i,(h,a) in enumerate(zip('LR',s.arms)):
            g=-1 if i==0 else 1;A=s.sh*[g,1,1];B,f=s.limb(a,A,A*[1,1,1]+(np.array([q[h+'x'],q[h+'y'],q[h+'z']])-[g*.43,0,0])*s.al/1.15,s.al,(g*.9,.55,-.6),s.ar,20,14)
            o=s.hands[i];o.location=B-f*.03;u=q[h+'u']
            n=np.array([0,-1,0.]) if abs(f[1])<.9 else np.array([0,0,-1.]);n=np.array([-g*.5,-.5,0]) if f[2]<-.5 else n
            if u>0:f=f*(1-u)+np.array([g*.45,-.9,.05])*u;f/=np.linalg.norm(f);n=n*(1-u)+np.array([0,0,1.])*u
            n=n-f*(n@f);n/=np.linalg.norm(n)+1e-9;X=np.cross(-n,f)
            M=Matrix(np.stack([X,-n,f],1).tolist());o.rotation_quaternion=M.to_quaternion();o.scale=(-g if u<.5 else g,1,1)
            o.scale=((-1)*g,1,1)
            me=handmesh(s.hm,int(q[h+'p']),s.sp.get('fat',1),s.sp.get('nf',4),s.sp.get('paw',False))
            if o.data!=me:o.data=me
        if s.legs:
            M=Matrix.LocRotScale(s.body.location,s.body.rotation_euler,None)
            for i,h in enumerate(('FL','FR')):
                g=-1 if i==0 else 1;A=M@Vector((g*s.fx*.9,0,s.sp.get('legz',0)));F=np.array([g*s.fx+q[h+'x'],q[h+'y'],q[h+'z']]);L=s.sp.get('ll_',s.hd*1.04)
                s.limb(s.legs[i],A,F+[0,.02,.16*s.sp.get('fs',1)],L,(g*.15,-1,0),s.lr,16,14);s.feet[i].location=F;s.feet[i].rotation_euler=(D(min(0,-60*q[h+'z'])*0+q.get(h+'r',0)),0,D(g*12))
        if s.sp.get('redc') is not None or q['red']>0 or getattr(s,'_r',0)>0:
            c=s.skin0*(1-q['red'])+np.array(s.sp.get('redc') or (.75,.02,.012))*q['red'];setcol(s.skin,c);s._r=q['red']
        for f in s.fx_:f(q)
    def all(s):
        o=[];st=[s.root]
        while st:x=st.pop();o.append(x);st.extend(x.children)
        return o
