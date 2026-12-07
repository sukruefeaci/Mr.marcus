#!/usr/bin/env python3
"""Hesap Kitap kanalının ortak sesleri: hafif lo-fi müzik yatağı + arayüz efektleri.

Kullanım: python3 scripts/hk_ses_uret.py video/public/hk

Çıktı:
  muzik.wav        ~46 sn'lik kusursuz döngü (85 BPM, 16 ölçü). Videoda döngüyle çalar.
  sfx/whoosh.wav   sahne / bölüm geçişi
  sfx/pop.wav      öğe belirmesi
  sfx/say.wav      sayaç dönerken tıkırtı (0.9 sn)
  sfx/kasa.wav     kazanç, altın rakam ("kaçing")
  sfx/dusus.wav    kayıp, kırmızı rakam
  sfx/sting.wav    kanal logosu müzikal imzası
  sfx/tik.wav      tek tık (abone butonu vb.)

Dış servis yok; her şey numpy/scipy ile sentezlenir, YouTube için telifsizdir.
"""
import os, sys, wave
import numpy as np
from scipy.signal import lfilter

SR = 44100
rng = np.random.default_rng(42)


def t_arr(sure):
    return np.arange(int(sure * SR)) / SR


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)


def hp(x, fc):
    return x - lp(x, fc)


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def yaz(yol, x, stereo_gen=0.0):
    x = np.asarray(x, dtype=float)
    tepe = np.max(np.abs(x)) or 1
    x = x / tepe * 0.89
    if x.ndim == 1:
        gec = int(0.009 * SR)
        sag = np.concatenate([np.zeros(gec), x[:-gec]]) * stereo_gen + x * (1 - stereo_gen)
        x = np.stack([x, sag], axis=1)
    with wave.open(yol, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def ekle(buf, x, i):
    i = int(i)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]


# ------------------------------------------------------------------ müzik
def rhodes(f, sure, hiz=1.0):
    """Elektrik piyano benzeri: FM çan + yumuşak sinüs, yavaş tremolo."""
    t = t_arr(sure)
    mod = np.sin(2 * np.pi * f * 1.0 * t) * 1.2 * np.exp(-t * 3.5)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.1 * hiz)
    x += 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 2.5)
    x *= 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    a = int(0.006 * SR); x[:a] *= np.linspace(0, 1, a)
    r = int(0.08 * SR); x[-r:] *= np.linspace(1, 0, r)
    return x


def bas_ses(f, sure):
    t = t_arr(sure)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t)
    e = np.minimum(1, t / 0.01) * np.exp(-t * 1.4)
    r = int(0.05 * SR); e[-r:] *= np.linspace(1, 0, r)
    return x * e


def kick():
    t = t_arr(0.35)
    f = 48 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def snare():
    t = t_arr(0.25)
    n = hp(lp(rng.standard_normal(len(t)), 5000), 900) * np.exp(-t * 16)
    ton = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4
    return n * 0.7 + ton


def hat(acik=False):
    t = t_arr(0.12 if not acik else 0.3)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (60 if not acik else 14)) * 0.5


