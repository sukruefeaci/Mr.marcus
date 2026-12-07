#!/usr/bin/env bash
# Hesap Kitap bölüm üretimi: seslendirme → kanal sesleri → uzun video + Shorts + kapak
# Kullanım: scripts/hk_uret.sh <bolum-klasoru> <KompozisyonId> [voice_id] [model]
#   örn:    scripts/hk_uret.sh simit Simit
# Çıktılar: cikti/<bolum>.mp4, cikti/<bolum>_short1.mp4 …, cikti/<bolum>_kapak.png
set -euo pipefail
cd "$(dirname "$0")/.."
BOLUM=$1; KOMP=$2
VOICE=${3:-rSuyucEH95GpZEfLV0AM}   # Can Seçkin (ana dili Türkçe, sohbet tonu)
MODEL=${4:-eleven_multilingual_v2}  # bağlam + istek zincirleme destekli
# Bulut oturumunda Remotion'un kendi Chrome indirmesi engelli olabilir: yereldeki tarayıcıyı kullan
if [ -z "${REMOTION_CHROME:-}" ] && [ -x /opt/pw-browsers/chromium_headless_shell ]; then
  export REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell
fi
BR=${REMOTION_CHROME:+--browser-executable=$REMOTION_CHROME}

echo "▸ 1/4 Seslendirme ($MODEL) — değişmeyen paragraflar önbellekten gelir"
python3 scripts/seslendir.py "episodes/$BOLUM/metin.txt" "video/public/$BOLUM/ses" --voice "$VOICE" --model "$MODEL" --pause 0.3

echo "▸ 2/4 Kanal müziği + efektler"
[ -f video/public/hk/muzik.wav ] || python3 scripts/hk_ses_uret.py video/public/hk

mkdir -p cikti
cd video
echo "▸ 3/4 Uzun video"
npx remotion render src/index.ts "$KOMP" "../cikti/$BOLUM.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --timeout=120000 $BR

echo "▸ 4/4 Shorts + kapak"
i=1
while npx remotion compositions src/index.ts --quiet $BR 2>/dev/null | tr ' ' '\n' | grep -qx "${KOMP}Short$i"; do
  npx remotion render src/index.ts "${KOMP}Short$i" "../cikti/${BOLUM}_short$i.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --timeout=120000 $BR
  i=$((i+1))
done
npx remotion still src/index.ts "${KOMP}Kapak" "../cikti/${BOLUM}_kapak.png" $BR
cd ..
# YouTube −14 LUFS'e normalize eder (daha sessiz yüklenen videoyu yükseltmez): görüntüye dokunmadan sesi ayarla
for f in cikti/${BOLUM}.mp4 cikti/${BOLUM}_short*.mp4; do
  ffmpeg -v error -y -i "$f" -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 320k "${f%.mp4}.tmp.mp4" && mv "${f%.mp4}.tmp.mp4" "$f"
done
echo "✔ cikti/$BOLUM.mp4, $((i-1)) Short, kapak"
