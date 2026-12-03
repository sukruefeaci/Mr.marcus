# Mr. Marcus — Belgesel Video Üretim Hattı

Senaryodan bitmiş MP4'e kadar belgesel tarzı YouTube videosu üretir:
**ElevenLabs seslendirme → kodla müzik/efekt → Remotion + three.js görüntü → MP4.**

## Klasörler

| Klasör | İçerik |
|---|---|
| `episodes/<bolum>/metin.txt` | Bölümün anlatım metni (paragraflar boş satırla ayrılır) |
| `video/src/bolumler/<bolum>/` | Bölümün sahneleri (React/Remotion) |
| `video/src/bilesenler/` | Ortak parçalar: film greni, sinematik bant, altyazı, 3D manken |
| `video/public/<bolum>/` | `ses.mp3`, `ses.json` (kelime zamanları), `cues.json` (sahne/efekt zamanları), `muzik.wav` |
| `video/public/fontlar/` | Oswald, Inter, JetBrains Mono (OFL lisanslı, ücretsiz) |
| `scripts/seslendir.py` | ElevenLabs ile seslendirme + kelime kelime zamanlama |
| `scripts/muzik_uret.py` | Gerilim müziği ve ses efektleri sentezi (dış servis gerekmez) |
| `scripts/uret.sh` | Hepsini tek komutla çalıştırır |
| `cikti/` | Render edilen videolar (git'e girmez) |

## Kullanım

```bash
cd video && npm install && cd ..
pip install scipy numpy
export ELEVENLABS_API_KEY=...        # bulut oturumunda gerekmez
scripts/uret.sh morris Morris        # → cikti/morris.mp4
```

Önizleme/düzenleme için: `cd video && npm run studio`

## Seslendirme ayarları

- Varsayılan ses: **Brian** (`nPczCjzI2devNBz1zQrb`), model **eleven_v3** — Türkçede en akıcı, en az robotik sonuç.
- Doğal akış için: sayıları yazıyla yaz ("bin dokuz yüz seksen sekiz"), dramatik duraklama için `...` kullan,
  paragrafları kısa tut. Paragraflar arasına otomatik nefes boşluğu eklenir.
- Başka ses: `scripts/uret.sh morris Morris <VOICE_ID> eleven_v3`

## Yeni bölüm eklemek

1. `episodes/<yeni>/metin.txt` yaz.
2. `video/public/<yeni>/cues.json` içinde sahne ve efekt zamanlarını ver (seslendirmeden sonra `ses.json`'daki kelime zamanlarına bak).
3. `video/src/bolumler/<yeni>/` altında sahneleri oluştur, `video/src/Root.tsx`'e `<Composition>` ekle.
4. `scripts/uret.sh <yeni> <KompozisyonId>`
