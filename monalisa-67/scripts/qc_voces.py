"""QC: transcribe cada voz con Whisper-small y compara. Uso: ASR_DIR=... qc_voces.py i n"""
import sys,os,json,difflib,re,numpy as np,soundfile as sf,sherpa_onnx as s,unicodedata
from scipy.signal import resample_poly
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R);from scenes.guion import G
d=os.environ['ASR_DIR'];i,n=map(int,sys.argv[1:3])
r=s.OfflineRecognizer.from_whisper(encoder=d+'/small-encoder.int8.onnx',decoder=d+'/small-decoder.int8.onnx',tokens=d+'/small-tokens.txt',language='es',num_threads=1)
c=lambda t:re.sub('[^a-z0-9 ]','',unicodedata.normalize('NFD',t.lower().replace('sesenta y siete','67'))).strip()
for g in G[i::n]:
    if len(sys.argv)>3 and g[0] not in sys.argv[3:]:continue
    x,sr=sf.read(f'{R}/voices/wav/{g[0]}.wav');x=np.pad(resample_poly(x,1,3),8000).astype('float32')
    st=r.create_stream();st.accept_waveform(16000,x);r.decode_stream(st);t=st.result.text
    q=difflib.SequenceMatcher(None,c(g[3] or g[2]),c(t)).ratio();print(f'{q:.2f} {g[0]} {g[1]}: {t}',flush=True)
