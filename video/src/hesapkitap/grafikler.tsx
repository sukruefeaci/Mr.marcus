import React, {useMemo} from 'react';
import {Easing, interpolate, random} from 'remotion';
import {cl, F, gir, R, sayi, yay} from './tema';
import {Sfx, useSahne} from './temel';

/* ============================================================ SİMİT ÇİZİMİ */
/** Düz (flat) simit: burgulu halka, pekmez parlaklığı, deterministik susamlar. */
export const SimitCizim: React.FC<{boyut?: number; donme?: number; bayat?: boolean; seed?: string; golge?: boolean}> = ({boyut = 420, donme = 0, bayat = false, seed = 's', golge = true}) => {
  const susamlar = useMemo(() => {
    const out: {x: number; y: number; a: number}[] = [];
    for (let i = 0; i < 150; i++) {
      const aci = random(`${seed}a${i}`) * Math.PI * 2;
      const r = 33 + random(`${seed}r${i}`) * 26; // halkanın üstü (iç yarıçap 26 … dış 66)
      out.push({x: 100 + Math.cos(aci) * r, y: 100 + Math.sin(aci) * r, a: random(`${seed}d${i}`) * 180});
    }
    return out;
  }, [seed]);
  const ana = bayat ? '#8E7F6E' : '#C9782F';
  const koyu = bayat ? '#5E5246' : '#8A4714';
  const acik = bayat ? '#B5A898' : '#E8A257';
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 200 200" style={{transform: `rotate(${donme}deg)`, overflow: 'visible'}}>
      <defs>
        <radialGradient id={`sg${seed}`} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor={acik} />
          <stop offset="70%" stopColor={ana} />
          <stop offset="100%" stopColor={koyu} />
        </radialGradient>
        <mask id={`sm${seed}`}>
          <rect width="200" height="200" fill="white" />
          <circle cx="100" cy="100" r="27" fill="black" />
        </mask>
      </defs>
      {golge && <ellipse cx="104" cy="112" rx="78" ry="74" fill="rgba(0,0,0,0.28)" />}
      <circle cx="100" cy="100" r="70" fill={`url(#sg${seed})`} mask={`url(#sm${seed})`} />
      {/* burgu çizgileri */}
      {Array.from({length: 18}).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const x1 = 100 + Math.cos(a) * 30, y1 = 100 + Math.sin(a) * 30;
        const x2 = 100 + Math.cos(a + 0.35) * 68, y2 = 100 + Math.sin(a + 0.35) * 68;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={koyu} strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />;
      })}
      {/* pekmez parlaması */}
      <path d="M 52 70 A 56 56 0 0 1 120 44" stroke="rgba(255,240,210,0.45)" strokeWidth={6} fill="none" strokeLinecap="round" />
      {susamlar.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={2.6} ry={1.4} fill={bayat ? '#CFC6B8' : '#FFF1C9'} transform={`rotate(${s.a} ${s.x} ${s.y})`} />
      ))}
    </svg>
  );
};

/* ============================================================ İKONLAR (düz, tek renk + vurgu) */
export type IkonAd = 'bugday' | 'susam' | 'pekmez' | 'alev' | 'usta' | 'bina' | 'tezgah' | 'saat' | 'dolar' | 'burger' | 'ev' | 'soru' | 'kalem' | 'konser' | 'devlet' | 'telefon' | 'sahne' | 'hoparlor' | 'megafon' | 'mikrofon' | 'canta' | 'kisi' | 'oyun' | 'kalkan';

