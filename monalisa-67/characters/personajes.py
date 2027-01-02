"""Elenco. Cada funcion devuelve un Rig con su vestuario, pelo y accesorios."""
from scripts.motor import *
def hz(s,P):return np.asarray(P,float)-[0,0,s.sp.get('hairz',.9)]
def lock(s,P,r0,r1,m,n=16,fl=.75,ns=10):
    Q=hz(s,spl(P,n));t=np.linspace(0,1,n);return tube(Q,(r0*(1-t)+r1*t)*(.55+.45*np.sin(np.minimum(t*2.2+.35,math.pi/2))),m,s.hair,ns,flat=fl)
def hair(c,st=(9,9,1.2),r=.42):return mat(c,r,bump=.35,stripes=st,coat=.12)
def nose(s,w=.075,l=.1,z=.45,m=None,br=.035):
    m=m or s.skin;y=float(s.S.front(0,z));ell((0,y-.03,z),(w,l,w*.85),m,s.head)
    for g in(-1,1):ell((g*w*.75,y-.01,z-.012),(w*.55,l*.6,w*.5),m,s.head)
    tube(spl([(0,float(s.S.front(0,z+.27))+.03,z+.27),(0,float(s.S.front(0,z+.14))-.0,z+.14),(0,y-.05,z+.01)],8),np.linspace(br*.8,br*1.3,8),m,s.head,10)
def ears(s,z=.55,r=.1,m=None):
    w=float(s.S.f[0](z))
    for g in(-1,1):ell((g*(w+.02),.05,z),(r*.45,r*.8,r*1.25),m or s.skin,s.head,(0,D(g*12),D(-g*20)));ell((g*(w+.045),.0,z),(r*.28,r*.5,r*.85),m or s.skin,s.head,(0,D(g*12),D(-g*20)))
def dress(s,prof,m,skin_z=None,fold=.05,nf=14):
    ms=[mat(*m) if isinstance(m,tuple) else m,s.skin];return lathe(prof,ms,s.body,fold=fold,nf=nf,mats=[(-9,0)]+([(skin_z,1)] if skin_z else []),loc=(0,0,-s.hd))
def belt(s,z,rx,ry,th,m,cy=0):return torus(1,th/max(rx,ry),m,s.body,(0,cy,z-s.hd),sc=(rx,ry,max(rx,ry)))
GOLD=lambda:mat('#e8b53a',.22,1)
def part(k,face):  # mascara de pelo: k(x)=linea del flequillo
    return lambda x,y,z:np.maximum(smooth(-.03,.05,z-k(x)),smooth(-.02,.14,y-face))
def monalisa(police=0):
    s=Rig(dict(n='mona',skin='#eebb8e',neck=2.3,iris='#6b4522',lash=True,er=.165,ex=.195,browc='#3a2416',brt=.014,bw=.13,bz=.93,lip='#b5483f',lr=.024,mw=.15,sleeve=('#b98a35',.55,0,0,.22,40),cuff=('#e8b53a',.3,1),cuffr=.075,sh=(.40,0,2.0),ar=(.17,.15,.085),pose=dict(ms=.55)))
    dr=('#1f4a3c',.6,0,0,.22,40);dress(s,[(.02,.72,.66),(.5,.58,.52),(1.,.42,.36),(1.32,.325,.28),(1.7,.42,.33),(1.95,.45,.29),(2.1,.36,.23),(2.2,.2,.17),(2.3,.135,.135),(2.5,.125,.125)],dr,2.03,.055,13)
    belt(s,2.03,.415,.265,.026,GOLD());belt(s,1.33,.335,.29,.03,GOLD())
    for i in range(11):
        a=D(-160+i*14);ell((.43*math.cos(a),.275*math.sin(a)-.01,1.99-s.hd),.022,mat('#f6eed8',.15,coat=1),s.body)
    nose(s,.055,.075,.44,br=.028)
    h=hair('#3b2114');s.S.cap(h,s.head,part(lambda x:1.07-1.9*np.abs(x)**1.7-.02,.02),1.12,.92,.01,60)
    for g in(-1,1):
        for i,(x,y,r,l) in enumerate([(.47,-.13,.1,.0),(.53,0,.13,-.08),(.5,.17,.15,-.1),(.34,.36,.17,-.1),(.13,.46,.17,-.1)]):
            w=.05*(1 if i%2 else -1);lock(s,[(g*x*.72,y*.8-.02,1.0),(g*(x+.02),y,.6),(g*(x+.05+w),y-.02,.2),(g*(x+.02-w),y-.03,-.15),(g*(x+.05+w),y-.06,-.42+l)],r,.03,h)
    torus(.5,.014,GOLD(),s.head,(0,.03,1.0),(D(8),0,0),(.96,1.02,1))
    # barriga con bebe
    e=empty(s.body,(0,-.17,1.5-s.hd));B=Surf([(-.43,.01,.01,.01),(-.38,.2,.2,.2),(-.2,.37,.38,.3),(0,.43,.44,.3),(.2,.37,.38,.3),(.38,.2,.2,.2),(.43,.01,.01,.01)],p=2,mz=-.1);B.mesh(mat(*dr),e,jaw=False)
    bm=Boca(B,e,-.1,.13,'#123028',.02);ee=[Ojo(e,(g*.13,-.37,.1),.085,'#39a0d8',mat('#2b6150',.6),False,g) for g in(-1,1)]
    def fx(q):
        b=max(q['belly'],.001);e.scale=(b,)*3
        for o in s.all_belly:o.hide_render=b<.05
        if b>=.05:
            bm.set(q['bo'],q['bw'],q['br'],.3)
            for x in ee:x.set(q['lh']*.3,0,1.05*q['beye'],.1,0,0);x.base.scale=(max(q['beye'],.01),)*3;[setattr(o,'hide_render',True) for o in x.x]
    s.all_belly=[];st=[e]
    while st:x=st.pop();s.all_belly.append(x);st+=list(x.children)
    s.fx_.append(fx)
    mk=empty(s.head,(0,0,.62));mm=mat('#6b4020',.7,bump=.4)
    for g in(-1,1):ell((g*.63,-.02,.12),(.2,.09,.22),mm,mk);ell((g*.64,-.085,.12),(.13,.05,.15),mat('#e8b08a',.5),mk)
    def fm(q):
        mk.scale=(max(q['mono'],.001),)*3
        for o in mk.children:o.hide_render=q['mono']<.02
    s.fx_.append(fm);return s
