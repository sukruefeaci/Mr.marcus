# Müzik + efekt sentezi ve seslerle karıştırma (yalnızca numpy).
import numpy as np, subprocess, json
SR, DUR = 44100, 10.0
N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(3)
def oku(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def ekle(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig)); buf[i:j] += sig[:j - i] * g
def lp(x, a):  # tek kutuplu alçak geçiren
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y

muzik = np.zeros(N, np.float32)
# drone: D2 + A2, yavaş nefes alan
env = np.minimum(1, t / 1.5) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.18 * t))
for f, a in [(73.42, .32), (110.0, .18), (146.8, .08)]:
    muzik += (a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.5 * t))).astype(np.float32) * env
# telli çalgı (Karplus-Strong), D minör pentatonik
def tel(f, d=1.8, parlak=.5):
    n = int(SR * d); L = int(SR / f); b = rng.uniform(-1, 1, L).astype(np.float32); y = np.zeros(n, np.float32)
    for i in range(n):
        y[i] = b[i % L]; b[i % L] = 0.996 * (parlak * b[i % L] + (1 - parlak) * b[(i + 1) % L])
    return y * np.exp(-np.arange(n) / SR * 1.6)
notalar = [(0.2, 293.7), (0.9, 349.2), (1.5, 440.0), (2.4, 392.0), (3.6, 293.7), (4.4, 261.6), (5.3, 220.0), (7.0, 293.7), (7.4, 440.0), (7.8, 587.3)]
for at, f in notalar: ekle(muzik, tel(f), at, .32)
# taiko vuruşları (kesmelerde)
def davul(g=1):
    n = int(SR * 1.2); tt = np.arange(n) / SR
    f = 55 + 70 * np.exp(-tt * 18)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4.5) + rng.normal(0, .3, n) * np.exp(-tt * 40)).astype(np.float32) * g
for at, g in [(0.0, .9), (3.4, .6), (6.7, .75), (9.2, 1.0)]: ekle(muzik, davul(), at, g)
# rüzgâr
ruzgar = lp(rng.normal(0, 1, N).astype(np.float32), 0.02) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t))
muzik += ruzgar * .5
# kılıç: kınından çekiş (7.15–7.7) + parıltı tınısı (8.0)
n = int(SR * .6); tt = np.arange(n) / SR
cekis = rng.normal(0, 1, n).astype(np.float32); cekis = cekis - lp(cekis, 0.25)
cekis *= np.sin(np.pi * tt / .6) ** 2
for f in [2650, 3900, 5200]: cekis += 0.25 * np.sin(2 * np.pi * f * tt) * (tt / .6) ** 2
ekle(muzik, cekis.astype(np.float32), 7.15, .35)
n = int(SR * 1.6); tt = np.arange(n) / SR
cin = sum(a * np.sin(2 * np.pi * f * tt) for f, a in [(2093, .5), (3140, .3), (4186, .2), (6280, .1)]) * np.exp(-tt * 3)
ekle(muzik, cin.astype(np.float32), 8.0, .3)
# kapanış: derin gümbürtü kuyruğu
muzik[int(9.2 * SR):] *= np.linspace(1, .6, N - int(9.2 * SR)).astype(np.float32)

ses = np.zeros(N, np.float32)
OFS = {"usta": .45, "kahraman_ic": 3.55, "kahraman": 6.85}
for ad, at in OFS.items():
    v = oku(f"ses/{ad}.mp3"); v = v / (np.abs(v).max() + 1e-6) * .85
    if ad == "kahraman_ic":  # iç ses: yakın, fısıltılı + kısa yankı
        y = v.copy()
        for d, g in [(.09, .35), (.17, .22), (.29, .12)]: y[int(d * SR):] += v[:len(v) - int(d * SR)] * g
        v = y / np.abs(y).max() * .8
    ekle(ses, v, at)
# ducking: konuşma varken müziği kıs
zarf = lp(np.abs(ses), 0.0015); zarf = zarf / (zarf.max() + 1e-6)
muzik *= (1 - 0.6 * np.clip(zarf * 3, 0, 1))
mix = ses * 1.0 + muzik * .55
mix *= np.minimum(1, (N - np.arange(N)) / (SR * .25))  # son 0.25 sn sönme
mix = mix / np.abs(mix).max() * .89
st = np.stack([mix, mix], 1)
st[:, 0] += np.roll(muzik, 220) * .04; st[:, 1] -= np.roll(muzik, 220) * .04
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "44100", "ses/karisim.wav"], input=st.astype(np.float32).tobytes())
print("ok")
