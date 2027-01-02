import sys,glob,os;from PIL import Image,ImageDraw
d,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]);F=sorted(x for x in glob.glob(d+'/*.jpg') if not os.path.basename(x).startswith('tmp'));F=[f for f in F if len(sys.argv)<5 or os.path.basename(f)[:3] in sys.argv[4].split(',')]
w,h=(int(sys.argv[5]) if len(sys.argv)>5 else 225),0;h=w*16//9;im=Image.new('RGB',(n*w,-(-len(F)//n)*h))
for i,f in enumerate(F):q=Image.open(f).resize((w,h));ImageDraw.Draw(q).text((4,4),os.path.basename(f)[:-4],fill='yellow');im.paste(q,(i%n*w,i//n*h))
im.save(o,quality=90)