def leonardo(police=0):
    c=('#1d3f8f',.5,0,0,.3,30) if police else ('#7c1f2b',.6,0,0,.22,40)
    s=Rig(dict(n='leo'+str(police),skin='#e8b088',neck=2.38,hip=1.1,iris='#3f7f96',browc='#b9b2a6',brt=.042,bw=.16,bz=.93,lip='#b5675a',mw=.16,mz0=.25,sleeve=c,cuff=('#f1e6cf',.6),cuffr=.1,sh=(.46,0,2.08),ar=(.19,.18,.14)))
    dress(s,[(.02,.66,.6),(.6,.55,.5),(1.2,.44,.38),(1.7,.48,.37),(2.02,.48,.31),(2.18,.36,.24),(2.28,.18,.17),(2.5,.14,.14)],c,2.24,.045,12)
    nose(s,.085,.13,.44,br=.045);h=hair('#cfc8ba',(8,8,1.1));ears(s)
    s.S.cap(h,s.head,part(lambda x:1.0+0*x,.06),1.1,.92,.012,50)
    for g in(-1,1):
        for i,(x,y,r) in enumerate([(.5,.02,.12),(.5,.2,.15),(.36,.38,.17),(.13,.46,.17)]):
            w=.06*(1 if i%2 else -1);lock(s,[(g*x*.8,y,.95),(g*(x+.05),y,.55),(g*(x+.1+w),y,.15),(g*(x+.06-w),y-.02,-.12),(g*(x+.13+w),y-.05,-.3)],r,.03,h)
    # barba: mechones que nacen bajo la boca; bigote encima
    be=empty(s.head)
    for i in range(13):
        u=(i-6)/6;x=.4*u;z0=.13+.36*abs(u)**2;y=float(s.S.front(x,z0))+.02;L=.75-.38*abs(u)
        for k in(0,1):tube(spl([(x,y+.05*k,z0+.03),(x*.95,y-.1+.06*k,z0-.15),(x*.7+.03*math.sin(i*2.1),y-.08+.08*k,z0-.15-L*.45),(x*.35+.03*math.sin(i*3),y-.06+.06*k,z0-.15-L*.8)],10),np.array([.05,.075,.085,.085,.08,.072,.06,.045,.03,.012]),h,be,8)
    for g in(-1,1):tube(spl([(g*.01,float(s.S.front(0,.345))-.035,.35),(g*.1,float(s.S.front(.1,.34))-.045,.345),(g*.2,float(s.S.front(.2,.29))-.04,.29),(g*.29,float(s.S.front(.29,.22))-.06,.17)],10),[.03,.045,.05,.05,.046,.042,.035,.028,.018,.008],h,be,8)
    def fb(q):be.rotation_euler=(D(4*q['mo']),0,D(q['sway']*.3))
    s.fx_.append(fb)
    if police:
        n=mat('#16306e',.45);ell((0,.03,1.2),(.6,.62,.16),n,s.head,(D(-6),0,0));lathe([(0,.5,.52),(.16,.5,.52)],mat('#0b1838',.4),s.head,loc=(0,.02,1.0));ell((0,-.5,1.02),(.36,.24,.035),mat('#050505',.08,coat=1),s.head,(D(14),0,0))
        torus(.07,.025,GOLD(),s.head,(0,-.53,1.15),(D(90),0,0));text('67',.13,GOLD(),s.head,(0,-.56,1.15),ext=.015);ell((.24,-.37,1.86-s.hd),(.09,.03,.11),GOLD(),s.body);belt(s,1.3,.47,.4,.05,mat('#111111',.3));box((0,-.42,1.3-s.hd),(.16,.06,.13),GOLD(),s.body)
    else:
        b=mat('#3a1830',.75,bump=.5);ell((.07,.06,1.24),(.64,.62,.15),b,s.head,(D(-8),D(9),0));torus(.47,.045,b,s.head,(0,.03,1.07),(D(-4),D(3),0));tube([(.1,.05,1.37),(.12,.05,1.47)],.025,b,s.head)
        belt(s,1.28,.46,.4,.035,mat('#3b2413',.5));belt(s,1.98,.4,.33,.02,GOLD(),-.05);ell((0,-.42,1.83-s.hd),(.07,.03,.07),GOLD(),s.body)
    return s
