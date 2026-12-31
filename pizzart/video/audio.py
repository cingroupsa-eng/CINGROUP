"""Banda sonora original de "A new way to order": sintetizada desde cero, sin muestras ni terceros.
120 BPM: cada corte de escena (5, 12, 20, 28, 36, 43 s) cae en un pulso. Los sonidos de interfaz salen de los toques reales (cues.json).
Uso: python audio.py <cues.json> <salida.wav>"""
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR, DUR = 48000, 50.0; N = int(SR * DUR); rng = np.random.default_rng(7); B = 0.5
cues = json.load(open(sys.argv[1]))
f = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, fc, kind="low", o=2): return sosfilt(butter(o, np.array(fc) / (SR / 2), kind, output="sos"), x)
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]; b[i:i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.414; b[i:i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.414
def adsr(n, a, r):
    e = np.ones(n); A, R = int(a * SR), int(r * SR); e[:A] = np.linspace(0, 1, A) ** 1.5; e[-R:] *= np.linspace(1, 0, R) ** 1.8; return e
def saw(fr, t, ph=0.0):  # con armónicos limitados: sin aliasing
    x = np.zeros_like(t)
    for k in range(1, int(min(24, 9000 / fr)) + 1): x += np.sin(2 * np.pi * fr * k * t + ph * k) / k
    return x * 0.55
def sweep_noise(d, f0, f1, q=0.6):  # ruido con filtro que se desplaza
    n = int(d * SR); x = rng.standard_normal(n + 2048); out = np.zeros(n); H = 1024; w = np.hanning(2 * H)
    for i in range(0, n - 2 * H, H):
        fc = f0 * (f1 / f0) ** (i / n); s = np.fft.rfft(x[i:i + 2 * H] * w); fr = np.fft.rfftfreq(2 * H, 1 / SR) + 1
        out[i:i + 2 * H] += np.fft.irfft(s * np.exp(-(np.log(fr / fc) / q) ** 2))
    return out / (np.abs(out).max() + 1e-9)

# ── Armonía: Am9 · Fmaj7 · C · G, un compás (2 s) cada uno
CH = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 60, 64, 67], [55, 59, 62, 66 - 2, 69]]; ROOT = [33, 29, 36, 31]
pad, bass, pluck, drum, fx, ui, deep = (bus() for _ in range(7))
def chord(t): return int(((t - 5 + 200) // 2) % 4)
# colchón
for s in np.arange(-1, 50, 2.0):
    c = chord(s + 0.01) if 5 <= s < 43 else (0 if s < 5 else 2)
    t = T(2.9); e = adsr(len(t), 0.5, 1.2); g = 0.4 if s < 5 else 0.55 if s < 12 else 0.68 if s < 20 else 0.8 if s < 43 else 0.75
    for i, m in enumerate(CH[c]):
        for d, p in ((-0.09, -0.8), (0.07, 0.8)): put(pad, saw(f(m + d), t, rng.random() * 6) * e, s, 0.05 * g, p * (0.4 + i * 0.12))
fc = np.interp(np.arange(0, 50, 0.25), [0, 5, 12, 28, 36, 40, 43, 50], [350, 900, 1300, 2100, 2600, 4200, 1500, 500])
out = np.zeros_like(pad); step = int(0.25 * SR); lo = [filt(pad[:, c], f0) for f0 in () for c in ()]
bank = {k: np.stack([filt(pad[:, c], k) for c in (0, 1)], 1) for k in (350, 900, 2000, 4500)}; ks = np.array(list(bank))
fs = np.interp(np.arange(N) / SR, np.arange(0, 50, 0.25), fc)
for a, b in zip(ks[:-1], ks[1:]):
    w = np.clip((np.log(np.clip(fs, a, b)) - np.log(a)) / (np.log(b) - np.log(a)), 0, 1); m = ((fs >= a) & (fs < b)) if b != ks[-1] else fs >= a
    out += (bank[a] * (1 - w)[:, None] + bank[b] * w[:, None]) * m[:, None]
pad = out
# graves de la intro y del cierre
t = T(5.4); put(deep, (np.sin(2 * np.pi * f(33) * t) + 0.4 * np.sin(2 * np.pi * f(45) * t)) * adsr(len(t), 2.2, 0.8), 0, 0.12)
def impact(t0, g=1.0, d=3.0):
    t = T(d); fr = 38 + 70 * np.exp(-t * 14); put(deep, np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 2.1)), t0, 0.55 * g)
    put(fx, filt(rng.standard_normal(len(t)), 2600) * np.exp(-t * 3.2), t0, 0.12 * g)
