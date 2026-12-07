#!/usr/bin/env python3
"""ElevenLabs ile Türkçe belgesel seslendirmesi + kelime zamanlaması.

Kullanım:
  python3 scripts/seslendir.py episodes/<bolum>/metin.txt episodes/<bolum>/ses \
      --voice <VOICE_ID> --model eleven_v3

Çıktı: <out>.mp3 ve <out>.json (kelime kelime başlangıç/bitiş süreleri; her
kelimede paragraf numarası "p", ayrıca "paragraflar" listesinde her paragrafın
başlangıç/bitişi — sahneler bu zamanlara otomatik oturur).

Metin dosyasında her paragraf ayrı bir istek olarak üretilir; önceki/sonraki
paragraf `previous_text`/`next_text` ile verilir ki tonlama kopmasın, akış
doğal kalsın. Paragraflar arasına kısa bir nefes boşluğu eklenir.

API anahtarı: ELEVENLABS_API_KEY ortam değişkeninden okunur. Bulut oturumunda
anahtarı ağ proxy'si ekler; o zaman değişken boş kalabilir.
"""
import argparse, base64, hashlib, json, os, subprocess, sys, tempfile, urllib.request

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_192"

# Belgesel anlatımı için ayarlar: düşük stability = daha canlı, insan gibi
# tonlama; style biraz açık = dramatik vurgu. eleven_v3 yalnızca
# 0.0 / 0.5 / 1.0 stability kabul eder.
SETTINGS = {
    "eleven_v3": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True},
    # Türkçe yerli seslerle: canlı ama tutarlı; YouTube anlatımı için tempolu (izin verilen en fazla 1.2)
    "eleven_multilingual_v2": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.3,
                               "use_speaker_boost": True, "speed": 1.12},
}


def tts(text, voice, model, prev_text=None, next_text=None, prev_ids=None):
    """Bir paragrafı seslendirir. prev_ids: önceki paragrafların request-id'leri — ElevenLabs
    "istek zincirleme" ile tonlamayı paragraflar arasında kopmadan sürdürür (robotik
    "her paragraf baştan başlıyor" hissini giderir)."""
    body = {"text": text, "model_id": model, "language_code": "tr",
            "voice_settings": SETTINGS.get(model, SETTINGS["eleven_multilingual_v2"])}
    if model != "eleven_v3":  # v3 bu alanları desteklemiyor
        if prev_text: body["previous_text"] = prev_text
        if next_text: body["next_text"] = next_text
        if prev_ids: body["previous_request_ids"] = prev_ids[-3:]

    def gonder(b):
        req = urllib.request.Request(API.format(voice=voice), data=json.dumps(b).encode(),
                                     headers={"Content-Type": "application/json",
                                              "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
        with urllib.request.urlopen(req, timeout=300) as r:
            out = json.load(r)
            out["request_id"] = r.headers.get("request-id")
            return out

    try:
        return gonder(body)
    except urllib.error.HTTPError as e:
        hata = e.read().decode()[:400]
        if "previous_request_ids" in body and e.code in (400, 422):
            body.pop("previous_request_ids")  # eski/geçersiz id: zincirsiz dene
            try:
                return gonder(body)
            except urllib.error.HTTPError as e2:
                hata = e2.read().decode()[:400]
        sys.exit(f"ElevenLabs hata {e.code}: {hata}")


def words_from_alignment(al, offset):
    words, cur, start, end = [], "", None, None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur: words.append({"w": cur, "s": round(start + offset, 3), "e": round(end + offset, 3)})
            cur, start = "", None
            continue
        if start is None: start = s
        cur += ch; end = e
    if cur: words.append({"w": cur, "s": round(start + offset, 3), "e": round(end + offset, 3)})
    # v3 ses etiketlerini ([serious] gibi) altyazıdan çıkar
    return [w for w in words if not (w["w"].startswith("[") and w["w"].endswith("]"))]


SR = 44100


def pcm_coz(path):
    """MP3'ü 44.1 kHz mono 16-bit ham PCM'e çözer."""
    return subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"])


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", path]).decode())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("metin"); ap.add_argument("out")
    ap.add_argument("--voice", required=True)
    ap.add_argument("--model", default="eleven_v3")
    ap.add_argument("--pause", type=float, default=0.45, help="paragraflar arası sessizlik (sn)")
    ap.add_argument("--onbellek", help="paragraf sesleri önbelleği (varsayılan: metnin yanında .ses_onbellek/)")
    a = ap.parse_args()

    paras = [p.strip() for p in open(a.metin, encoding="utf-8").read().split("\n\n") if p.strip()]
    tmp = tempfile.mkdtemp()
    onbellek = a.onbellek or os.path.join(os.path.dirname(os.path.abspath(a.metin)), ".ses_onbellek")
    os.makedirs(onbellek, exist_ok=True)
    parts, words, spans, t = [], [], [], 0.0
    zincir = []  # önceki paragrafların request-id'leri
    for i, p in enumerate(paras):
        onceki = " ".join(paras[:i])[-500:] or None
        sonraki = paras[i + 1] if i + 1 < len(paras) else None
        # Aynı paragraf (ve aynı ses ayarları) daha önce üretildiyse yeniden para harcama:
        # metinde tek cümle değişince yalnızca o paragraf yeniden seslendirilir.
        anahtar = [p, a.voice, a.model, SETTINGS.get(a.model)]
        if a.model != "eleven_v3":
            anahtar += [onceki, sonraki]
        h = hashlib.sha1(json.dumps(anahtar, ensure_ascii=False).encode()).hexdigest()[:16]
        kayit = os.path.join(onbellek, h + ".json")
        if os.path.exists(kayit):
            r = json.load(open(kayit))
        else:
            r = tts(p, a.voice, a.model, onceki, sonraki, zincir)
            json.dump(r, open(kayit, "w"))
        if r.get("request_id"):
            zincir.append(r["request_id"])
        f = os.path.join(tmp, f"{i:03d}.mp3")
        open(f, "wb").write(base64.b64decode(r["audio_base64"]))
        # Süreyi MP3 başlığından değil, çözülmüş örnek sayısından al: MP3 parçalarının
        # ffprobe süreleri her paragrafta birkaç ms sapıyor ve 28 paragrafta ~1 sn'ye
        # birikip videoda kelime yutulmasına yol açıyordu. PCM ile birleştirme birebir.
        pcm = pcm_coz(f)
        sure = len(pcm) / 2 / SR
        pw = words_from_alignment(r.get("normalized_alignment") or r["alignment"], t)
        for w in pw: w["p"] = i
        words += pw
        parts.append(pcm)
        spans.append({"s": round(t, 4), "e": round(t + sure, 4)})
        t += sure
        if i + 1 < len(paras):
            parts.append(b"\x00\x00" * int(round(a.pause * SR)))
            t = round(t * SR + int(round(a.pause * SR))) / SR
        print(f"  paragraf {i + 1}/{len(paras)} tamam", file=sys.stderr)

    ham = os.path.join(tmp, "hepsi.raw")
    open(ham, "wb").write(b"".join(parts))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", ham,
                    "-b:a", "192k", a.out + ".mp3"], check=True)
    toplam = len(b"".join(parts)) / 2 / SR
    json.dump({"duration": round(toplam, 4), "words": words, "paragraflar": spans}, open(a.out + ".json", "w"),
              ensure_ascii=False, indent=1)
    print(f"{a.out}.mp3  ({toplam:.2f} sn, {len(words)} kelime; ölçülen {duration(a.out + '.mp3'):.2f} sn)")


if __name__ == "__main__":
    main()