def legs_h(c,shoe,**k):return dict(leg=c,shoe=shoe,**k)
def tors(s,c,w=.44,d=.31,z0=.95,sh=2.02,skin=2.16,hw=.36,**k):return dress(s,[(z0,hw*.5,d*.5),(z0+.08,hw,d*.95),(1.35,w*.86,d*.95),(1.75,w*1.0,d*1.05),(sh,w*1.02,d*.92),(2.14,w*.72,d*.7),(2.22,.17,.16),(2.45,.13,.13)],c,skin,0,**k)
def liso():
    c=('#d99a2b',.5,0,0,.22,40);s=Rig(dict(n='liso',skin='#f2c39c',neck=2.3,iris='#3f8f5a',browc='#a8791f',brt=.03,lip='#c0685c',mw=.19,sleeve=c,cuff=('#fff4dc',.6),cuffr=.09,sh=(.43,0,2.02),ar=(.2,.17,.1),**legs_h(('#7a2f6a',.55),('#4b2a18',.4)),pose=dict(ms=.8,ld=.62)))
    tors(s,c);belt(s,1.05,.37,.31,.04,mat('#4b2a18',.5));nose(s,.07,.14,.46)
    for i in range(5):ell((0,-.335+.0*i,1.9-i*.16-s.hd),.03,GOLD(),s.body)
    for k in range(3):belt(s,2.19+.04*k,.24-.02*k,.23-.02*k,.035,mat('#fff8ea',.7))
    h=hair('#e6bd55',(14,14,.4),.3);s.S.cap(h,s.head,part(lambda x:.93+0*x,.02),1.13,.92,.006,80)
    for i in range(19):   # pelo liso liso
        a=D(-38+i*(256/18));x,y=.53*math.cos(a),.03+.53*math.sin(a);lock(s,[(x*.9,y*.9,.95),(x*1.04,y*1.04,.5),(x*1.05,y*1.05,.05),(x*1.08,y*1.08,-.12)],.1,.075,h,8,.6)
    b=mat('#7a2f6a',.7,bump=.4);ell((-.05,.05,1.24),(.58,.56,.12),b,s.head,(D(-6),D(-10),0));tube(spl([(.3,0,1.25),(.5,.1,1.6),(.75,.3,1.75)],10),[.02,.06,.09,.1,.1,.09,.08,.06,.04,.01],mat('#f4f4ee',.7,bump=.5),s.head,8,flat=.25);return s
def madre():
    c=('#5b3a5e',.65,0,0,.22,40);s=Rig(dict(n='madre',skin='#e0a67c',neck=2.25,iris='#4a3420',lash=True,er=.14,browc='#5f5148',brt=.03,bz=.88,lip='#9c3f3c',mw=.16,sleeve=c,cuff=('#efe4cf',.6),cuffr=.09,sh=(.46,0,1.98),ar=(.2,.19,.12),fat=1.08,pose=dict(ms=-.5,ld=.6,bt=.35)))
    dress(s,[(.02,.78,.72),(.6,.68,.62),(1.1,.55,.48),(1.35,.48,.43),(1.7,.54,.45),(1.95,.49,.34),(2.1,.34,.25),(2.2,.17,.16),(2.4,.14,.14)],c,2.14,.045,13)
    lathe([(.2,.34,.03,-.74),(.8,.36,.03,-.63),(1.34,.3,.03,-.44)],mat('#efe4cf',.7,bump=.3),s.body,loc=(0,0,-s.hd));belt(s,1.34,.49,.44,.04,mat('#efe4cf',.7));nose(s,.08,.12,.44)
    h=hair('#6d5f57');s.S.cap(h,s.head,part(lambda x:1.02-1.2*np.abs(x)**2,.05),1.08,.93,.01,50);ell((0,.28,1.35),(.25,.25,.22),h,s.head)
    w=mat('#f5ecd9',.75,bump=.35);s.S.cap(w,s.head,lambda x,y,z:smooth(-.05,.05,y-.02+.3*(z-.8)*(z<.8))*smooth(.0,.1,z-.15),1.17,.9,.008,26)
    gl=mat('#caa24a',.25,1)
    for g in(-1,1):torus(.17,.014,gl,s.head,(g*.19,float(s.S.front(.19,.6))-.13,.62),(D(90),0,0))
    tube([(-.03,-.6,.64),(.03,-.6,.64)],.014,gl,s.head)
    o=s.hands[1];ch=empty(o,(0,-.03,.18));r=mat('#e0457b',.45);v=box((0,0,.16),(.2,.05,.5),r,ch,bev=.09);tube(spl([(-.1,0,.16),(0,-.13,.25),(.1,0,.16)],8),.022,mat('#ffd23f',.4),ch)
    def f(q):
        for x in ch.children:x.hide_render=q['prop']<.5
    s.fx_.append(f);return s
