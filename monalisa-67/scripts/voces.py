"""Doblaje: TTS -> WORLD (tono/formantes/entonacion) -> wav + visemas.
Uso: TTS_DIR=... python scripts/voces.py [ids...] [--provider elevenlabs]"""
import os,sys,json,glob,numpy as np,pyworld as pw,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R)
from scenes.guion import G
V=json.load(open(R+'/voices/voices.json'));SR=48000;OUT=R+'/voices/wav';os.makedirs(OUT,exist_ok=True)
T=os.environ.get('TTS_DIR',R+'/voices/modelos');_c={}
def piper(txt,v):
    from piper import PiperVoice,SynthesisConfig
    p=v['voice']
    if p not in _c:_c[p]=PiperVoice.load(glob.glob(f'{T}/vits*{p}*/*.onnx')[0])
    a=[c.audio_float_array for c in _c[p].synthesize(txt,SynthesisConfig(speaker_id=v.get('sid'),noise_scale=.6))]
    return np.concatenate(a),_c[p].config.sample_rate
def kokoro(txt,v):
    import onnxruntime as o
    from piper.phonemize_espeak import EspeakPhonemizer
    d=T+'/kokoro-multi-lang-v1_0'
    if 'k' not in _c:
        _c['k']=o.InferenceSession(d+'/model.onnx');_c['v']=np.fromfile(d+'/voices.bin','float32').reshape(54,510,1,256)
        _c['t']={l.rstrip('\n').rsplit(' ',1)[0]:int(l.rstrip('\n').rsplit(' ',1)[1]) for l in open(d+'/tokens.txt',encoding='utf8') if l.strip()}
        _c['e']=EspeakPhonemizer()
    import unicodedata
    ph=' '.join(''.join(s) for s in _c['e'].phonemize('es-419',txt))
    ph=unicodedata.normalize('NFC',ph);ids=[_c['t'][c] for c in ph if c in _c['t']]
    a=_c['k'].run(None,{'tokens':np.array([[0]+ids+[0]],'int64'),'style':_c['v'][v['voice']][len(ids)],'speed':np.array([1.],'float32')})[0]
    return a.ravel(),24000
def elevenlabs(txt,v):
    import requests
    key=os.environ['ELEVENLABS_API_KEY'];vid=os.environ[v['elevenlabs_voice_env']]
    r=requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=pcm_24000',headers={'xi-api-key':key},
      json=dict(text=txt,model_id='eleven_multilingual_v2',voice_settings=dict(stability=v['stability'],similarity_boost=.8,style=v['style'])))
    r.raise_for_status();return np.frombuffer(r.content,'<i2')/32768,24000
