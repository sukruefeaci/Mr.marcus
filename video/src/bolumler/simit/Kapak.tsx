import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SimitCizim} from '../../hesapkitap/grafikler';
import {F, R} from '../../hesapkitap/tema';
import {LogoIkon} from '../../hesapkitap/temel';

/*
 * YouTube kapağı (1280×720). Kurallar: tek büyük odak nesnesi, en fazla 3–4 kelime,
 * telefonda küçük görünürken bile okunacak kontrast, bir merak boşluğu.
 * Görsel fikir: simidin "un payı" (2/30 = 24°) pasta grafik dilimi gibi dışarı çekilir.
 */

const BOY = 600; // simit boyutu
const MERKEZ = BOY / 2;
const ACI1 = -58; // un diliminin başlangıç açısı (derece, saat 3 yönü = 0)
const ACI2 = ACI1 + 360 * (2 / 30); // 24°

/** Merkezden geniş bir daire dilimi (CSS clip-path poligonu). ters=true → dilim dışındaki her yer. */
const dilim = (a1: number, a2: number, ters = false) => {
  const r = BOY * 2;
  const nokta = (a: number) => `${MERKEZ + Math.cos((a * Math.PI) / 180) * r}px ${MERKEZ + Math.sin((a * Math.PI) / 180) * r}px`;
  const yay = (bas: number, son: number) => {
    const out: string[] = [];
    const adim = (son - bas) / 24;
    for (let i = 0; i <= 24; i++) out.push(nokta(bas + adim * i));
    return out;
  };
  const noktalar = ters ? yay(a2, a1 + 360) : yay(a1, a2);
  return `polygon(${MERKEZ}px ${MERKEZ}px, ${noktalar.join(', ')})`;
};