def giovanni():
    c=('#27305e',.45,0,0,.4,26);s=Rig(dict(n='gio',skin='#dc9f70',neck=2.36,iris='#3c2412',browc='#17100c',brt=.04,bz=.91,lip='#b06052',mw=.18,sleeve=('#f7f2e6',.7,0,0,.5,14),cuff=('#f7f2e6',.7),cuffr=.1,sh=(.46,0,2.06),ar=(.2,.21,.12),**legs_h(('#1d1b22',.5),('#3a1d12',.25)),pose=dict(ms=.1)))
    tors(s,c,.47,.33,skin=2.04);nose(s,.07,.12,.45);ears(s)
    lathe([(1.5,.03,.02,-.355),(1.8,.13,.03,-.335),(2.06,.2,.04,-.27),(2.17,.16,.04,-.17)],s.skin,s.body,loc=(0,0,-s.hd))
    for g in(-1,1):tube(spl([(g*.03,-.365,1.47-s.hd),(g*.15,-.37,1.8-s.hd),(g*.24,-.25,2.12-s.hd),(g*.18,.02,2.24-s.hd)],10),.045,mat('#f7f2e6',.7),s.body,8)
    h=hair('#1d130e',(10,10,2),.25);s.S.cap(h,s.head,part(lambda x:.98-.25*x,.1),1.1,.92,.012,40)
    for i in range(12):
        x=-.3+i*.055;tube(spl([(x,-.28,1.02),(x+.05,-.5,1.22),(x+.12,-.35,1.42),(x+.14,.05,1.35),(x+.1,.35,1.1)],12),[.03,.08,.11,.13,.13,.13,.13,.12,.11,.1,.08,.04],h,s.head,8)
    for g in(-1,1):tube(spl([(g*.02,float(s.S.front(0,.35))-.015,.355),(g*.11,float(s.S.front(.11,.345))-.02,.35),(g*.19,float(s.S.front(.19,.33))-.02,.325)],8),[.014,.018,.02,.019,.017,.014,.01,.005],h,s.head,8)
    cp=lathe([(.45,.72,.2,.42),(1.2,.6,.2,.33),(1.9,.5,.2,.18),(2.12,.36,.16,.12)],mat('#8d1230',.5,bump=.4),s.body,loc=(0,0,-s.hd),fold=.06,nf=9);return s
def mayra():
    c=('#c31432',.3,0,0,.25,18,.3);s=Rig(dict(n='mayra',skin='#cf8f62',neck=2.34,iris='#2f1b10',lash=True,er=.155,browc='#120b08',brt=.026,bz=.9,lip='#c11f3a',lr=.027,mw=.15,sleeve=c,sh=(.41,0,2.03),ar=(.17,.15,.11),**legs_h(('#17161c',.35),('#0c0b0e',.2),lr_=(.17,.11)),pose=dict(ms=-.15,ld=.66,bt=.5)))
    tors(s,c,.42,.3,skin=2.14);tube(spl([(0,-.33,1.0-s.hd),(0,-.35,1.7-s.hd),(0,-.27,2.05-s.hd)],8),.012,GOLD(),s.body);belt(s,1.03,.37,.31,.035,mat('#0c0b0e',.3));box((0,-.33,1.03-s.hd),(.14,.05,.1),GOLD(),s.body)
    lathe([(1.45,.05,.02,-.345),(2.1,.14,.03,-.215)],mat('#141318',.6),s.body,loc=(0,0,-s.hd));nose(s,.058,.08,.44,br=.028)
    h=hair('#120c12',(14,14,.5),.22);s.S.cap(h,s.head,part(lambda x:1.06-1.5*np.abs(x-.12)**1.6,.03),1.12,.92,.008,70)
    for i in range(17):
        a=D(-30+i*15);x,y=.5*math.cos(a),.04+.52*math.sin(a);lock(s,[(x*.85,y*.85,1.0),(x*1.05,y*1.05,.5),(x*1.08,y*1.08,.0),(x*1.1+.02*math.sin(i*2),y*1.02,-.55-.03*(i%3))],.115,.05,h,12,.6)
    for g in(-1,1):torus(.1,.013,GOLD(),s.head,(g*.53,-.12,.3),(D(90),0,D(60)))
    o=s.hands[1];gn=empty(o,(0,-.1,.14));t=mat('#ffb300',.3,coat=.6);p=mat('#19b8c9',.3,coat=.6)   # lanzador de juguete
    tube([(0,0,-.05),(0,0,.45)],.1,t,gn,16);tube(np.array([(0,0,.42),(0,0,.5),(0,0,.66),(0,0,.74)]),[.1,.1,.2,.24],p,gn,18,cap=False);ell((0,-.13,.15),(.13,.13,.17),mat('#ff4fa0',.2,coat=1),gn);torus(.24,.03,mat('#ff4fa0',.3),gn,(0,0,.74));box((0,.15,.0),(.1,.2,.1),p,gn)
    def f(q):
        for x in gn.children:x.hide_render=q['prop']<.5
    s.fx_.append(f);return s
