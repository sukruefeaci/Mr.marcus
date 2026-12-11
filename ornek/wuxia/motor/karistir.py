# Genel ses karıştırıcı: diyaloglar + kodla üretilen müzik/efekt + ducking + loudnorm.
# Kullanım: python3 motor/karistir.py <disari.json> <bolum_klasoru> <cikis.wav>
# disari.json: {sure, sesler:[{t, dosya, ic?}], muzik:{ruh?, tohum?}, efektler:[{t, tip}]}
import json, subprocess, sys
import numpy as np

SR = 44100
js, klasor, cikis = sys.argv[1], sys.argv[2], sys.argv[3]
D = json.load(open(js))
DUR = float(D["sure"]) + 0.5
N = int(SR * DUR)
ayar = D.get("muzik") or {}
rng = np.random.default_rng(int(ayar.get("tohum", 7)))


def oku(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def ekle(buf, sig, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * g


def renkli_gurultu(n, kesim):
    """FFT ile alçak geçiren gürültü (uzun süreler için hızlı)."""
    x = rng.normal(0, 1, n).astype(np.float32)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1 / (1 + (f / kesim) ** 2)
    y = np.fft.irfft(X, n).astype(np.float32)
    return y / (np.abs(y).max() + 1e-6)


def zarf_takip(x, pencere=0.25):
    """Konuşma zarfı: blok RMS + yumuşatma."""
    b = int(SR * 0.02); m = len(x) // b
    r = np.sqrt((x[:m * b].reshape(m, b) ** 2).mean(1))
    k = max(1, int(pencere / 0.02)); r = np.convolve(r, np.ones(k) / k, "same")
    z = np.repeat(r, b); z = np.pad(z, (0, len(x) - len(z)), "edge")
    return z / (z.max() + 1e-6)


def tel(f, d=2.2, parlak=.5):
    """Karplus-Strong telli çalgı (guzheng benzeri)."""
    n = int(SR * d); L = int(SR / f); b = rng.uniform(-1, 1, L).astype(np.float32)
    y = np.zeros(n, np.float32); i = 0
    while i < n:
        k = min(L, n - i); y[i:i + k] = b[:k]
        b = 0.996 * (parlak * b + (1 - parlak) * np.roll(b, -1)); i += k
    return y * np.exp(-np.arange(n) / SR * 1.4)


def davul():
    n = int(SR * 1.2); tt = np.arange(n) / SR
    f = 55 + 70 * np.exp(-tt * 18)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4.5) + rng.normal(0, .3, n) * np.exp(-tt * 40)).astype(np.float32)


def kilic():
    n = int(SR * .6); tt = np.arange(n) / SR
    c = renkli_gurultu(n, 6000) - renkli_gurultu(n, 900) * .5
    c *= np.sin(np.pi * tt / .6) ** 2
    for f in [2650, 3900, 5200]: c += 0.25 * np.sin(2 * np.pi * f * tt) * (tt / .6) ** 2
    n2 = int(SR * 1.4); t2 = np.arange(n2) / SR
    cin = sum(a * np.sin(2 * np.pi * f * t2) for f, a in [(2093, .5), (3140, .3), (4186, .2), (6280, .1)]) * np.exp(-t2 * 3)
    return np.concatenate([c, cin.astype(np.float32) * .8]).astype(np.float32)


def adim():
    n = int(SR * .12); tt = np.arange(n) / SR
    return (renkli_gurultu(n, 700) * np.exp(-tt * 45)).astype(np.float32)


def hisirti():
    n = int(SR * 1.0); tt = np.arange(n) / SR
    return (renkli_gurultu(n, 3000) * np.sin(np.pi * tt) ** 2).astype(np.float32)


# --- müzik ---
t = np.arange(N, dtype=np.float32) / SR
muzik = np.zeros(N, np.float32)
# akor ilerlemesi (D minör pentatonik etrafında), her 12 sn
kokler = [73.42, 65.41, 58.27, 87.31]
for bi, t0 in enumerate(np.arange(0, DUR, 12.0)):
    f0 = kokler[bi % len(kokler)]; i0, i1 = int(t0 * SR), min(N, int((t0 + 13.5) * SR))
    tt = t[i0:i1] - t0; e = np.minimum(1, tt / 2) * np.minimum(1, np.maximum(0, (13.5 - tt) / 1.5))
    for m, a in [(1, .3), (1.5, .16), (2, .08)]:
        muzik[i0:i1] += (a * np.sin(2 * np.pi * f0 * m * tt + .3 * np.sin(2 * np.pi * .4 * tt))).astype(np.float32) * e
# telli ezgi: pentatonik, cümleler halinde
penta = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3, 261.6, 220.0]
notlar = {f: tel(f) for f in penta}
yog = {"gerilim": .55, "huzur": .8, "aksiyon": 1.2}.get(ayar.get("ruh", "gerilim"), .7)
zaman = 0.4
while zaman < DUR - 2:
    cumle = rng.integers(3, 7)
    for _ in range(cumle):
        f = penta[rng.integers(0, len(penta))]; ekle(muzik, notlar[f], zaman, .28)
        zaman += rng.choice([.35, .5, .7]) / yog
    zaman += rng.uniform(2.5, 6) / yog
# rüzgâr ambiyansı
muzik += renkli_gurultu(N, 400) * (0.18 + 0.08 * np.sin(2 * np.pi * .05 * t)).astype(np.float32)
ekle(muzik, davul(), 0, .9)

efekt = np.zeros(N, np.float32)
uret = {"davul": (davul, .8), "kilic": (kilic, .4), "adim": (adim, .25), "hisirti": (hisirti, .3)}
for e in D.get("efektler", []):
    if e.get("tip") in uret: fn, g = uret[e["tip"]]; ekle(efekt, fn(), e["t"], g * e.get("g", 1))

# --- konuşmalar ---
ses = np.zeros(N, np.float32)
for s in D.get("sesler", []):
    v = oku(f"{klasor}/{s['dosya']}"); v = v / (np.abs(v).max() + 1e-6) * .85
    if s.get("ic"):  # iç ses: yakın, kısa yankılı
        y = v.copy()
        for d, g in [(.09, .35), (.17, .22), (.29, .12)]: y[int(d * SR):] += v[:len(v) - int(d * SR)] * g
        v = y / np.abs(y).max() * .8
    ekle(ses, v, s["t"])

z = zarf_takip(ses)
kis = 1 - .65 * np.clip(z * 3, 0, 1)
mix = ses + muzik * .32 * kis + efekt * (1 - .3 * np.clip(z * 3, 0, 1))
mix = mix / (np.abs(mix).max() + 1e-6) * .9
raw = (mix * 32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "2", cikis], input=raw, check=True)
print("karışım:", cikis, f"{DUR:.1f} sn")
