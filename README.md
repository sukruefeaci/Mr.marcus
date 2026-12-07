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

- Belgesel (Morris) sesi: **Brian** (`nPczCjzI2devNBz1zQrb`), model **eleven_v3**.
- Hesap Kitap sesi: **Can Seçkin** (`rSuyucEH95GpZEfLV0AM`, ana dili Türkçe), model **eleven_multilingual_v2**,
  hız 1.12. İngilizce sesler Türkçeyi yabancı aksanla ve robotik okuyor; Türkçe için yerli ses seçin.
  Paragraflar önceki paragrafların `request-id`'leriyle zincirlenir; tonlama paragraflar arasında kopmaz.
- Doğal akış için: sayıları yazıyla yaz ("bin dokuz yüz seksen sekiz"), dramatik duraklama için `...` kullan,
  paragrafları kısa tut. Paragraflar arasına otomatik nefes boşluğu eklenir.
- Başka ses: `scripts/uret.sh morris Morris <VOICE_ID> eleven_v3`

## Yeni bölüm eklemek

1. `episodes/<yeni>/metin.txt` yaz.
2. `video/public/<yeni>/cues.json` içinde sahne ve efekt zamanlarını ver (seslendirmeden sonra `ses.json`'daki kelime zamanlarına bak).
3. `video/src/bolumler/<yeni>/` altında sahneleri oluştur, `video/src/Root.tsx`'e `<Composition>` ekle.
4. `scripts/uret.sh <yeni> <KompozisyonId>`

---

# Hesap Kitap — ekonomi kanalı hattı

Yüzsüz, düz (flat) 2D motion-graphics ekonomi videoları. Görsellerin tamamı kodla üretilir
(lacivert zemin · altın = kazanç · kırmızı = maliyet/kayıp · beyaz metin).

```bash
scripts/hk_uret.sh simit Simit
# → cikti/simit.mp4 (16:9, ~8 dk) + cikti/simit_short1..3.mp4 (9:16) + cikti/simit_kapak.png
```

| Yer | Ne |
|---|---|
| `episodes/<bolum>/metin.txt` | Anlatım. **Her paragraf bir sahnedir.** |
| `episodes/<bolum>/youtube.md` | Başlık, açıklama, bölümler (chapters), etiketler, Shorts listesi |
| `video/src/hesapkitap/` | Kanalın ortak motoru: tema/palet, zaman eşleme, sayaç, bar/halka/şerit grafik, canlı hesap satırı, simit çizimi, ikonlar, altyazı, açılış, durak kartı, bitiş ekranı |
| `video/src/bolumler/<bolum>/sahneler.tsx` | Bölümün sahneleri: paragraf no → React bileşeni |
| `video/public/hk/` | Kanal müziği (lo-fi döngü) ve efektler — `scripts/hk_ses_uret.py` |

**Sahneler sese kendiliğinden oturur.** `seslendir.py` her kelimenin hangi paragrafta olduğunu ve paragraf
sürelerini `ses.json`'a yazar. Sahne içinde `k('susam')` o kelimenin söylendiği saniyeyi verir:

```tsx
<Sayac at={k('beş buçuk')} ile={5.5} ondalik={1} />          // "beş buçuk" denince sayaç akar
<BarGrafik barlar={[{ad: 'Susam', deger: 3, at: k('üç')}]} />  // bar o kelimede büyür
```

Metni değiştirip yeniden seslendirince zamanlama kendiliğinden güncellenir. Sesler paragraf
paragraf önbelleğe alınır (`episodes/<bolum>/.ses_onbellek/`): yalnızca değişen paragraf için kredi harcanır.

**Shorts** aynı sahnelerden oluşur. `Simit.tsx` içindeki `SHORTLAR` listesinde paragraf numaralarını seçin;
sahneler 9:16'da kendini dikey dizer, altyazı büyük harfe ve Shorts arayüzünün dışına geçer.

**Yeni bölüm:** `episodes/<yeni>/metin.txt` → `bolumler/<yeni>/sahneler.tsx` (hazır bileşenlerle) →
`Root.tsx`'e kompozisyonlar → `scripts/hk_uret.sh <yeni> <Komp>`.
Hızlı kontrol için tek tek kare: `cd video && node onizleme.mjs <Komp> <klasör> <sn> <sn> …`
