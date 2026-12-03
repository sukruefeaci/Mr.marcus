#!/usr/bin/env python3
"""Sahne zamanlamasına (cues.json) göre gerilim müziği + ses efektleri sentezler.

Kullanım: python3 scripts/muzik_uret.py video/public/<bolum>/cues.json video/public/<bolum>/muzik.wav

Hiçbir dış servis gerekmez: drone, kalp atışı, daktilo, klavye, glitch,
yükseliş (riser) ve sinematik darbe (boom) tamamen numpy ile üretilir.
"""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def t_arr(sure):
    return np.arange(int(sure * SR)) / SR


def lowpass(x, cutoff):
    """Tek kutuplu alçak geçiren; cutoff skaler veya örnek başına dizi olabilir."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def lowpass_fast(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    from scipy.signal import lfilter  # type: ignore
    return lfilter([1 - a], [1, -a], x)


try:
    import scipy  # noqa: F401
    LP = lowpass_fast
except ImportError:
    LP = lambda x, c: lowpass(x, c)  # noqa: E731


def saw(f, t, harm=14):
    return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, harm + 1)) * 0.6


def ekle(buf, x, bas, kazanc=1.0):
    i = int(bas * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * kazanc


def env(n, atak, salinim):
    e = np.ones(n)
    a = int(atak * SR); r = int(salinim * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e


def kalp(guc=1.0):
    t = t_arr(0.6)
    def vurus(f, d):
        return np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * np.exp(-t * d)
    x = vurus(52, 18) + np.roll(vurus(46, 22) * 0.7, int(0.17 * SR))
    return x * guc


def daktilo():
    t = t_arr(0.18)
    klik = rng.standard_normal(len(t)) * np.exp(-t * 90)
    klik = klik - LP(klik, 1500)
    gump = np.sin(2 * np.pi * 120 * t) * np.exp(-t * 40)
    return klik * 0.8 + gump * 0.6


def tus():
    t = t_arr(0.05)
    x = rng.standard_normal(len(t)) * np.exp(-t * 200)
    return (x - LP(x, 2500)) * 0.35


def glitch(sure=0.38):
    t = t_arr(sure)
    x = np.sign(np.sin(2 * np.pi * 180 * t * (1 + 3 * rng.random()))) * 0.4
    x += rng.standard_normal(len(t)) * 0.6
    x = np.round(x * 4) / 4  # bit ezme
    gate = (np.floor(t * 40) % 3 != 0).astype(float)
    return x * gate * np.exp(-t * 3)


def yukselis(sure):
    t = t_arr(sure)
    n = rng.standard_normal(len(t))
    cut = 200 + (t / sure) ** 2 * 7000
    x = lowpass(n, cut) * 1.5
    ton = np.sin(2 * np.pi * (180 * t + 300 * t ** 2 / sure))
    return (x + ton * 0.25) * (t / sure) ** 2.2


def darbe(sure=3.0):
    t = t_arr(sure)
    f = 30 + 70 * np.exp(-t * 6)
    faz = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(faz) * np.exp(-t * 1.6)
    gurultu = LP(rng.standard_normal(len(t)), 900) * np.exp(-t * 7) * 2.5
    return np.tanh((sub * 1.4 + gurultu) * 1.5)


def reverb(x, sure=2.2, karisim=0.25):
    n = int(sure * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 4)
    ir = LP(ir, 3000)
    ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]
    return x * (1 - karisim) + y * karisim * 3


def main():
    cues = json.load(open(sys.argv[1]))
    S, E = cues["sahneler"], cues["efektler"]
    toplam = max(b for _, b in S.values()) + 0.5
    t = t_arr(toplam)
    out = np.zeros(len(t))

    # 1) Drone: La minör, alçak geçiren filtresi zamanla açılıyor
    drone = saw(55, t) + saw(55.25, t) * 0.8 + saw(82.4, t) * 0.5 + np.sin(2 * np.pi * 27.5 * t) * 0.8
    cut = np.interp(t, [0, S["oda"][0], S["kod"][0], S["ag"][0], S["ag"][1], toplam], [150, 260, 420, 900, 1200, 300])
    drone = lowpass(drone, cut)
    hacim = np.interp(t, [0, 1.2, S["kod"][0], E["hata"], E["hata"] + 0.05, S["ag"][0] - 0.02, S["ag"][0],
                          S["ag"][1], S["ag"][1] + 1.5, toplam],
                      [0, 0.22, 0.3, 0.32, 0.05, 0.05, 0.42, 0.45, 0.2, 0])
    out += drone * hacim

    # 2) Kalp atışı: odada sakin, ağ sahnesinde hızlı
    tt = E["nabiz_basla"]
    while tt < S["baslik"][0] - 0.3:
        hizli = tt >= S["ag"][0]
        if not (E["hata"] - 0.1 < tt < S["ag"][0]):
            ekle(out, kalp(0.9 if hizli else 0.6), tt)
        tt += 0.6 if hizli else 0.86

    # 3) Daktilo (1988 rakamları) ve kod yazma tıkırtısı
    for z in E["daktilo"]:
        ekle(out, daktilo(), z, 0.9)
    a, b = E["kod_yazma"]
    z = a
    while z < b:
        ekle(out, tus(), z, 0.8 + 0.4 * rng.random())
        z += 0.035 + rng.random() * 0.06

    # 4) Hata anı: glitch; ardından yükseliş ve darbe
    ekle(out, glitch(), E["hata"], 0.55)
    a, b = E["yukselis"]
    ekle(out, yukselis(b - a), a, 0.35)
    for d in E["darbe"]:
        ekle(out, darbe(), d, 0.9)

    out = reverb(out, karisim=0.22)
    out = np.tanh(out * 1.1)
    out /= np.max(np.abs(out)) / 0.6  # tepe ≈ -4.4 dBFS; anlatım üstte kalsın

    # Hafif stereo genişlik
    gec = int(0.011 * SR)
    sol = out
    sag = np.concatenate([np.zeros(gec), out[:-gec]]) * 0.97 + out * 0.03
    st = np.stack([sol, sag], axis=1)
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())
    print(f"{sys.argv[2]}  ({toplam:.1f} sn)")


if __name__ == "__main__":
    main()
