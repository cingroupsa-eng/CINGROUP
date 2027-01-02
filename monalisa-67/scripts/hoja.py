import sys,os,time;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
import scripts.motor as M;from scripts.motor import *
import scripts.escena as E
from characters.personajes import ELENCO
names=sys.argv[2].split(',');E.reset(720 if len(names)>1 else 540,540 if len(names)>1 else 720,int(sys.argv[3]) if len(sys.argv)>3 else 12);E.luces((0,0,2));E.mundo('#8fb0d8','#f4d9b8')
ell((0,0,-60),60,mat('#c9a98a',.8));E.cam((0,-13 if len(names)>1 else -6.4,2.4),(0,0,1.85 if len(names)>1 else 2.5),50 if len(names)>1 else 60)
for i,n in enumerate(names):
    r=ELENCO[n]();p=dict(x=(i-(len(names)-1)/2)*2.3,rz=(-12 if i%2 else 12) if len(names)>1 else 14);p.update(eval(sys.argv[4]) if len(sys.argv)>4 else {});r.set(p)
t=time.time();E.render(sys.argv[1]);print('t',time.time()-t)