export const Ikon: React.FC<{ad: IkonAd; boyut?: number; renk?: string}> = ({ad, boyut = 120, renk = R.altin}) => {
  const k = R.zemin;
  const icerik: Record<IkonAd, React.ReactNode> = {
    bugday: (
      <g>
        <line x1="50" y1="92" x2="50" y2="20" stroke={renk} strokeWidth="5" strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <ellipse cx="40" cy={30 + i * 14} rx="7" ry="12" fill={renk} transform={`rotate(-30 40 ${30 + i * 14})`} />
            <ellipse cx="60" cy={30 + i * 14} rx="7" ry="12" fill={renk} transform={`rotate(30 60 ${30 + i * 14})`} />
          </g>
        ))}
        <ellipse cx="50" cy="16" rx="6" ry="11" fill={renk} />
      </g>
    ),
    susam: (
      <g>
        {Array.from({length: 22}).map((_, i) => {
          const x = 18 + random(`sx${i}`) * 64, y = 50 + random(`sy${i}`) * 38 - Math.abs(x - 50) * 0.35 + 12;
          return <ellipse key={i} cx={x} cy={y} rx="6" ry="3.4" fill={renk} transform={`rotate(${random(`sa${i}`) * 180} ${x} ${y})`} />;
        })}
      </g>
    ),
    pekmez: (
      <g>
        <rect x="28" y="30" width="44" height="60" rx="10" fill={renk} />
        <rect x="34" y="18" width="32" height="14" rx="4" fill={renk} opacity="0.7" />
        <rect x="34" y="50" width="32" height="22" rx="4" fill={k} opacity="0.35" />
      </g>
    ),
    alev: (
      <path d="M50 8 C 62 30 80 40 78 64 C 76 84 62 94 50 94 C 34 94 22 82 22 64 C 22 48 34 42 36 26 C 44 36 46 44 50 46 C 54 34 52 20 50 8 Z" fill={renk} />
    ),
    usta: (
      <g>
        <path d="M24 46 C 12 46 12 22 30 24 C 32 8 58 6 62 22 C 80 14 92 40 74 46 Z" fill={renk} />
        <rect x="28" y="44" width="44" height="14" rx="3" fill={renk} opacity="0.75" />
        <circle cx="50" cy="76" r="16" fill={renk} />
      </g>
    ),
    bina: (
      <g>
        <rect x="16" y="38" width="68" height="54" rx="4" fill={renk} />
        <path d="M10 40 L50 12 L90 40 Z" fill={renk} />
        <rect x="42" y="62" width="16" height="30" fill={k} opacity="0.5" />
        <rect x="70" y="16" width="8" height="18" fill={renk} />
      </g>
    ),
    tezgah: (
      <g>
        <rect x="14" y="36" width="72" height="34" rx="5" fill={renk} />
        <path d="M10 36 L18 16 L82 16 L90 36 Z" fill={renk} opacity="0.7" />
        <circle cx="28" cy="82" r="9" fill={renk} />
        <circle cx="72" cy="82" r="9" fill={renk} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={32 + i * 18} cy="52" r="7" fill="none" stroke={k} strokeWidth="4" opacity="0.6" />
        ))}
      </g>
    ),
    saat: (
      <g>
        <circle cx="50" cy="50" r="40" fill={renk} />
        <line x1="50" y1="50" x2="50" y2="24" stroke={k} strokeWidth="6" strokeLinecap="round" />
        <line x1="50" y1="50" x2="68" y2="58" stroke={k} strokeWidth="6" strokeLinecap="round" />
      </g>
    ),
    dolar: (
      <g>
        <circle cx="50" cy="50" r="40" fill={renk} />
        <text x="50" y="68" textAnchor="middle" fontFamily={F.baslik} fontWeight={600} fontSize="52" fill={k}>
          $
        </text>
      </g>
    ),
    burger: (
      <g>
        <path d="M16 46 C 16 18 84 18 84 46 Z" fill={renk} />
        <rect x="12" y="50" width="76" height="9" rx="4" fill={R.turkuaz} />
        <rect x="14" y="61" width="72" height="11" rx="5" fill={R.kirmizi} />
        <path d="M16 76 L84 76 C 84 88 16 88 16 76 Z" fill={renk} />
      </g>
    ),
    ev: (
      <g>
        <path d="M12 48 L50 16 L88 48" stroke={renk} strokeWidth="8" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="24" y="44" width="52" height="44" rx="4" fill={renk} />
        <rect x="42" y="62" width="16" height="26" fill={k} opacity="0.5" />
      </g>
    ),
    soru: (
      <text x="50" y="80" textAnchor="middle" fontFamily={F.baslik} fontWeight={600} fontSize="90" fill={renk}>
        ?
      </text>
    ),
    kalem: (
      <g>
        <rect x="20" y="30" width="60" height="50" rx="8" fill={renk} />
        <rect x="30" y="20" width="40" height="14" rx="4" fill={renk} opacity="0.6" />
        <text x="50" y="66" textAnchor="middle" fontFamily={F.baslik} fontWeight={600} fontSize="30" fill={k}>
          ₺
        </text>
      </g>
    ),
    konser: (
      <g>
        <rect x="10" y="26" width="80" height="48" rx="8" fill={renk} />
        <circle cx="10" cy="50" r="9" fill={k} />
        <circle cx="90" cy="50" r="9" fill={k} />
        <line x1="62" y1="30" x2="62" y2="70" stroke={k} strokeWidth="3" strokeDasharray="5 5" />
        <path d="M30 62 L30 38 L48 34 L48 56" stroke={k} strokeWidth="4" fill="none" />
        <circle cx="26" cy="62" r="5" fill={k} />
        <circle cx="44" cy="58" r="5" fill={k} />
      </g>
    ),
    devlet: (
      <g>
        <path d="M10 34 L50 12 L90 34 Z" fill={renk} />
        <rect x="14" y="36" width="72" height="7" rx="2" fill={renk} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={20 + i * 17} y="46" width="9" height="32" rx="2" fill={renk} />
        ))}
        <rect x="10" y="80" width="80" height="9" rx="2" fill={renk} />
      </g>
    ),
    telefon: (
      <g>
        <rect x="28" y="8" width="44" height="84" rx="9" fill={renk} />
        <rect x="33" y="18" width="34" height="58" rx="3" fill={k} opacity="0.55" />
        <rect x="37" y="56" width="26" height="12" rx="4" fill={renk} />
        <circle cx="50" cy="84" r="3.5" fill={k} opacity="0.6" />
      </g>
    ),
    sahne: (
      <g>
        <path d="M22 14 L10 60 L36 60 Z" fill={renk} opacity="0.35" />
        <path d="M78 14 L64 60 L90 60 Z" fill={renk} opacity="0.35" />
        <rect x="16" y="8" width="12" height="9" rx="2" fill={renk} />
        <rect x="72" y="8" width="12" height="9" rx="2" fill={renk} />
        <rect x="6" y="62" width="88" height="12" rx="3" fill={renk} />
        <rect x="12" y="74" width="76" height="16" fill={renk} opacity="0.7" />
        <circle cx="50" cy="44" r="7" fill={renk} />
        <path d="M40 62 C 40 52 60 52 60 62 Z" fill={renk} />
      </g>
    ),
    hoparlor: (
      <g>
        <rect x="22" y="8" width="56" height="84" rx="8" fill={renk} />
        <circle cx="50" cy="30" r="10" fill={k} opacity="0.55" />
        <circle cx="50" cy="64" r="18" fill={k} opacity="0.55" />
        <circle cx="50" cy="64" r="7" fill={renk} />
      </g>
    ),
    megafon: (
      <g>
        <path d="M18 40 L62 18 L62 82 L18 60 Z" fill={renk} />
        <rect x="8" y="38" width="14" height="24" rx="4" fill={renk} />
        <path d="M30 60 L36 84 L46 84 L42 64 Z" fill={renk} opacity="0.75" />
        <path d="M72 36 Q 82 50 72 64" stroke={renk} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M80 28 Q 96 50 80 72" stroke={renk} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    ),
    mikrofon: (
      <g>
        <rect x="36" y="8" width="28" height="46" rx="14" fill={renk} />
        <path d="M26 44 C 26 72 74 72 74 44" stroke={renk} strokeWidth="6" fill="none" strokeLinecap="round" />
        <line x1="50" y1="68" x2="50" y2="86" stroke={renk} strokeWidth="6" />
        <rect x="32" y="84" width="36" height="7" rx="3" fill={renk} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1="40" x2="60" y1={20 + i * 9} y2={20 + i * 9} stroke={k} strokeWidth="3" opacity="0.5" />
        ))}
      </g>
    ),
    canta: (
      <g>
        <rect x="36" y="16" width="28" height="16" rx="5" fill="none" stroke={renk} strokeWidth="6" />
        <rect x="10" y="30" width="80" height="56" rx="8" fill={renk} />
        <rect x="10" y="50" width="80" height="5" fill={k} opacity="0.45" />
        <rect x="44" y="46" width="12" height="14" rx="2" fill={k} opacity="0.6" />
      </g>
    ),
    kisi: (
      <g>
        <circle cx="50" cy="30" r="18" fill={renk} />
        <path d="M16 92 C 16 58 84 58 84 92 Z" fill={renk} />
      </g>
    ),
    oyun: (
      <g>
        <path d="M24 30 L76 30 C 92 30 96 52 92 70 C 89 84 76 84 68 72 L62 64 L38 64 L32 72 C 24 84 11 84 8 70 C 4 52 8 30 24 30 Z" fill={renk} />
        <rect x="22" y="44" width="16" height="5" rx="2" fill={k} />
        <rect x="27.5" y="38.5" width="5" height="16" rx="2" fill={k} />
        <circle cx="68" cy="42" r="4.5" fill={k} />
        <circle cx="76" cy="51" r="4.5" fill={k} />
      </g>
    ),
    kalkan: (
      <g>
        <path d="M50 8 L84 20 L84 46 C 84 70 68 86 50 94 C 32 86 16 70 16 46 L16 20 Z" fill={renk} />
        <path d="M34 50 L46 62 L68 38" stroke={k} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  };
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 100 100">
      {icerik[ad]}
    </svg>
  );
};