def cr7():
    c=('#d3122a',.45,0,0,.2,40);s=Rig(dict(n='cr7',skin='#c98a58',neck=2.42,iris='#4b2d16',browc='#1c120c',brt=.032,bz=.89,bw=.15,er=.14,lip='#a85a48',mw=.2,hp=[(0,.17,.2,.14),(.08,.33,.38,.26),(.25,.44,.45,.42),(.45,.47,.45,.5),(.65,.48,.45,.55),(.85,.48,.45,.55),(1.05,.42,.4,.46),(1.18,.25,.24,.27),(1.25,.01,.01,.01)],sleeve=('#c98a58',.45),sh=(.52,0,2.1),ar=(.19,.155,.1),leg=('#c98a58',.45),shoe=('#25e06b',.25),lr_=(.27,.29,.28,.145,.15,.14,.13),short=8,pose=dict(ms=.7)))
    dress(s,[(.95,.25,.2),(1.05,.37,.31),(1.35,.39,.3),(1.8,.53,.36),(2.06,.56,.33),(2.2,.38,.24),(2.28,.2,.19),(2.55,.16,.16)],c,2.24,0);belt(s,2.26,.2,.19,.03,mat('#ffd34a',.4))
    w=mat('#f7f7f2',.5)
    for g in(-1,1):
        e=empty(s.body);tube([(g*.5,0,2.1-s.hd),(g*.72,-.03,1.86-s.hd)],[.215,.235],mat(*c),e,16)
        ell((g*.52,-.17,.52),.028,mat('#dff4ff',.02,coat=1,emis=.6),s.head)
    text('7',.5,w,s.body,(0,-.385,1.66-s.hd),ext=.02);lathe([(.84,.2,.2),(.9,.42,.34),(1.0,.44,.37),(1.12,.38,.32)],w,s.body,loc=(0,0,-s.hd));nose(s,.07,.12,.45);ears(s)
    h=hair('#1a110c',(12,12,3),.2);s.S.cap(h,s.head,part(lambda x:1.0-.5*x**2,.12),1.07,.93,.01,50)
    for i in range(9):
        for k in range(3):x=-.32+i*.08;tube(spl([(x,-.3+k*.2,1.08+.06*k-.5*x*x),(x*1.05,-.38+k*.22,1.27+.05*k-.4*x*x),(x*1.1+.03,-.3+k*.25,1.42+.03*k-.4*x*x)],6),[.05,.065,.06,.045,.03,.01],h,s.head,7)
    def f(q):
        pass
    return s
def maduro():
    c=('#f07818',.6,0,0,.35,24);s=Rig(dict(n='maduro',skin='#c98d60',neck=2.45,iris='#33200f',browc='#15100d',brt=.045,bz=.9,bw=.17,er=.13,lip='#9c5547',mw=.17,mz0=.22,hp=[(0,.25,.24,.2),(.08,.42,.4,.32),(.25,.55,.47,.48),(.45,.56,.47,.54),(.65,.52,.46,.57),(.85,.49,.45,.56),(1.05,.42,.4,.46),(1.18,.25,.24,.27),(1.25,.01,.01,.01)],sleeve=c,sh=(.58,0,2.1),ar=(.23,.2,.14),fat=1.15,**legs_h(c,('#2b2b2b',.5),fx=.25,lr_=(.27,.18)),pose=dict(ms=-.2,ld=.66)))
    dress(s,[(.85,.3,.3),(1.0,.52,.48),(1.35,.6,.58,-.04),(1.7,.61,.5),(2.05,.6,.38),(2.22,.42,.28),(2.32,.24,.22),(2.6,.2,.2)],c,2.28,0);text('67',.3,mat('#1a1208',.6),s.body,(.25,-.53,1.82-s.hd),ext=.01,rot=(D(78),0,D(12)))
    nose(s,.1,.15,.46,br=.05);ears(s,.55,.11);h=hair('#14100f',(10,10,2),.25);s.S.cap(h,s.head,part(lambda x:.99+.12*x,.1),1.09,.93,.012,40)
    for g in(-1,1):   # el bigote
        for k in range(3):tube(spl([(g*.01,float(s.S.front(0,.35))-.05,.35+.02*k),(g*.13,float(s.S.front(.13,.34))-.07,.35+.015*k),(g*.26,float(s.S.front(.26,.3))-.05,.27),(g*.33,float(s.S.front(.33,.26))-.03,.2)],10),[.04,.055,.06,.062,.06,.055,.045,.035,.022,.01],h,s.head,8)
    return s
def conejo():
    f='#f4ece0';s=Rig(dict(n='conejo',skin=f,skb=.5,hip=.72,neck=1.5,iris='#c9367a',er=.2,ex=.21,ez=.62,lash=False,browc='#a89684',brt=.022,bz=1.0,lip='#8a5a55',lr=.01,mw=.11,muz=[(0,.01,.01,.01),(.03,.12,.12,.1),(.13,.21,.2,.15),(.22,.17,.17,.12),(.29,.01,.01,.01)],muzc=(0,-.36,.17),mmz=.12,mz0=.25,sleeve=(f,.7,0,0,.5,60),sh=(.3,0,1.35),al=.72,ar=(.1,.09,.075),paw=True,fat=.8,leg=(f,.7,0,0,.5,60),shoe=(f,.7,0,0,.4,60),pawf=True,sole=f,fx=.18,lr_=(.17,.1),fs=1.1,pose=dict(ms=.6)))
    m=s.skin;dress(s,[(.35,.1,.1),(.45,.3,.28),(.8,.37,.33),(1.2,.31,.26),(1.45,.2,.18),(1.55,.14,.13)],(f,.7,0,0,.5,60),None,0);ell((0,-.22,.82-s.hd),(.24,.16,.3),mat('#ffffff',.8),s.body);ell((0,-.58,.43),(.05,.04,.035),mat('#e8618c',.25,coat=.6),s.head)
    b=mat('#3468d8',.45);[ell((g*.12,-.27,1.45-s.hd),(.13,.05,.085),b,s.body,(0,D(g*12),0)) for g in(-1,1)];ell((0,-.3,1.45-s.hd),.05,b,s.body);ell((0,.3,.65-s.hd),.14,mat('#ffffff',.8,bump=.6),s.body)
    s.er=[]
    for g in(-1,1):
        e=empty(s.head,(g*.19,.05,1.1));tube(spl([(0,0,0),(g*.05,0,.4),(g*.1,.02,.85)],12),[.08,.1,.12,.13,.135,.135,.13,.125,.115,.1,.08,.05],m,e,12,flat=.5);tube(spl([(0,-.045,.1),(g*.05,-.05,.42),(g*.09,-.03,.75)],10),[.04,.06,.07,.078,.08,.08,.075,.065,.05,.03],mat('#f5a3b8',.5),e,10,flat=.4);s.er.append(e)
    def fx(q):s.er[0].rotation_euler=(D(q['sway2']*1.6),D(-8+q['ear']+q['sway']*1.5),0);s.er[1].rotation_euler=(D(q['sway2']*1.6+q['ear2']*.5),D(8+q['ear2']+q['sway']*1.5),0)
    s.fx_.append(fx);return s
