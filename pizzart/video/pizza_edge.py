"""Limpia el recorte de la pizza (fondo original azul) y suaviza su contorno. python pizza_edge.py entrada.png salida.png"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates, median_filter
a = np.asarray(Image.open(sys.argv[1]).convert("RGBA")).astype(float); H, W = a.shape[:2]
ok = (a[..., 3] > 200) & (a[..., 2] < a[..., 0] * 1.02) & (a[..., :3].sum(-1) > 90)
ys, xs = np.nonzero(a[..., 3] > 200); cy, cx = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2
th = np.linspace(-np.pi, np.pi, 1440, endpoint=False); rr = np.arange(0, W * 0.6)
yy, xx = cy + np.outer(np.sin(th), rr), cx + np.outer(np.cos(th), rr)
hit = map_coordinates(ok.astype(float), [yy, xx], order=0); edge = np.array([rr[h > 0.5].max() for h in hit]) - 5
sm = gaussian_filter1d(median_filter(edge, 61, mode="wrap"), 9, mode="wrap")
sm = np.maximum(sm, gaussian_filter1d(np.maximum(sm, np.percentile(sm, 45)), 60, mode="wrap") * 0.992)  # rellena muescas
Y, X = np.mgrid[0:H, 0:W]; r = np.hypot(Y - cy, X - cx); t = np.arctan2(Y - cy, X - cx)
lim, sol = np.interp(t, th, sm, period=2 * np.pi), np.interp(t, th, np.minimum(edge, sm), period=2 * np.pi)
k = np.where(r > sol - 4, (sol - 4 - (r - sol + 4)) / np.maximum(r, 1), 1)  # fuera de lo sano, refleja la corteza
out = np.stack([map_coordinates(a[..., c], [cy + (Y - cy) * k, cx + (X - cx) * k], order=1) for c in range(3)], -1)
out[..., 2] = np.minimum(out[..., 2], np.maximum(out[..., 0], out[..., 1]))
Image.fromarray(np.dstack([out, np.clip((lim - r) / 1.6 + 0.5, 0, 1) * 255]).astype("uint8")).save(sys.argv[2])
