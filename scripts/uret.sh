#!/usr/bin/env bash
# Tek komutla bölüm üretimi: seslendirme → müzik/efekt → video
# Kullanım: scripts/uret.sh <bolum-klasoru> <kompozisyon-id> [voice_id] [model]
#   örn:    scripts/uret.sh morris Morris
set -euo pipefail
cd "$(dirname "$0")/.."
BOLUM=$1; KOMP=$2
VOICE=${3:-nPczCjzI2devNBz1zQrb}   # Brian (derin anlatıcı)
MODEL=${4:-eleven_v3}

echo "▸ 1/3 Seslendirme ($MODEL)"
python3 scripts/seslendir.py "episodes/$BOLUM/metin.txt" "video/public/$BOLUM/ses" --voice "$VOICE" --model "$MODEL"

echo "▸ 2/3 Müzik + efektler"
python3 scripts/muzik_uret.py "video/public/$BOLUM/cues.json" "video/public/$BOLUM/muzik.wav"

echo "▸ 3/3 Video render"
mkdir -p cikti
cd video
npx remotion render src/index.ts "$KOMP" "../cikti/$BOLUM.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --timeout=120000
echo "✔ cikti/$BOLUM.mp4"