def muzik():
    bpm = 85
    vur = 60 / bpm
    olcu = 4 * vur
    n_olcu = 16
    L = int(n_olcu * olcu * SR)
    L2 = L + 3 * SR  # sonda taşan nota kuyrukları döngünün başına katlanacak
    akor_buf, bas_buf, dav_buf = np.zeros(L2), np.zeros(L2), np.zeros(L2)
    # Fa majör çevresinde sıcak, iyimser dizi: Fmaj7 – Em7 – Dm9 – Cmaj7 / Bbmaj7 – Am7 – Gm7 – C7sus
    akorlar = [
        [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59],
        [46, 50, 53, 57], [45, 48, 52, 55], [43, 46, 50, 53], [48, 53, 55, 58],
    ]
    for o in range(n_olcu):
        ak = akorlar[o % 8]
        bas = int(o * olcu * SR)
        # akor: ölçü başında + 2.5. vuruşta senkoplu tekrar
        for vurus, guc in [(0, 1.0), (2.5, 0.55)]:
            for j, m in enumerate(ak):
                gecik = j * 0.012  # hafif arpej, el ile çalınmış gibi
                ekle(akor_buf, rhodes(mtof(m + 12), olcu - vurus * vur) * guc * 0.22,
                     bas + (vurus * vur + gecik) * SR)
        # bas: kök nota, 1 ve 3.5'te
        kok = ak[0] - 12
        ekle(bas_buf, bas_ses(mtof(kok), 1.6 * vur), bas)
        ekle(bas_buf, bas_ses(mtof(kok), 0.9 * vur) * 0.7, bas + 2.5 * vur * SR)
        ekle(bas_buf, bas_ses(mtof(kok + 7), 0.9 * vur) * 0.6, bas + 3.5 * vur * SR)
        # davul: kick 1 ve 2.75, snare 2 ve 4, swing'li 8'lik hi-hat
        ekle(dav_buf, kick(), bas)
        ekle(dav_buf, kick() * 0.7, bas + 2.75 * vur * SR)
        for s in (1, 3):
            ekle(dav_buf, snare() * 0.55, bas + s * vur * SR)
        for k in range(8):
            swing = 0.07 * vur if k % 2 else 0
            ekle(dav_buf, hat(acik=(k == 7)) * (0.32 if k % 2 else 0.45), bas + (k * 0.5 * vur + swing) * SR)
    # lo-fi doku: hafif bant titremesi yerine yumuşak filtre + plak çıtırtısı
    akor_buf = lp(akor_buf, 3200)
    dav_buf = lp(dav_buf, 7000)
    citirti = np.zeros(L2)
    for i in rng.integers(0, L, 260):
        ekle(citirti, rng.standard_normal(40) * np.exp(-np.arange(40) / 6) * rng.uniform(0.05, 0.25), i)
    mix = akor_buf * 1.0 + lp(bas_buf, 400) * 0.55 + dav_buf * 0.42 + citirti
    # kusursuz döngü: L'den sonra taşan kuyrukları başa ekle
    mix[: L2 - L] += mix[L:]
    mix = mix[:L] + lp(rng.standard_normal(L), 1200) * 0.012
    sol = mix
    sag = np.roll(mix, int(0.012 * SR)) * 0.6 + mix * 0.4
    return np.tanh(np.stack([sol, sag], axis=1) * 1.6) / 1.6


# ------------------------------------------------------------------ efektler
def whoosh():
    t = t_arr(0.7)
    n = rng.standard_normal(len(t))
    e = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 2
    fc = 400 + 4000 * np.sin(np.pi * t / 0.7)
    y = np.zeros_like(n); acc = 0.0
    a = np.exp(-2 * np.pi * fc / SR)
    for i in range(len(n)):
        acc = (1 - a[i]) * n[i] + a[i] * acc
        y[i] = acc
    return hp(y, 150) * e


def pop():
    t = t_arr(0.16)
    f = 520 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)


def tik():
    t = t_arr(0.05)
    return (np.sin(2 * np.pi * 2200 * t) * 0.6 + hp(rng.standard_normal(len(t)), 3000) * 0.4) * np.exp(-t * 140)


def say():
    sure = 0.9
    x = np.zeros(int(sure * SR))
    z = 0.0
    adim = 0.035
    while z < sure - 0.05:
        ekle(x, tik() * (0.5 + 0.5 * (1 - z / sure)), z * SR)
        z += adim
        adim *= 1.07  # sayaç yavaşlayarak durur
    return x


def kasa():
    t = t_arr(1.1)
    zil = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * g
              for f, d, g in [(1568, 3.5, 0.6), (2093, 4.5, 0.5), (3136, 6, 0.3), (4186, 8, 0.2)])
    ikinci = np.zeros_like(zil)
    ekle(ikinci, zil[: len(zil) - int(0.09 * SR)] * 0.8, 0.09 * SR)
    mek = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 60) * 0.5
    return zil + ikinci + mek


def dusus():
    t = t_arr(0.75)
    f = 330 * np.exp(-t * 1.6)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(x, 1800) * np.exp(-t * 3)


def sting():
    """Logo imzası: yükselen üç nota + parıltı."""
    x = np.zeros(int(1.8 * SR))
    for i, m in enumerate([65, 69, 72, 77]):
        ekle(x, rhodes(mtof(m + 12), 1.4) * (0.8 + 0.1 * i), i * 0.11 * SR)
    t = t_arr(1.2)
    parilti = hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 5) * 0.15
    ekle(x, parilti, 0.33 * SR)
    ekle(x, kick() * 0.7, 0)
    return x


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "video/public/hk"
    os.makedirs(os.path.join(out, "sfx"), exist_ok=True)
    for ad, f in [("whoosh", whoosh), ("pop", pop), ("say", say), ("kasa", kasa),
                  ("dusus", dusus), ("sting", sting), ("tik", tik)]:
        yaz(os.path.join(out, "sfx", ad + ".wav"), f(), stereo_gen=0.3)
    m = muzik()
    with wave.open(os.path.join(out, "muzik.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        m = m / np.max(np.abs(m)) * 0.85
        w.writeframes((m * 32767).astype("<i2").tobytes())
    print(f"{out}/muzik.wav ({len(m) / SR:.2f} sn döngü) + sfx/")


if __name__ == "__main__":
    main()