def riser(t1, d, g=1.0): x = sweep_noise(d, 300, 7000, 0.5); put(fx, x * np.linspace(0, 1, len(x)) ** 2.4, t1 - d, 0.16 * g)
def whoosh(t0, d=0.8, g=1.0, p=0.0):
    n = int(d * SR); e = np.sin(np.pi * np.linspace(0, 1, n) ** 0.75) ** 2.2
    x = np.concatenate([sweep_noise(d * 0.55, 350, 3800), sweep_noise(d * 0.6, 3800, 500)])[:n]; x = np.pad(x, (0, n - len(x))) * e
    for k, q in ((0, -1), (int(0.05 * SR), 1)): put(fx, x, t0 - d * 0.5 + k / SR, 0.17 * g, 0.7 * (p if p else q))
# batería
def kick(t0, g=1.0):
    t = T(0.34); fr = 46 + 110 * np.exp(-t * 38); put(drum, np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(fr) / SR)) * np.exp(-t * 11) + 0.18 * filt(rng.standard_normal(len(t)), 5000) * np.exp(-t * 260), t0, 0.62 * g)
def hat(t0, g=1.0, d=60, p=0.2): t = T(0.16); put(drum, filt(rng.standard_normal(len(t)), 7500, "high") * np.exp(-t * d), t0, 0.075 * g, p)
def clap(t0, g=1.0):
    t = T(0.28); x = filt(rng.standard_normal(len(t)), [1100, 4200], "band"); e = sum(np.where(t >= k, np.exp(-(t - k) * 34), 0) for k in (0, 0.011, 0.023)) / 2
    put(drum, x * e, t0, 0.3 * g, -0.05)
beats = np.arange(5, 43, B)
for i, b in enumerate(beats):
    brk = 42 <= b
    if b >= 7 and not brk: kick(b, 0.8 if b < 12 else 1)
    if b >= 12 and i % 2 == 1 and not brk: clap(b, 0.8 if b < 20 else 1)
    if b >= 9: hat(b + 0.25, 1.0 if b >= 20 else 0.7, 38)
    if b >= 20:
        for s, g in ((0.125, 0.35), (0.375, 0.45)): hat(b + s, g, 90, -0.3)
    if b >= 36 and not brk: hat(b, 0.5, 50, 0.4)
for k, s in enumerate(np.arange(42, 43, 0.125)): clap(s, 0.25 + 0.09 * k)
# bajo sincopado
for b in np.arange(7, 43, 2.0):
    r = ROOT[chord(b)]
    for s, d in ((0, 0.42), (0.75, 0.22), (1.25, 0.3), (1.5, 0.4)):
        if b + s >= 42.4: continue
        t = T(d); x = filt(saw(f(r + 12), t), 520) + 0.9 * np.sin(2 * np.pi * f(r) * t); put(bass, np.tanh(x) * adsr(len(t), 0.006, 0.08), b + s, 0.24)
# punteo: motivo que crece
PAT = [0, 2, 4, 3, 1, 4, 2, 3]
def note(m, t0, g, p, br=1.0):
    t = T(0.55); x = np.sin(2 * np.pi * f(m) * t + 1.6 * br * np.exp(-t * 16) * np.sin(2 * np.pi * f(m) * 2 * t)) * np.exp(-t * 8.5); x[:60] *= np.linspace(0, 1, 60); put(pluck, x, t0, g, p)
for i, s in enumerate(np.arange(5, 43, 0.25)):
    if s < 9 and i % 2: continue
    c = CH[chord(s)]; note(c[PAT[i % 8]] + 12, s, 0.10 + (0.03 if s >= 20 else 0) + (0.02 if i % 4 == 0 else 0), 0.55 * np.sin(i * 1.3), 1 + 0.6 * (s >= 28))
    if s >= 36 and i % 2 == 0: note(c[PAT[(i + 3) % 8]] + 24, s, 0.05, -0.6 * np.sin(i), 0.7)
