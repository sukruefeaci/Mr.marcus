"""Bölüm repliklerini ElevenLabs ile seslendirir.
Kullanım: python3 motor/seslendir.py bolumler/<id>   (replikler.json okunur; var olan sesler atlanır, --yeniden ile hepsi)
replikler.json: [{"id": "lin1", "kim": "lin", "metin": "[surprised] Kaan! ..."}]
Çıktı: bolumler/<id>/ses/<id>.mp3 + <id>.json (karakter hizalaması)"""
import json, base64, urllib.request, sys, os, concurrent.futures as cf
d = sys.argv[1]; yeniden = '--yeniden' in sys.argv
model = os.environ.get('MODEL', 'eleven_v4')
sesler = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'karakterler', 'sesler.json')))
rep = json.load(open(os.path.join(d, 'replikler.json'))); os.makedirs(os.path.join(d, 'ses'), exist_ok=True)
def uret(r):
    yol = os.path.join(d, 'ses', r['id'])
    if os.path.exists(yol + '.json') and not yeniden: return r['id'] + ' (var)'
    body = {"text": r['metin'], "model_id": model, "language_code": "tr",
            "voice_settings": {"stability": r.get('stability', 0.45), "similarity_boost": 0.8, "style": r.get('style', 0.35)}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{sesler[r['kim']]['ses']}/with-timestamps?output_format=mp3_44100_192",
                                 data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": "x"})
    try: j = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e: return f"{r['id']} HATA {e.code} {e.read()[:200]}"
    open(yol + '.mp3', 'wb').write(base64.b64decode(j['audio_base64']))
    json.dump(j['alignment'], open(yol + '.json', 'w'), ensure_ascii=False)
    return r['id'] + ' ok'
with cf.ThreadPoolExecutor(4) as ex:
    for s in ex.map(uret, rep): print(s)
