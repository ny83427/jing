#!/usr/bin/env python3
"""《景》预告片 60 秒版配乐与旁白混音。输出 out/mix_v3.wav"""
import os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; DUR = 75.0; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7); T = np.arange(N) / SR
lp = lambda x, f, o=2: sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
env = lambda pts: np.interp(T, [p[0] for p in pts], [p[1] for p in pts])
def add(sig, t0, g=1.0, pan=0.0, buf=None):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * g * (1 - max(pan, 0)); R[i:i + len(sig)] += sig * g * (1 + min(pan, 0))

# 风
w = bp(lp(rng.normal(0, 1, N), 700), 120, 900) * (0.6 + 0.4 * np.sin(T * 0.7) * np.sin(T * 0.23 + 1))
we = env([(0, 0), (1.5, .5), (4, .25), (14, .3), (25, .25), (34, .15), (38, .2), (48, .35), (55, .5), (64, .25), (68, .3), (72, .15), (75, 0)])
add(w * we * 1.3, 0, pan=.2); add(lp(rng.normal(0, 1, N), 500) * we * .8, 0, pan=-.2)
# 低音持续
dr = (np.sin(2*np.pi*36.7*T) + .6*np.sin(2*np.pi*55*T+.5) + .35*np.sin(2*np.pi*73.4*T+1.1)) * (.85 + .15*np.sin(T*1.3))
de = env([(0, 0), (4, .3), (14, .5), (25, .3), (34, .4), (38, .25), (48, .55), (58, .6), (64, .4), (70.2, .8), (75, 0)])
add(dr * de * .45, 0)
# 弦乐垫
def saw(f, n): t = np.arange(n) / SR; return 2 * ((t * f) % 1) - 1
def pad(fs, dur, cut=900):
    n = int(dur * SR); s = sum(saw(f*d, n) for f in fs for d in (.997, 1, 1.004)); s = lp(s, cut) / (len(fs) * 3)
    a = np.minimum(1, np.arange(n) / (SR * 1.2)) * np.minimum(1, (n - np.arange(n)) / (SR * 1.5)); return s * a
add(pad([73.4, 110, 146.8, 174.6], 10.0, 650), 4.0, .40, -.1)
add(pad([65.4, 98, 130.8, 155.6], 11.4, 800), 14.0, .42, .1)
add(pad([73.4, 110, 146.8, 220], 9.4, 900), 25.0, .40)
add(pad([61.7, 92.5, 123.5, 155.6], 4.4, 700), 34.0, .45)
add(pad([73.4, 110, 146.8, 220], 10.4, 900), 38.0, .40)
add(pad([58.3, 87.3, 116.5, 146.8], 7.4, 1000), 48.0, .5)
add(pad([73.4, 110, 146.8, 220, 293.7], 9.4, 1200), 55.0, .5)
add(pad([73.4, 110, 146.8, 220, 293.7, 440], 5.0, 1500), 64.0, .45)
add(pad([73.4, 110, 146.8, 174.6, 220], 7.0, 900), 68.0, .55)
def bell(f0, dur=5.0):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for r, a, d in ((.5, .5, 1.4), (1, 1, 1), (2, .5, .7), (2.76, .35, .5), (5.4, .2, .3), (8.9, .1, .2)):
        s += a * np.sin(2*np.pi*f0*r*t) * np.exp(-t / (dur * d * .35))
    return s * np.minimum(1, t * 400)
for t0, f in ((0.3, 196), (7.2, 146.8), (14.0, 174.6), (34.0, 130.8), (43.0, 196), (48.0, 155.6), (64.0, 220), (70.2, 146.8)):
    add(bell(f, 6), t0, .28)
def taiko(size=1.0, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = 42 + 90 * np.exp(-t * 18 / size)
    body = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 3.2 / size); hit = lp(rng.normal(0, 1, n), 1800) * np.exp(-t * 45)
    return np.tanh((body + .5 * hit) * 1.6)
seq = [0, .8, 1.2, 1.9, 2.6, 3.0, 3.7]
for base in (14.0, 18.2, 22.0):
    for k, d in enumerate(seq):
        add(taiko(), base + d, .5 * (.6 + .4 * (k % 3 == 0)), pan=rng.uniform(-.2, .2))
for d, g in [(0, 1), (.7, .6), (1.1, .6), (1.8, .8), (2.6, .7), (3.1, .8), (3.8, .85), (4.2, .9), (5.0, 1), (5.8, .8), (6.4, .9)]:
    add(taiko(.9), 48.0 + d, .5 * g, pan=rng.uniform(-.25, .25))
for t0 in (4.0, 25.0, 43.0):
    add(taiko(1.6, 2.6), t0, .4)
add(taiko(1.4, 2.0), 55.0, .45); add(taiko(2.4, 4.0), 70.2, .8)
n = int(2.5 * SR); tt = np.arange(n) / SR
add(np.sin(2*np.pi*np.cumsum(30 + 40*np.exp(-tt*2))/SR) * np.exp(-tt*1.2), 70.2, .55)
n = int(1.2 * SR); tt = np.arange(n) / SR; riser = bp(rng.normal(0, 1, n), 400, 5000) * (tt / 1.2) ** 2.5
add(riser, 69.0, .3); add(riser * .8, 12.8, .25); add(riser * .7, 46.8, .25)
def pluck(f, dur=2.4, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        j = i % p; out[i] = buf[j]; buf[j] = .996 * (bright * buf[j] + (1 - bright) * buf[(j + 1) % p])
    return lp(out * np.exp(-np.arange(n) / SR * 1.2), 3500)
D3, F3, G3, A3, C4, D4, F4 = 146.8, 174.6, 196.0, 220.0, 261.6, 293.7, 349.2
for t0, f in [(1.5, D4), (2.6, A3), (7.6, D4), (8.0, C4), (8.4, A3), (8.9, D4), (9.3, C4), (9.7, A3), (10.1, G3),
              (25.8, A3), (26.4, D4), (27.0, C4), (27.6, A3), (28.6, G3), (29.0, A3), (30.0, D4), (30.5, F4), (31.0, D4), (31.8, C4), (32.8, A3),
              (39.6, D4), (40.4, A3), (41.4, C4), (43.6, A3), (44.4, D4), (45.6, C4),
              (58.6, A3), (59.2, D4), (59.8, F4), (60.6, D4), (61.6, C4), (62.6, A3), (63.6, G3),
              (65.0, A3), (65.8, D4), (66.8, F4)]:
    add(pluck(f), t0, .3, pan=rng.uniform(-.35, .35))
add(pluck(D3, 4) + pluck(A3, 4), 70.8, .3)
def reverb(x):
    y = x.copy()
    for d, g in ((.031, .32), (.047, .28), (.071, .24), (.113, .2), (.167, .16), (.233, .12), (.31, .09)):
        k = int(d * SR); y[k:] += x[:-k] * g
    return lp(y, 6000)
mus = np.stack([reverb(L), reverb(np.roll(R, 37))], 1); mus /= np.max(np.abs(mus)) + 1e-9

mix = np.tanh(mus * 0.9 * 1.3) / np.tanh(1.3)
mix *= np.minimum(1, (N - np.arange(N)) / (SR * 1.5))[:, None]
mix = mix / np.max(np.abs(mix)) * 0.92
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
sf.write(os.path.join(HERE, "out/mix_v3.wav"), mix, SR, subtype="PCM_16"); print("ok")