MEL = [(0, 76), (0.75, 79), (1.5, 74), (2, 72), (2.75, 76), (3.5, 74), (4, 72), (4.75, 67), (5.5, 71), (6, 74), (6.75, 71)]
for base in (20.0 + 1, 29.0, 37.0):  # línea cantable, alineada a los acordes
    base = 5 + round((base - 5) / 8) * 8
    for s, m in MEL:
        if base + s < 42.5: note(m + 0, base + s, 0.13, 0.0, 1.8)
# intro: tres notas, y acorde final con cola
for s, m in ((1.0, 69), (2.0, 76), (3.0, 72), (3.5, 71)): note(m, s, 0.12, 0.3 * (m - 72) / 4, 1.2)
for s, g in ((43, 1.0), (47, 0.75)):
    for i, m in enumerate([48, 55, 60, 64, 67, 72, 76] if s == 47 else [45, 52, 57, 60, 64, 67, 71]): note(m + 12, s + i * 0.035, 0.12 * g, (i - 3) / 5, 1.0)
for i, m in enumerate((79, 84, 88)): note(m, 47.6 + i * 0.12, 0.07, 0.4 * (i - 1), 0.5)
# transiciones
impact(0.9, 0.42, 3.5); riser(5, 2.4); impact(5, 1.0)
for c, g in ((12, 0.9), (20, 0.9), (28, 1.0), (36, 1.0)): riser(c, 1.0, 0.55); whoosh(c, 0.9, g); impact(c, 0.5, 1.6)
riser(43, 1.6, 1.1); impact(43, 1.15, 4); impact(47, 0.6, 3)
for t0, g in cues.get("whoosh", []): whoosh(t0, 0.5, g * 0.6)
# interfaz
def tap(t0, g=1.0):
    t = T(0.09); put(ui, np.sin(2 * np.pi * (1250 + 900 * np.exp(-t * 120)) * t) * np.exp(-t * 75) + 0.3 * filt(rng.standard_normal(len(t)), 4000, "high") * np.exp(-t * 400), t0, 0.2 * g)
def pop(t0, up=1.0): t = T(0.16); fr = 420 + 520 * up * (1 - np.exp(-t * 30)); put(ui, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 26), t0, 0.2, 0.2)
def chime(t0):
    for i, m in enumerate((76, 81, 88)):
        t = T(0.7); put(ui, np.sin(2 * np.pi * f(m) * t) * np.exp(-t * 7), t0 + i * 0.07, 0.085, 0.3 * (i - 1))
for t0 in cues["taps"]: tap(t0)
for t0 in cues["pops"]: pop(t0)
for t0 in cues["chimes"]: chime(t0)
for t0 in cues["ticks"]: tap(t0, 0.35)
# ── Mezcla: ambiente, compresión lateral con el bombo y límite
ir_t = T(2.4); ir = np.stack([filt(rng.standard_normal(len(ir_t)), 5200) * np.exp(-ir_t * 2.6) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
rev = lambda b, g: np.stack([fftconvolve(b[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * g
def echo(b, d=0.375, fb=0.42, n=5):
    o = np.zeros_like(b); k = int(d * SR)
    for i in range(1, n): o[k * i:] += np.roll(b, i % 2, axis=1)[: N - k * i] * fb ** i
    return o
duck = np.ones(N)
for b in beats:
    if 7 <= b < 42: i = int(b * SR); n = int(0.32 * SR); duck[i:i + n] = np.minimum(duck[i:i + n], 0.42 + 0.58 * np.linspace(0, 1, n) ** 1.3)
duck = duck[:, None]; pluck += echo(pluck)
for b in (pad, pluck, fx): b[:] = np.stack([filt(b[:, c], 130, "high") for c in (0, 1)], 1)
music = pad * duck * 1.0 + rev(pad, 0.5) * duck + pluck * (0.6 + 0.4 * duck) + rev(pluck, 0.45) + bass * duck + drum + rev(drum, 0.05) + deep
music[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
mix = music * 0.9 + fx + rev(fx, 0.3) + ui + rev(ui, 0.18)
tail = np.ones(N); k = int(1.5 * SR); tail[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 1.4
mix = np.tanh(mix * 1.15) * tail[:, None]; mix /= np.abs(mix).max() / 0.9
wavfile.write(sys.argv[2], SR, (mix * 32767).astype(np.int16)); print("rms por tramo", [round(float(20 * np.log10(np.sqrt((mix[int(a * SR):int(b * SR)] ** 2).mean()))), 1) for a, b in ((0, 5), (5, 12), (12, 20), (20, 28), (28, 36), (36, 43), (43, 50))])
