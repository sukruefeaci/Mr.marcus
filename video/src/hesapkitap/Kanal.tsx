import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ikon, IkonAd, SimitCizim} from './grafikler';
import {F, R} from './tema';
import {LogoIkon} from './temel';

/* Kanal kimliği: profil logosu, banner, filigran. `npx remotion still … Kanal*` ile üretilir. */

const zemin = `radial-gradient(ellipse at 50% 45%, ${R.zemin2} 0%, ${R.zemin} 55%, ${R.zeminKoyu} 100%)`;
const noktalar: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.2px)',
  backgroundSize: '44px 44px',
};

/* ------------------------------------------------------------ profil logosu 800×800 */
/** YouTube daire kırpar: önemli her şey ortadaki ~%70'lik dairede. */
export const KanalLogo: React.FC = () => (
  <AbsoluteFill style={{background: zemin, alignItems: 'center', justifyContent: 'center'}}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 48%, rgba(245,183,49,0.28) 0%, rgba(245,183,49,0) 45%)'}} />
    <div style={{filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.55))'}}>
      <LogoIkon boyut={500} />
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------ filigran 150×150 (şeffaf) */
export const KanalFiligran: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <LogoIkon boyut={150} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------ banner 2560×1440 */
const SERILER: [string, IkonAd][] = [
  ['NEDEN BU FİYAT?', 'kalem'],
  ['NASIL PARA KAZANIYORLAR?', 'bina'],
  ['NE OLDU BUNLARA?', 'soru'],
  ['PARANIN MATEMATİĞİ', 'saat'],
];

const Etiket: React.FC<{x: number; y: number; d: number; metin: string; renk?: string; o?: number}> = ({x, y, d, metin, renk = R.altin, o = 0.5}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `rotate(${d}deg)`,
      opacity: o,
      background: renk,
      color: R.zemin,
      fontFamily: F.metin,
      fontWeight: 700,
      fontSize: 64,
      padding: '10px 30px 10px 56px',
      clipPath: 'polygon(0 50%, 14% 0, 100% 0, 100% 100%, 14% 100%)',
      borderRadius: 14,
      whiteSpace: 'nowrap',
    }}
  >
    {metin}
  </div>
);

export const KanalBanner: React.FC = () => {
  // güvenli alan (her cihazda görünen): 1546×423, tam ortada
  const GW = 1546;
  const GH = 423;
  return (
    <AbsoluteFill style={{background: zemin, overflow: 'hidden'}}>
      <AbsoluteFill style={noktalar} />
      {/* masaüstü/TV'de görünen süsler: güvenli alanın dışında, silik */}
      <svg width="2560" height="1440" style={{position: 'absolute', opacity: 0.12}}>
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={1640 + i * 72} y={1440 - (380 + i * 52)} width={46} height={380 + i * 52} rx={8} fill={R.beyaz} />
        ))}
        <polyline
          points={Array.from({length: 14}, (_, i) => `${80 + i * 70},${1180 - i * 24 - (i % 3) * 30}`).join(' ')}
          stroke={R.altin}
          strokeWidth={10}
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
      <div style={{position: 'absolute', left: 240, top: 210, opacity: 0.55, transform: 'rotate(-14deg)'}}>
        <SimitCizim boyut={380} seed="banner1" />
      </div>
      <div style={{position: 'absolute', right: 230, top: 980, opacity: 0.45, transform: 'rotate(18deg)'}}>
        <SimitCizim boyut={300} seed="banner2" />
      </div>
      <Etiket x={1950} y={250} d={-8} metin="30 ₺" />
      <Etiket x={300} y={1010} d={6} metin="%33" renk={R.kirmizi} o={0.4} />
      <Etiket x={1640} y={1180} d={-4} metin="4.400 ₺" o={0.3} />

      {/* güvenli alan içeriği */}
      <div
        style={{
          position: 'absolute',
          left: (2560 - GW) / 2,
          top: (1440 - GH) / 2,
          width: GW,
          height: GH,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
          <div style={{filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.5))'}}>
            <LogoIkon boyut={150} />
          </div>
          <div style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 168, lineHeight: 1, letterSpacing: 10, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
            <span style={{color: R.beyaz}}>HESAP </span>
            <span style={{color: R.altin}}>KİTAP</span>
          </div>
        </div>
        <div style={{fontFamily: F.metin, fontWeight: 600, fontSize: 50, color: R.beyaz, letterSpacing: 0.5}}>
          Bunun arkasındaki <span style={{color: R.altin}}>para</span> nasıl dönüyor?
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 6}}>
          {SERILER.map(([ad, ikon]) => (
            <div
              key={ad}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontFamily: F.baslik,
                fontWeight: 500,
                fontSize: 26,
                letterSpacing: 2,
                color: R.altin,
                border: `2.5px solid ${R.altin}`,
                borderRadius: 999,
                padding: '7px 22px 7px 14px',
                background: 'rgba(245,183,49,0.08)',
                whiteSpace: 'nowrap',
              }}
            >
              <Ikon ad={ikon} boyut={34} renk={R.altin} />
              {ad}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Kontrol için: banner üstünde güvenli alan ve cihaz kırpımları çizili. */
export const KanalBannerKontrol: React.FC = () => (
  <AbsoluteFill>
    <KanalBanner />
    {[
      {w: 1546, h: 423, renk: '#00FF88', ad: 'TÜM CİHAZLAR (güvenli alan)'},
      {w: 2560, h: 423, renk: '#FF00AA', ad: 'MASAÜSTÜ'},
      {w: 1855, h: 423, renk: '#00CCFF', ad: 'TABLET'},
    ].map((k) => (
      <div
        key={k.ad}
        style={{
          position: 'absolute',
          left: (2560 - k.w) / 2,
          top: (1440 - k.h) / 2,
          width: k.w,
          height: k.h,
          border: `4px dashed ${k.renk}`,
          boxSizing: 'border-box',
        }}
      >
        <span style={{color: k.renk, fontFamily: F.metin, fontSize: 26, position: 'absolute', top: -36, left: 0}}>{k.ad}</span>
      </div>
    ))}
  </AbsoluteFill>
);