/** Daire içinde ikon, yaylanarak gelir. */
export const IkonRozet: React.FC<{ad: IkonAd; at: number; boyut?: number; renk?: string; zemin?: string; ses?: boolean}> = ({
  ad,
  at,
  boyut = 200,
  renk = R.altin,
  zemin = 'rgba(245,183,49,0.12)',
  ses = true,
}) => {
  const {t, fps} = useSahne();
  const s = yay(t, at, fps, 11);
  return (
    <div
      style={{
        width: boyut,
        height: boyut,
        borderRadius: '50%',
        background: zemin,
        border: `3px solid ${renk}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${s})`,
        flexShrink: 0,
      }}
    >
      <Ikon ad={ad} boyut={boyut * 0.62} renk={renk} />
      {ses && <Sfx ad="pop" at={at} ses={0.4} />}
    </div>
  );
};

/* ============================================================ FİYAT ŞERİDİ (yığılı bar) */
export type Dilim = {ad: string; deger: number; renk: string; at: number; yaziRengi?: string};

/** 30 liranın parçalara ayrıldığı yatay şerit — kanalın "fatura" görseli. */
export const FiyatSeridi: React.FC<{
  toplam: number;
  dilimler: Dilim[];
  genislik?: number;
  yukseklik?: number;
  kalanEtiket?: string;
  kalanAt?: number;
  baslik?: string;
}> = ({toplam, dilimler, genislik = 1500, yukseklik = 110, kalanEtiket, kalanAt = 0, baslik}) => {
  const {t} = useSahne();
  let x = 0;
  const kullanilan = dilimler.reduce((a, d) => a + (t >= d.at ? d.deger : 0), 0);
  return (
    <div style={{width: genislik}}>
      {baslik && <div style={{fontFamily: F.baslik, fontSize: 30, letterSpacing: 4, color: R.soluk, marginBottom: 14}}>{baslik}</div>}
      <div style={{position: 'relative', width: genislik, height: yukseklik, borderRadius: 18, background: 'rgba(255,255,255,0.06)', border: `2px solid ${R.cizgi}`, overflow: 'hidden'}}>
        {dilimler.map((d, i) => {
          const g = interpolate(t, [d.at, d.at + 0.6], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
          const w = (d.deger / toplam) * genislik;
          const sol = x;
          x += w;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: sol,
                top: 0,
                height: '100%',
                width: w * g,
                background: d.renk,
                borderRight: g > 0.98 ? `3px solid ${R.zemin}` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <div style={{opacity: gir(t, d.at + 0.35, 0.3), textAlign: 'center', fontFamily: F.baslik, color: d.yaziRengi ?? R.zemin, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
                <div style={{fontSize: Math.min(34, w * 0.3), fontWeight: 600}}>{sayi(d.deger, d.deger % 1 ? 1 : 0)} ₺</div>
                {w > 150 && <div style={{fontSize: 22, letterSpacing: 2, fontWeight: 500}}>{d.ad}</div>}
              </div>
              <Sfx ad="pop" at={d.at} ses={0.3} />
            </div>
          );
        })}
        {kalanEtiket && (
          <div
            style={{
              position: 'absolute',
              left: (kullanilan / toplam) * genislik,
              right: 0,
              top: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: F.baslik,
              fontSize: 40,
              fontWeight: 600,
              color: R.beyaz,
              opacity: gir(t, kalanAt, 0.4),
              letterSpacing: 2,
            }}
          >
            {kalanEtiket}
          </div>
        )}
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.metin, fontSize: 24, color: R.soluk, marginTop: 10}}>
        <span>0 ₺</span>
        <span>{toplam} ₺</span>
      </div>
    </div>
  );
};

