import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {bantYuksekligi} from './Sinema';

export type Kelime = {w: string; s: number; e: number};

/** Kelimeleri noktalama ve uzunluğa göre ekranda okunabilir parçalara böler. */
const parcala = (kelimeler: Kelime[], maks = 7): Kelime[][] => {
  const out: Kelime[][] = [];
  let cur: Kelime[] = [];
  for (const k of kelimeler) {
    cur.push(k);
    if (/[.,!?…:;]$/.test(k.w) || cur.length >= maks) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

/** Sese kelime kelime senkron altyazı; o an söylenen kelime parlar. */
export const Altyazi: React.FC<{kelimeler: Kelime[]; font: string}> = ({kelimeler, font}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const parcalar = useMemo(() => parcala(kelimeler), [kelimeler]);
  const aktif = parcalar.find((p, i) => {
    const son = parcalar[i + 1] ? parcalar[i + 1][0].s : p[p.length - 1].e + 0.6;
    return t >= p[0].s - 0.05 && t < Math.min(son, p[p.length - 1].e + 0.6);
  });
  if (!aktif) return null;
  const b = bantYuksekligi(width, height);
  const giris = interpolate(t, [aktif[0].s - 0.05, aktif[0].s + 0.12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          height: b,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: font,
          fontSize: 44,
          fontWeight: 600,
          letterSpacing: 0.3,
          opacity: giris,
          transform: `translateY(${(1 - giris) * 8}px)`,
        }}
      >
        {aktif.map((k, i) => {
          const soyleniyor = t >= k.s;
          return (
            <span
              key={i}
              style={{
                marginRight: 14,
                color: soyleniyor ? '#ffffff' : 'rgba(255,255,255,0.38)',
                textShadow: soyleniyor ? '0 0 18px rgba(255,255,255,0.25)' : 'none',
              }}
            >
              {k.w.replace(/\.\.\.$/, '…')}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