def trim(x,sr):
    e=np.convolve(np.abs(x),np.ones(sr//100)/(sr//100),'same');i=np.where(e>.012*max(e.max()/.3,1e-3))[0]
    return x[max(0,i[0]-sr//50):i[-1]+sr//20]
def world(x,sr,v,o):
    x=x.astype('float64').copy(order='C');f0,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=600);f0=pw.stonemask(x,f0,t,sr)
    sp=pw.cheaptrick(x,f0,t,sr);ap=pw.d4c(x,f0,t,sr)
    vo=f0>0;med=np.exp(np.median(np.log(f0[vo])));l=np.zeros_like(f0)
    l[vo]=np.log(f0[vo]/med)*o['rng'];l=np.clip(l,-.65,.75)
    f0=np.where(vo,med*np.exp(l)*2**(o['pitch']/12),0)
    if o.get('wobble'):f0=f0*2**(np.sin(np.arange(len(f0))*.005*2*np.pi*6.5)*o['wobble']/12)
    fr=o['formant'];n=sp.shape[1];s=np.arange(n)/fr
    def warp(a):
        i=np.clip(s,0,n-1);k=i.astype(int);w=i-k;return a[:,k]*(1-w)+a[:,np.minimum(k+1,n-1)]*w
    if fr!=1:sp,ap=warp(sp),warp(ap)
    idx=np.arange(0,len(f0)-1,o['speed'])
    if o.get('siu'):   # alarga la ultima zona sonora y sube/baja el tono
        k=np.where(vo)[0];c=k[int(len(k)*.62)];hold=c+6*np.sin(np.linspace(0,9*np.pi,300))
        idx=np.concatenate([np.arange(0,c,o['speed']),np.clip(hold,0,k[-1]-2),np.arange(c,len(f0)-1)])
        f0[k]=med*2**(o['pitch']/12)
    j=np.round(idx).astype(int);f0,sp,ap=f0[j],sp[j].copy(order='C'),ap[j].copy(order='C')
    if o.get('siu'):
        m=len(f0);f0=f0*2**(np.interp(np.linspace(0,1,m),[0,.15,.3,.8,1],[-3,4,6,4.5,-6])/12)
    y=pw.synthesize(f0.copy(order='C'),sp,ap,sr);return y
VOW={'a':'A','á':'A','e':'E','é':'E','i':'I','í':'I','y':'I','o':'O','ó':'O','u':'U','ú':'U','ü':'U','m':'M','b':'M','p':'M','v':'M','f':'F'}
def visemas(y,txt):
    """curvas 60 Hz: open, wide, round, closed (0..1). Letras ponderadas repartidas en zonas con energia"""
    h=SR//60;n=len(y)//h+1;e=np.array([np.sqrt(np.mean(y[i*h:(i+1)*h]**2)+1e-9) for i in range(n)]);e/=np.percentile(e,92)+1e-6
    act=e>.12;L=[c for c in txt.lower().replace('qu','k').replace('gu','g') if c.isalpha()]
    w=np.array([1.6 if VOW.get(c,'x') in 'AEIOU' else .9 for c in L]);cw=np.concatenate([[0],np.cumsum(w)])/w.sum()
    pr=np.cumsum(act)/max(act.sum(),1);out=np.zeros((n,4))
    S=dict(A=(1,.25,0,0),E=(.62,.7,0,0),I=(.35,1,0,0),O=(.75,-.3,.8,0),U=(.35,-.6,1,0),M=(0,0,.1,1),F=(.12,.2,0,.5),x=(.3,.2,0,0))
    for i in range(n):
        if act[i]:
            c=VOW.get(L[min(np.searchsorted(cw,pr[i],'right')-1,len(L)-1)],'x');out[i]=S[c];out[i,0]*=min(1.1,.45+.6*e[i])
    k=np.array([.2,.6,.2]);return np.stack([np.convolve(out[:,a],k,'same') for a in range(4)],1).round(3)
def main():
    prov='elevenlabs' if 'elevenlabs' in sys.argv else None;want=[a for a in sys.argv[1:] if len(a)==3]
    mf=OUT+'/../manifest.json';M=json.load(open(mf)) if os.path.exists(mf) else {}
    def one(ch,txt,o0):
        v=V[ch];o={k:v.get(k,0) for k in('pitch','formant','rng','speed','growl','wobble')}
        o['pitch']+=o0.get('pitch',0);o['rng']*=o0.get('rng',1);o['speed']*=o0.get('speed',1);o['siu']=o0.get('siu')
        x,sr=(elevenlabs if prov else globals()[v['engine']])(txt,v);x=trim(x,sr)
        if not prov:x=trim(world(x,sr,v,o),sr)
        y=resample_poly(x,SR,sr) if sr!=SR else x
        if o0.get('corte'):   # deja solo la ultima palabra: corta en el silencio de la oclusiva
            e=np.convolve(np.abs(y),np.ones(960)/960,'same');a,b=int(len(y)*.3),int(len(y)*.8);k=a+np.argmin(e[a:b]);y=y[k:].copy();y[:240]*=np.linspace(0,1,240)
        if o['growl']:g=o['growl'];y=y*(1-g*.5+g*.5*np.sign(np.sin(np.arange(len(y))/SR*2*np.pi*52)))+0;y=np.tanh(y/np.abs(y).max()*(1+2*g))
        if o0.get('stutter'):
            k=int(.105*SR);f=np.linspace(1,0,k//3);a=y[:k].copy();a[-len(f):]*=f;b=y[:int(k*1.5)].copy();b[-len(f):]*=f;z=np.zeros
            y=np.concatenate([a,z(int(.16*SR)),a*.9,z(int(.2*SR)),b,z(int(.12*SR)),b*1.05,z(int(.25*SR)),y])
        y=sosfilt(butter(2,70,'high',fs=SR,output='sos'),y);r=np.sqrt(np.mean(y[np.abs(y)>.02*np.abs(y).max()]**2))
        y=np.tanh(y/r*.16*o0.get('gain',1)*1.1)/1.05;return y
    for id,ch,sub,tts,o in G:
        if want and id not in want:continue
        txt=tts or sub
        if ch=='todos':
            cs=('monalisa','giovanni','bebe','perro');ys=[one(c,txt,{}) for c in cs];L=1.1*np.median([len(a) for a in ys]);ys=[one(c,txt,dict(speed=len(a)/L)) for c,a in zip(cs,ys)];n=max(map(len,ys));y=np.zeros(n)
            for a,g in zip(ys,(.75,.6,.35,.5)):y+=np.pad(a,(0,n-len(a)))*g
        else:y=one(ch,txt,o)
        sf.write(f'{OUT}/{id}.wav',y,SR);vt={'v03':'pppupues soy tu perro','t02':'sesenta y siete','r01':'siuuuuuuuuuuuuu','g01':'queee'}.get(id,txt)
        M[id]=dict(ch=ch,sub=sub,dur=round(len(y)/SR,3),vis=visemas(y,vt).tolist());print(id,ch,M[id]['dur'],flush=True)
    json.dump({g[0]:M[g[0]] for g in G if g[0] in M},open(mf,'w'));print('TOTAL',sum(m['dur'] for m in M.values()))
main()