def perro():
    f='#c98a4a';h=hair('#cfc8ba',(8,8,1.1));s=Rig(dict(n='perro',skin=f,skb=.5,hip=.75,neck=1.62,iris='#3f7f96',er=.175,ex=.2,ez=.72,browc='#b9b2a6',brt=.045,bz=1.04,lip='#3a221a',lr=.016,mw=.2,mw_=1,muz=[(0,.01,.01,.01),(.04,.17,.3,.1),(.16,.25,.38,.2),(.3,.2,.33,.18),(.38,.01,.01,.01)],muzc=(0,-.34,.14),muzcol='#ecd0a2',mmz=.14,mz0=.27,sleeve=(f,.7,0,0,.5,60),sh=(.33,0,1.42),al=.85,ar=(.15,.125,.1),paw=True,leg=(f,.7,0,0,.5,60),shoe=('#ecd0a2',.7,0,0,.4,60),pawf=True,sole=f,fx=.22,lr_=(.19,.12),pose=dict(ms=.7,Lx=-.5,Rx=.5,Lz=-.75,Rz=-.75)))
    dress(s,[(.35,.12,.12),(.47,.36,.36),(.85,.42,.4),(1.3,.36,.3),(1.58,.24,.2),(1.7,.17,.16)],(f,.7,0,0,.5,60),None,0);ell((0,-.28,.9-s.hd),(.28,.16,.38),mat('#ecd0a2',.75,bump=.5),s.body)
    ell((0,-.73,.45),(.1,.075,.07),mat('#16100e',.12,coat=1),s.head);tg=ell((0,0,0),.01,mat('#e8657a',.35,coat=.4),s.head)
    for i in range(7):u=(i-3)/3;x=.15*u;tube(spl([(x,-.5+.05*abs(u),.2),(x*.9,-.6+.06*abs(u),.02),(x*.4,-.55,-.22+.1*abs(u))],8),[.03,.05,.055,.052,.045,.036,.024,.01],h,s.head,8)
    for g in(-1,1):tube(spl([(g*.03,-.7,.375),(g*.14,-.67,.37),(g*.26,-.55,.3),(g*.35,-.5,.22)],10),[.025,.035,.04,.04,.038,.034,.03,.022,.014,.006],h,s.head,8)
    s.er=[]
    for g in(-1,1):
        e=empty(s.head,(g*.4,.05,1.02));tube(spl([(0,0,0),(g*.2,0,-.05),(g*.27,-.03,-.4),(g*.22,-.05,-.68)],12),[.09,.12,.14,.15,.155,.155,.15,.15,.145,.13,.11,.07],mat('#7a4a22',.7,bump=.5,bscale=50),e,12,flat=.45);s.er.append(e)
        for k in range(2):tube(spl([(g*.42,.15+.15*k,.9),(g*.5,.2+.15*k,.4),(g*.45,.2+.15*k,0),(g*.55,.15+.15*k,-.2)],10),[.06,.09,.1,.1,.1,.09,.08,.07,.05,.02],h,s.head,8)
    b=mat('#3a1830',.75,bump=.5);ell((.07,.06,1.24),(.6,.58,.15),b,s.head,(D(-8),D(9),0));torus(.43,.045,b,s.head,(0,.03,1.09),(D(-4),D(3),0));tube([(.1,.05,1.37),(.12,.05,1.47)],.025,b,s.head)
    belt(s,1.56,.27,.24,.05,mat('#7c1f2b',.5));ell((0,-.28,1.46-s.hd),(.08,.03,.08),GOLD(),s.body)
    tl=empty(s.body,(0,.35,.62-s.hd));tube(spl([(0,0,0),(0,.3,.12),(0,.45,.5),(0,.35,.75)],12),[.08,.08,.08,.08,.08,.08,.075,.07,.065,.055,.045,.025],mat(f,.7,bump=.5,bscale=60),tl)
    def fx(q):
        tl.rotation_euler=(0,D(q['tail']),D(q['tail']));s.er[0].rotation_euler=(D(q['sway2']),D(-q['ear']+q['sway']*1.4),0);s.er[1].rotation_euler=(D(q['sway2']),D(q['ear2']+q['sway']*1.4),0)
    s.fx_.append(fx);return s
