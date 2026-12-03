import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';

/** Sinematik bant oranı (2.35:1). Üst/alt siyah bantların yüksekliği. */
export const bantYuksekligi = (w: number, h: number) => Math.round((h - w / 2.35) / 2);

/** Film greni + vinyet + hafif ışık titremesi. Her sahnenin üstüne konur. */
export const FilmKatmani: React.FC<{grain?: number; vinyet?: number}> = ({grain = 0.09, vinyet = 0.75}) => {
  const frame = useCurrentFrame();
  const flicker = 1 - random(`f${frame}`) * 0.035;
  const seed = Math.floor(random(`g${frame}`) * 1000);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: grain, mixBlendMode: 'overlay'}}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${vinyet}) 100%)`,
        }}
      />
      <AbsoluteFill style={{background: '#000', opacity: 1 - flicker}} />
    </AbsoluteFill>
  );
};

/** 2.35:1 siyah bantlar. Altyazı alt bandın içine yerleşir. */
export const Bantlar: React.FC = () => {
  const {width, height} = useVideoConfig();
  const b = bantYuksekligi(width, height);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: b, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: b, background: '#000'}} />
    </AbsoluteFill>
  );
};

/** Sahne girişinde siyahtan açılma, çıkışta kararma. */
export const Gecis: React.FC<{children: React.ReactNode; sure: number; giris?: number; cikis?: number}> = ({
  children,
  sure,
  giris = 8,
  cikis = 6,
}) => {
  const frame = useCurrentFrame();
  const o = Math.min(
    interpolate(frame, [0, giris], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(frame, [sure - cikis, sure], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Yavaş kamera itmesi (Ken Burns). */
export const Itme: React.FC<{children: React.ReactNode; sure: number; bas?: number; son?: number}> = ({
  children,
  sure,
  bas = 1,
  son = 1.08,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, sure], [bas, son], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};