export const SimitKapak: React.FC = () => {
  const orta = ((ACI1 + ACI2) / 2) * (Math.PI / 180);
  const cek = 46; // dilimin dışarı çekilme mesafesi
  const dx = Math.cos(orta) * cek;
  const dy = Math.sin(orta) * cek;
  const simitSol = 40;
  const simitUst = 95;
  return (
    <AbsoluteFill style={{background: R.zeminKoyu, overflow: 'hidden'}}>
      {/* sahne ışığı: simidin arkasında sıcak spot, sağda soğuk lacivert */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 30% 52%, rgba(245,183,49,0.30) 0%, rgba(245,183,49,0.08) 26%, rgba(0,0,0,0) 46%),
                       radial-gradient(ellipse at 75% 40%, ${R.zemin2} 0%, ${R.zemin} 45%, ${R.zeminKoyu} 100%)`,
        }}
      />
      {/* silik yükselen grafik: "ekonomi" bağlamı, dikkati çalmadan */}
      <svg width="1280" height="720" style={{position: 'absolute', opacity: 0.1}}>
        {Array.from({length: 9}).map((_, i) => (
          <rect key={i} x={640 + i * 70} y={720 - (120 + i * 48)} width={44} height={120 + i * 48} rx={6} fill={R.beyaz} />
        ))}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />

      {/* simit: ana gövde (dilim çıkarılmış) */}
      <div style={{position: 'absolute', left: simitSol, top: simitUst, width: BOY, height: BOY, }}>
        {/* tek parça yumuşak gölge: dilim boşluğunda kesik görünmesin */}
        <div style={{position: 'absolute', left: BOY * 0.17, top: BOY * 0.2, width: BOY * 0.78, height: BOY * 0.74, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.45), rgba(0,0,0,0))'}} />
        <div style={{position: 'absolute', inset: 0, clipPath: dilim(ACI1, ACI2, true)}}>
          <SimitCizim boyut={BOY} seed="kapak2" golge={false} />
        </div>
        {/* dışarı çekilmiş un dilimi: kırmızı vurgu */}
        <div style={{position: 'absolute', inset: 0, transform: `translate(${dx}px, ${dy}px)`, filter: 'drop-shadow(0 0 3px #EF4B4B) drop-shadow(0 0 3px #EF4B4B) drop-shadow(0 0 22px rgba(239,75,75,0.8))'}}>
          {/* filtre yalnızca simidin piksellerine uygulanır: dilim kırmızımsı olur, etrafı taşmaz */}
          <div style={{position: 'absolute', inset: 0, clipPath: dilim(ACI1, ACI2), filter: 'sepia(0.6) saturate(2.6) hue-rotate(-28deg) brightness(0.95)'}}>
            <SimitCizim boyut={BOY} seed="kapak2" golge={false} />
          </div>
        </div>
      </div>

      {/* etiketten dilime bağlantı çizgisi */}
      <svg width="1280" height="720" style={{position: 'absolute', left: 0, top: 0}}>
        <line
          x1={simitSol + MERKEZ + Math.cos(orta) * (BOY * 0.36 + cek) - 60}
          y1={simitUst + MERKEZ + Math.sin(orta) * (BOY * 0.36 + cek) - 74}
          x2={simitSol + MERKEZ + Math.cos(orta) * (BOY * 0.4 + cek)}
          y2={simitUst + MERKEZ + Math.sin(orta) * (BOY * 0.4 + cek)}
          stroke={R.kirmizi}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <circle cx={simitSol + MERKEZ + Math.cos(orta) * (BOY * 0.4 + cek)} cy={simitUst + MERKEZ + Math.sin(orta) * (BOY * 0.4 + cek)} r={8} fill={R.beyaz} stroke={R.kirmizi} strokeWidth={4} />
      </svg>
      {/* dilim etiketi */}
      <div
        style={{
          position: 'absolute',
          left: simitSol + MERKEZ + Math.cos(orta) * (BOY * 0.36 + cek) - 150,
          top: simitUst + MERKEZ + Math.sin(orta) * (BOY * 0.36 + cek) - 150,
          background: R.kirmizi,
          color: R.beyaz,
          fontFamily: F.baslik,
          fontWeight: 600,
          fontSize: 58,
          lineHeight: 1,
          padding: '12px 22px 14px',
          borderRadius: 14,
          boxShadow: '0 12px 28px rgba(0,0,0,0.5)',
          transform: 'rotate(-4deg)',
          whiteSpace: 'nowrap',
        }}
      >
        UN: 2₺
      </div>

      {/* sağ blok: fiyat + merak sorusu */}
      <div style={{position: 'absolute', right: 56, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
        <div
          style={{
            fontFamily: F.metin,
            fontWeight: 700,
            fontSize: 270,
            lineHeight: 0.86,
            letterSpacing: -12,
            color: R.altin,
            WebkitTextStroke: `6px ${R.zeminKoyu}`,
            paintOrder: 'stroke fill',
            textShadow: '0 14px 0 rgba(0,0,0,0.45), 0 0 60px rgba(245,183,49,0.35)',
          }}
        >
          30₺
        </div>
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
          <span style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 96, lineHeight: 0.95, color: R.beyaz, textShadow: '0 6px 0 rgba(0,0,0,0.5)'}}>KALANI</span>
          <span
            style={{
              fontFamily: F.baslik,
              fontWeight: 600,
              fontSize: 96,
              lineHeight: 0.95,
              color: R.zeminKoyu,
              background: R.beyaz,
              padding: '4px 22px 10px',
              borderRadius: 12,
              transform: 'rotate(-2deg)',
              boxShadow: '0 10px 0 rgba(0,0,0,0.35)',
            }}
          >
            NEREYE?
          </span>
        </div>
      </div>

      {/* kanal imzası: köşede küçük, kartı kalabalıklaştırmadan */}
      <div style={{position: 'absolute', right: 56, bottom: 36, display: 'flex', alignItems: 'center', gap: 12, opacity: 0.95}}>
        <LogoIkon boyut={40} />
        <span style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 30, letterSpacing: 2, color: R.beyaz}}>
          NEDEN BU <span style={{color: R.altin}}>FİYAT?</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};