def elefante():
    f='#8fa3b8';s=Rig(dict(n='elefante',skin=f,skb=.35,hip=.85,neck=1.78,iris='#6a4a9c',er=.15,ex=.3,ez=.86,browc='#56677a',brt=.035,bz=1.13,bw=.14,lip='#6d7f92',lr=.022,mw=.24,mz0=.26,mz=.28,teeth=False,hp=[(0,.25,.28,.2),(.1,.5,.48,.4),(.35,.68,.58,.58),(.65,.7,.58,.66),(.95,.64,.54,.62),(1.2,.48,.42,.48),(1.38,.24,.22,.25),(1.45,.01,.01,.01)],sleeve=(f,.55,0,0,.35,40),sh=(.56,0,1.55),al=.95,ar=(.25,.23,.19),paw=True,fat=1.45,leg=(f,.55,0,0,.35,40),shoe=(f,.55,0,0,.35,40),pawf=True,sole='#6d7f92',fx=.36,lr_=(.3,.24),fs=1.35,pose=dict(ms=.7,ld=.72)))
    dress(s,[(.35,.2,.2),(.5,.62,.6),(.95,.76,.74),(1.4,.68,.6),(1.75,.42,.36),(1.9,.28,.26)],(f,.55,0,0,.35,40),None,0);ell((0,-.42,.95-s.hd),(.5,.36,.52),mat('#c9d5e0',.6,bump=.3),s.body)
    s.er=[]
    for g in(-1,1):
        e=empty(s.head,(g*.58,.1,.85));ell((g*.48,0,-.05),(.56,.07,.62),s.skin,e);ell((g*.46,-.055,-.07),(.43,.04,.48),mat('#e9a6b4',.55),e);s.er.append(e)
        tube(spl([(g*.24,-.48,.36),(g*.3,-.72,.3),(g*.3,-.88,.42)],8),np.linspace(.06,.015,8),mat('#fff6e0',.25,coat=.5),s.head)
    P0=26;tr=mesh(np.zeros(((P0+6)*16,3)),grid_faces(P0+6,16),s.skin,s.head);tp=ell((0,0,0),(.05,.03,.05),mat('#d98a9c',.5),s.head)
    b=mat('#f2c230',.4);lathe([(1.34,.3,.3),(1.42,.28,.28),(1.8,.22,.22),(1.82,.01,.01)],mat('#c8283c',.5),s.head,loc=(.1,.02,0));torus(.36,.04,mat('#c8283c',.5),s.head,(.1,.02,1.38),sc=(1,1,.5));belt_=torus(.285,.03,b,s.head,(.1,.02,1.45))
    def fx(q):
        t=np.linspace(0,1,P0);a=-.35+(.9+q['trunk']*-1.0)*-1.0*0+t*0  # angulo acumulado
        cu=q['trunk'];ang=D(20)-np.clip(t*2.2,0,1)*D(75)+smooth(.45,1,t)*D(150+cu*70)+cu*D(55)*smooth(0,.5,t);L=1.25/P0;side=D(q['trunk2'])*smooth(0,.8,t)+.28*np.sin(t*3)
        d=np.stack([np.sin(side)*np.ones(P0),-np.cos(ang)*np.cos(side),np.sin(ang)*np.cos(side)],1);p=np.array([0,-.5,.62])+np.cumsum(d,0)*L;R=.17-.1*t**.8+.006*np.sin(t*70);Q,RR=capped(p,R);tr.data.vertices.foreach_set('co',tube_v(Q,RR,16).astype('float32').ravel());tr.data.update();tp.location=p[-1]+d[-1]*.055
        for i,e in enumerate(s.er):g=-1 if i==0 else 1;e.rotation_euler=(0,D(q['sway']*1.2),D(g*(-18-(q['ear'] if i==0 else q['ear2']))))
    s.fx_.append(fx);return s