/* ============================================================ YATAY BAR GRAFİK */
export type Bar = {ad: string; deger: number; renk?: string; at: number; ikon?: IkonAd; ondalik?: number};

export const BarGrafik: React.FC<{barlar: Bar[]; maks: number; genislik?: number; kalinlik?: number; etiketGenislik?: number}> = ({
  barlar,
  maks,
  genislik = 900,
  kalinlik = 78,
  etiketGenislik = 260,
}) => {
  const {t} = useSahne();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: genislik}}>
      {barlar.map((b, i) => {
        const g = interpolate(t, [b.at, b.at + 0.8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
        const gorunur = gir(t, b.at - 0.05, 0.3);
        const alan = genislik - etiketGenislik - 150;
        const renk = b.renk ?? R.altin;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: gorunur}}>
            <div style={{width: etiketGenislik, display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'flex-end'}}>
              {b.ikon && <Ikon ad={b.ikon} boyut={54} renk={renk} />}
              <span style={{fontFamily: F.baslik, fontWeight: 500, fontSize: 36, color: R.beyaz, letterSpacing: 1, whiteSpace: 'nowrap'}}>{b.ad}</span>
            </div>
            <div style={{width: Math.max(8, (b.deger / maks) * alan * g), height: kalinlik, borderRadius: 14, background: renk}} />
            <span style={{fontFamily: F.metin, fontWeight: 700, fontSize: 44, color: renk, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
              {sayi(b.deger * g, b.ondalik ?? (b.deger % 1 ? 1 : 0))} ₺
            </span>
            <Sfx ad="pop" at={b.at} ses={0.3} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================ HALKA (donut) */
export const Halka: React.FC<{dilimler: Dilim[]; toplam: number; boyut?: number; kalinlik?: number; merkez?: React.ReactNode}> = ({
  dilimler,
  toplam,
  boyut = 520,
  kalinlik = 90,
  merkez,
}) => {
  const {t} = useSahne();
  const r = (boyut - kalinlik) / 2;
  const cevre = 2 * Math.PI * r;
  let bas = 0;
  return (
    <div style={{position: 'relative', width: boyut, height: boyut, flexShrink: 0}}>
      <svg width={boyut} height={boyut} style={{transform: 'rotate(-90deg)'}}>
        <circle cx={boyut / 2} cy={boyut / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={kalinlik} fill="none" />
        {dilimler.map((d, i) => {
          const g = interpolate(t, [d.at, d.at + 0.7], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
          const uzun = (d.deger / toplam) * cevre;
          const el = (
            <circle
              key={i}
              cx={boyut / 2}
              cy={boyut / 2}
              r={r}
              stroke={d.renk}
              strokeWidth={kalinlik}
              fill="none"
              strokeDasharray={`${Math.max(0, uzun * g - 4)} ${cevre}`}
              strokeDashoffset={-bas}
            />
          );
          bas += uzun;
          return el;
        })}
      </svg>
      {dilimler.map((d, i) => (
        <Sfx key={i} ad="pop" at={d.at} ses={0.3} />
      ))}
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>{merkez}</div>
    </div>
  );
};

/** Halkanın yanındaki açıklama listesi. */
export const Lejant: React.FC<{dilimler: Dilim[]; boyut?: number}> = ({dilimler, boyut = 38}) => {
  const {t} = useSahne();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: boyut * 0.5}}>
      {dilimler.map((d, i) => {
        const g = gir(t, d.at, 0.4);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: g, transform: `translateX(${(1 - g) * 30}px)`}}>
            <div style={{width: boyut * 0.7, height: boyut * 0.7, borderRadius: 8, background: d.renk}} />
            <span style={{fontFamily: F.baslik, fontSize: boyut, color: R.beyaz, fontWeight: 500, minWidth: boyut * 6.4}}>{d.ad}</span>
            <span style={{fontFamily: F.metin, fontSize: boyut, color: d.renk, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>
              {sayi(d.deger, d.deger % 1 ? 1 : 0)} ₺
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================ CANLI HESAP SATIRI */
export type Terim = {m: string; at: number; renk?: string; sayac?: {ile: number; ondalik?: number; sonEk?: string}};

/** "220 × 20 ₺ = 4.400 ₺" gibi satırlar; her terim kendi kelimesinde belirir, sonuç sayaçla akar. */
export const HesapSatiri: React.FC<{terimler: Terim[]; boyut?: number; ciz?: {at: number}}> = ({terimler, boyut = 96, ciz}) => {
  const {t} = useSahne();
  const cizG = ciz ? interpolate(t, [ciz.at, ciz.at + 0.4], [0, 1], cl) : 0;
  return (
    <div style={{position: 'relative', display: 'flex', alignItems: 'baseline', gap: boyut * 0.28, fontFamily: F.metin, fontWeight: 700, fontSize: boyut, whiteSpace: 'nowrap'}}>
      {terimler.map((tr, i) => {
        const g = gir(t, tr.at, 0.3);
        let icerik: React.ReactNode = tr.m;
        if (tr.sayac) {
          const p = interpolate(t, [tr.at, tr.at + 0.9], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
          const v = tr.sayac.ile * p;
          icerik = `${sayi(Math.round(v * 10 ** (tr.sayac.ondalik ?? 0)) / 10 ** (tr.sayac.ondalik ?? 0), tr.sayac.ondalik ?? 0)}${tr.sayac.sonEk ?? ' ₺'}`;
        }
        return (
          <span key={i} style={{opacity: g, transform: `translateY(${(1 - g) * 20}px)`, display: 'inline-block', color: tr.renk ?? R.beyaz, fontVariantNumeric: 'tabular-nums'}}>
            {icerik}
            {tr.sayac ? <Sfx ad="say" at={tr.at} ses={0.3} /> : <Sfx ad="tik" at={tr.at} ses={0.25} />}
          </span>
        );
      })}
      {ciz && (
        <div style={{position: 'absolute', left: -10, top: '52%', height: 8, borderRadius: 4, width: `calc(${cizG * 100}% + 20px)`, background: R.kirmizi}} />
      )}
    </div>
  );
};

/* ============================================================ SİMİT IZGARASI */
/** n küçük simit; `kirmizi` tanesi belirli anda bayatlayıp kırmızı çerçeveye girer. */
export const SimitIzgara: React.FC<{n: number; sutun: number; boyut: number; at: number; kayip?: {adet: number; at: number}}> = ({n, sutun, boyut, at, kayip}) => {
  const {t} = useSahne();
  return (
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${sutun}, ${boyut}px)`, gap: boyut * 0.12}}>
      {Array.from({length: n}).map((_, i) => {
        const g = gir(t, at + i * (1.2 / n), 0.25);
        const kayipMi = kayip && i >= n - kayip.adet;
        const k = kayipMi ? gir(t, kayip!.at + (i - (n - kayip!.adet)) * 0.03, 0.3) : 0;
        return (
          <div key={i} style={{opacity: g * (1 - 0.25 * k), transform: `scale(${0.6 + 0.4 * g})`, position: 'relative'}}>
            <SimitCizim boyut={boyut} seed={`iz${i % 7}`} bayat={k > 0.5} />
            {kayipMi && (
              <div style={{position: 'absolute', inset: -2, borderRadius: '50%', border: `${Math.max(2, boyut * 0.06)}px solid ${R.kirmizi}`, opacity: k}} />
            )}
          </div>
        );
      })}
      {kayip && <Sfx ad="dusus" at={kayip.at} ses={0.45} />}
    </div>
  );
};

/* ============================================================ MERDİVEN GRAFİĞİ (menü maliyeti) */
export const MerdivenGrafik: React.FC<{genislik?: number; yukseklik?: number; maliyetAt: number; fiyatAt: number}> = ({
  genislik = 1300,
  yukseklik = 560,
  maliyetAt,
  fiyatAt,
}) => {
  const {t} = useSahne();
  const ay = 12;
  const px = (m: number) => 90 + (m / ay) * (genislik - 140);
  const py = (v: number) => yukseklik - 60 - ((v - 18) / 14) * (yukseklik - 110);
  // maliyet (fiyat eşdeğeri) her ay biraz artar: 20 → ~30.5
  const maliyet = (m: number) => 20 * Math.pow(1.036, m);
  // fiyat: basamaklar (zam günleri), 20 → 25 → 30
  const fiyat = (m: number) => (m < 5 ? 20 : m < 10 ? 25 : 30);
  const mG = interpolate(t, [maliyetAt, maliyetAt + 2.2], [0, 1], cl);
  const fG = interpolate(t, [fiyatAt, fiyatAt + 2.6], [0, 1], cl);
  const adim = 120;
  const mYol = Array.from({length: adim + 1}, (_, i) => {
    const m = (i / adim) * ay * mG;
    return `${i ? 'L' : 'M'}${px(m)},${py(maliyet(m))}`;
  }).join(' ');
  const fNok: string[] = [];
  const son = ay * fG;
  let onceki = fiyat(0);
  fNok.push(`M${px(0)},${py(onceki)}`);
  for (let i = 1; i <= adim; i++) {
    const m = (i / adim) * son;
    const v = fiyat(m);
    if (v !== onceki) fNok.push(`L${px(m)},${py(onceki)}`);
    fNok.push(`L${px(m)},${py(v)}`);
    onceki = v;
  }
  const aylar = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  return (
    <svg width={genislik} height={yukseklik} style={{overflow: 'visible'}}>
      {[20, 25, 30].map((v) => (
        <g key={v}>
          <line x1={px(0)} x2={px(ay)} y1={py(v)} y2={py(v)} stroke={R.cizgi} strokeWidth={2} />
          <text x={px(0) - 18} y={py(v) + 10} textAnchor="end" fontFamily={F.metin} fontSize={28} fill={R.soluk}>
            {v} ₺
          </text>
        </g>
      ))}
      {aylar.map((a, i) => (
        <text key={a} x={px(i + 0.5)} y={yukseklik - 14} textAnchor="middle" fontFamily={F.metin} fontSize={22} fill={R.soluk}>
          {a}
        </text>
      ))}
      <path d={mYol} stroke={R.altin} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {fG > 0 && <path d={fNok.join(' ')} stroke={R.beyaz} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      <text x={px(ay * Math.max(0.02, mG)) + 16} y={py(maliyet(ay * mG)) - 18} fontFamily={F.baslik} fontSize={32} fill={R.altin} opacity={gir(t, maliyetAt, 0.3)}>
        MALİYET
      </text>
      <text x={px(ay * Math.max(0.02, fG)) + 16} y={py(fiyat(ay * fG)) + 44} fontFamily={F.baslik} fontSize={32} fill={R.beyaz} opacity={gir(t, fiyatAt, 0.3)}>
        FİYAT
      </text>
      <Sfx ad="whoosh" at={maliyetAt} ses={0.2} />
      <Sfx ad="tik" at={fiyatAt + 2.6 * (5 / 12)} ses={0.5} />
      <Sfx ad="tik" at={fiyatAt + 2.6 * (10 / 12)} ses={0.5} />
    </svg>
  );
};

/* ============================================================ FİYAT ETİKETİ */
export const FiyatEtiketi: React.FC<{children: React.ReactNode; renk?: string; boyut?: number; donme?: number}> = ({children, renk = R.altin, boyut = 1, donme = -6}) => (
  <div style={{position: 'relative', transform: `rotate(${donme}deg) scale(${boyut})`, display: 'inline-flex'}}>
    <div
      style={{
        background: renk,
        color: R.zemin,
        fontFamily: F.metin,
        fontWeight: 700,
        fontSize: 110,
        padding: '18px 48px 18px 80px',
        borderRadius: '24px',
        clipPath: 'polygon(0 50%, 13% 0, 100% 0, 100% 100%, 13% 100%)',
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
        lineHeight: 1,
      }}
    >
      {children}
    </div>
    <div style={{position: 'absolute', left: 34, top: '50%', width: 22, height: 22, marginTop: -11, borderRadius: '50%', background: R.zemin}} />
  </div>
);

/* ============================================================ KONUŞMA BALONU */
export const Balon: React.FC<{children: React.ReactNode; at: number; boyut?: number}> = ({children, at, boyut = 54}) => {
  const {t, fps} = useSahne();
  const s = yay(t, at, fps, 12);
  return (
    <div style={{transform: `scale(${s})`, transformOrigin: '15% 100%', position: 'relative'}}>
      <div style={{background: R.beyaz, color: R.zemin, fontFamily: F.metin, fontWeight: 700, fontSize: boyut, padding: '22px 40px', borderRadius: 40, whiteSpace: 'nowrap'}}>
        {children}
      </div>
      <div style={{position: 'absolute', left: 60, bottom: -26, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `30px solid ${R.beyaz}`}} />
      <Sfx ad="pop" at={at} ses={0.4} />
    </div>
  );
};
