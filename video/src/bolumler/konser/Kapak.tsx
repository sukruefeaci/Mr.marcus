import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ikon} from '../../hesapkitap/grafikler';
import {F, R} from '../../hesapkitap/tema';
import {LogoIkon} from '../../hesapkitap/temel';

/*
 * YouTube kapağı (1280×720). Odak: 2.000 ₺'lik bilet; sanatçının payı (200 ₺) bilet koçanı gibi
 * yırtılıp ayrılmış. Merak boşluğu: "GERİSİ KİMİN?"
 */
const maske = (taraf: 'sag' | 'sol') =>
  taraf === 'sag'
    ? 'radial-gradient(circle at 100% 0, transparent 26px, #000 27px), radial-gradient(circle at 100% 100%, transparent 26px, #000 27px)'
    : 'radial-gradient(circle at 0 0, transparent 26px, #000 27px), radial-gradient(circle at 0 100%, transparent 26px, #000 27px)';

export const KonserKapak: React.FC = () => (
  <AbsoluteFill style={{background: R.zeminKoyu, overflow: 'hidden'}}>
    {/* konser ışıkları */}
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 30% 55%, rgba(245,183,49,0.28) 0%, rgba(245,183,49,0.06) 30%, rgba(0,0,0,0) 50%),
                     radial-gradient(ellipse at 78% 40%, ${R.zemin2} 0%, ${R.zemin} 45%, ${R.zeminKoyu} 100%)`,
      }}
    />
    <svg width="1280" height="720" style={{position: 'absolute', opacity: 0.12}}>
      <path d="M180 0 L40 720 L330 720 Z" fill={R.beyaz} />
      <path d="M520 0 L420 720 L700 720 Z" fill={R.beyaz} />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)'}} />

    {/* bilet gövdesi */}
    <div style={{position: 'absolute', left: 28, top: 190, transform: 'rotate(-7deg)', filter: 'drop-shadow(0 26px 40px rgba(0,0,0,0.6))'}}>
      <div
        style={{
          width: 560,
          height: 330,
          background: R.altin,
          borderRadius: '30px 0 0 30px',
          padding: '30px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          WebkitMaskImage: maske('sag'),
          WebkitMaskComposite: 'source-in',
          boxSizing: 'border-box',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: F.baslik, fontSize: 40, letterSpacing: 6, color: R.zemin, fontWeight: 600}}>
          <Ikon ad="mikrofon" boyut={48} renk={R.zemin} />
          KONSER
        </div>
        <div style={{fontFamily: F.metin, fontWeight: 800, fontSize: 150, color: R.zemin, lineHeight: 0.9, letterSpacing: -6}}>2.000₺</div>
        <div style={{fontFamily: F.metin, fontSize: 26, color: R.zemin, opacity: 0.7, fontWeight: 700, letterSpacing: 2}}>SIRA 12 · KOLTUK 34</div>
      </div>
    </div>
    {/* yırtılmış koçan: sanatçının payı */}
    <div style={{position: 'absolute', left: 600, top: 128, transform: 'rotate(9deg)', filter: 'drop-shadow(0 0 4px #EF4B4B) drop-shadow(0 0 24px rgba(239,75,75,0.75))'}}>
      <div
        style={{
          width: 190,
          height: 330,
          background: R.beyaz,
          borderRadius: '0 30px 30px 0',
          borderLeft: `6px dashed ${R.kirmizi}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          WebkitMaskImage: maske('sol'),
          WebkitMaskComposite: 'source-in',
        }}
      >
        <div style={{fontFamily: F.baslik, fontSize: 30, letterSpacing: 2, color: R.kirmizi, fontWeight: 600}}>SANATÇI</div>
        <div style={{fontFamily: F.metin, fontWeight: 800, fontSize: 52, color: R.zemin, letterSpacing: -2}}>200₺</div>
      </div>
    </div>

    {/* sağ blok: merak sorusu */}
    <div style={{position: 'absolute', right: 50, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14}}>
      <span
        style={{
          fontFamily: F.baslik,
          fontWeight: 600,
          fontSize: 150,
          lineHeight: 0.9,
          color: R.beyaz,
          textShadow: '0 8px 0 rgba(0,0,0,0.5)',
        }}
      >
        GERİSİ
      </span>
      <span
        style={{
          fontFamily: F.baslik,
          fontWeight: 600,
          fontSize: 150,
          lineHeight: 0.9,
          color: R.zeminKoyu,
          background: R.altin,
          padding: '6px 26px 14px',
          borderRadius: 14,
          transform: 'rotate(-3deg)',
          boxShadow: '0 12px 0 rgba(0,0,0,0.35)',
        }}
      >
        KİMİN?
      </span>
    </div>

    <div style={{position: 'absolute', right: 56, bottom: 36, display: 'flex', alignItems: 'center', gap: 12}}>
      <LogoIkon boyut={40} />
      <span style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: R.beyaz}}>
        NEDEN BU <span style={{color: R.altin}}>FİYAT?</span>
      </span>
    </div>
  </AbsoluteFill>
);
