import sys,os,numpy as np;from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=lambda n,s:ImageFont.truetype(f'{R}/assets/fonts/{n}.ttf',s)
im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size;oil=im.filter(ImageFilter.ModeFilter(7)).filter(ImageFilter.SHARPEN);a=np.asarray(oil)/255.*[1.05,.98,.82]
g=ImageOps.grayscale(im.filter(ImageFilter.GaussianBlur(1.5)));x=np.asarray(g,float);e=np.hypot(*np.gradient(x));e=np.clip(e/14,0,1);sk=np.array([.93,.87,.74])*(1-.75*e[...,None])
rng=np.random.default_rng(1);yy=np.arange(h)[:,None]/h;n=np.cumsum(rng.normal(0,1,w));n=(n-np.linspace(n[0],n[-1],w));n/=np.abs(n).max();edge=.56+.05*n+.035*np.sin(np.arange(w)/17);m=np.clip((edge[None]-yy)*40,0,1)[...,None]
Image.fromarray((np.clip(a*m+sk*(1-m),0,1)*255).astype('uint8')).save(R+'/textures/cuadro.png')
W,H=710,1480;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
for y in range(H):t=y/H;d.line([(0,y),(W,y)],fill=(int(70+90*t),int(40+30*t),int(150-20*t)))
c=lambda y,t,f,col='white':d.text((W/2,y),t,font=f,fill=col,anchor='mm')
c(250,'15:06',F('anton',190));c(385,'martes 13, año 1503',F('anton',44))
d.rounded_rectangle((60,520,W-60,1000),50,fill=(20,18,34));d.rounded_rectangle((150,600,540,760),30,outline='white',width=12);d.rectangle((552,645,575,715),fill='white');d.rounded_rectangle((170,620,170+int(350*.67),740),14,fill=(70,220,110));c(880,'67%',F('luckiest-guy',190))
d.rounded_rectangle((40,1060,W-40,1230),36,fill=(238,236,245));d.text((75,1085),'MAMÁ',font=F('anton',44),fill=(30,25,50));d.text((75,1150),'mija mire antes de cruzar',font=F('anton',44),fill=(80,75,100));im.save(R+'/textures/pantalla.png')