def krampus():
    f='#6b3fa8';s=Rig(dict(n='krampus',skin=f,skb=.6,neck=2.35,iris='#ffb300',er=.14,browc='#2c1550',brt=.05,bz=.92,lip='#2c1550',lr=.02,mw=.2,mz0=.22,muz=[(0,.01,.01,.01),(.04,.17,.3,.1),(.16,.25,.36,.2),(.32,.19,.3,.18),(.42,.01,.01,.01)],muzc=(0,-.32,.1),muzcol='#9a77cf',mmz=.14,sleeve=('#15141a',.25,0,0,.25,14,.3),cuff=('#e8b53a',.25,1),cuffr=.1,handc=f,sh=(.47,0,2.03),ar=(.2,.17,.13),**legs_h(('#3b2266',.7,0,0,.7,40),('#1a1412',.3)),pose=dict(ms=.9,mk=.3)))
    tors(s,('#15141a',.25,0,0,.25,14,.3),.48,.35,skin=2.18);lathe([(1.0,.1,.03,-.35),(1.7,.17,.04,-.35),(2.1,.2,.04,-.27)],mat('#9a77cf',.8,bump=.9,bscale=30),s.body,loc=(0,0,-s.hd))
    for g in(-1,1):
        u=np.linspace(0,1,30);a=u*5.6;r=.36*(1-.62*u);tube(np.stack([g*(.3+.35*u+.12*np.sin(a*.5)),.08+.0*u-.28*np.sin(a)*(1-.5*u),1.12+r*(1-np.cos(a))*.75+.05],1),.13*(1-.85*u)*(1+.1*np.sin(u*75))+.008,mat('#d9c7a0',.4,bump=.3,bscale=12),s.head,12)
        for i,c in enumerate(['#ff3b3b','#3bff6a','#ffd93b','#3bb4ff']):
            k=5+i*6;ell((g*(.3+.35*u[k]+.12*math.sin(a[k]*.5)),.08-.28*math.sin(a[k])*(1-.5*u[k])-.12,1.2+r[k]*(1-math.cos(a[k]))*.75),.045,mat(c,.2,emis=3),s.head)
        tube(spl([(g*.45,.05,.75),(g*.72,0,.72),(g*.9,-.03,.58)],8),[.07,.1,.11,.11,.1,.08,.05,.02],s.skin,s.head,10,flat=.45)
        box((g*.2,-.6,.68),(.34,.05,.24),mat('#050507',.22),s.head,(0,D(-g*6),D(g*10)),.06);tube([(g*.36,-.56,.7),(g*.5,-.05,.72)],.018,mat('#050507',.1),s.head)
    tube([(-.05,-.63,.72),(.05,-.63,.72)],.022,mat('#050507',.1),s.head);ell((0,-.68,.42),(.1,.06,.06),mat('#1b0e2e',.15,coat=1),s.head)
    for i in range(7):x=(i-3)*.045;tube(spl([(x,-.5,.14),(x*.9,-.55,-.08),(x*.3,-.48,-.36+.02*abs(i-3))],8),[.03,.045,.045,.042,.036,.028,.018,.008],hair('#2c1550'),s.head,7)
    h=hair('#2c1550',(9,9,3));s.S.cap(h,s.head,lambda x,y,z:np.maximum(smooth(.95,1.05,z+.0*x),smooth(.1,.2,y)),1.1,.93,.03,30)
    for i in range(17):a=D(188+i*(164/16));torus(.045,.014,GOLD(),s.body,(.31*math.cos(a),-.1+.3*math.sin(a),2.12-.32*abs(math.sin(a))**2-s.hd),(D(90*(i%2)),0,a+math.pi/2),sc=(1.3,1,1))
    text('67',.36,GOLD(),s.body,(0,-.46,1.66-s.hd),ext=.045);return s
def flan():
    f='#f3c768';hp=[(0,.5,.5,.5),(.03,.72,.7,.7),(.1,.76,.74,.74),(.5,.69,.67,.67),(.95,.6,.58,.58),(1.2,.54,.52,.52),(1.27,.44,.42,.42),(1.3,.01,.01,.01)]
    s=Rig(dict(n='flan',skin=f,hip=.5,neck=.5,hp=hp,mz=.38,mz0=.4,iris='#2f9a8a',er=.17,ex=.22,ez=.78,ein=.3,browc='#6b3410',brt=.03,bz=1.08,lip='#c07a2a',lr=.016,mw=.19,hairz=0,sleeve=(f,.25,0,0,0,30,.5),sh=(.66,0,1.0),al=.75,ar=(.085,.07,.06),fat=.85,leg=('#7a3d12',.4),shoe=('#3a1d0c',.25),fx=.26,lr_=(.09,.075),pose=dict(ms=.8,Lz=-.7,Rz=-.7)))
    s.skin.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.22;s.skin.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.5
    c=mat('#8a3a08',.06,coat=1);s.S.cap(c,s.head,lambda x,y,z:smooth(-.04,.03,z-(1.13-.1*np.sin(np.arctan2(y,x)*7+1)-.06*np.sin(np.arctan2(y,x)*3))),1.045,.93,0,1,70,130,.5)
    ell((.05,0,1.42),.12,mat('#d01030',.1,coat=1),s.head);tube(spl([(.05,0,1.5),(.1,0,1.65),(.22,0,1.75)],6),.014,mat('#3c7a2a',.5),s.head)
    for g in(-1,1):tube(spl([(g*.01,-.72,.545),(g*.12,-.73,.56),(g*.24,-.7,.54),(g*.3,-.69,.62)],10),[.02,.03,.034,.033,.03,.026,.02,.016,.011,.005],mat('#6b3410',.5),s.head,8)
    [ell((g*.13,-.77,.1),(.13,.05,.085),mat('#c0203c',.4),s.head,(0,D(g*12),0)) for g in(-1,1)];ell((0,-.8,.1),.045,mat('#c0203c',.4),s.head)
    o=s.hands[1];em=empty(o,(0,-.06,.25));u=np.linspace(0,math.pi,18);V=[];n=18;ba=mat('#e0a04a',.5,bump=.4,bscale=14)
    ell((0,0,0),(.24,.09,.15),ba,em)
    for i in range(12):a=math.pi*(i/11);ell((.24*math.cos(a),0,.03+.14*math.sin(a)),.035,ba,em)
    def fx(q):
        s.head.scale=(1+.0*q['sway'],1,1);s.head.rotation_euler[1]+=D(q['sway']*.8)
        for x in em.children:x.hide_render=q['prop']<.5
    s.fx_.append(fx);return s
ELENCO=dict(monalisa=monalisa,liso=liso,madre=madre,elefante=elefante,conejo=conejo,leonardo=leonardo,perro=perro,giovanni=giovanni,mayra=mayra,krampus=krampus,cr7=cr7,maduro=maduro,flan=flan,policia=lambda:leonardo(1))
