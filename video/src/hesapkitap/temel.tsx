import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {cl, F, gir, R} from './tema';
import {kelimeAni, Parca, SesVerisi} from './zaman';

/* ------------------------------------------------------------ düzen */
/** Yatay (16:9) mi dikey (9:16) mi? Bütün sahneler buna göre kendini dizer. */
export const useDuzen = () => {
  const {width, height, fps} = useVideoConfig();
  return {dikey: height > width, W: width, H: height, fps};
};

/** Sahnenin içeriği için güvenli alan: yatayda üst bar ve alt altyazı bandı, dikeyde Shorts arayüzü dışarıda kalır. */
export const Alan: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const {dikey} = useDuzen();
  return (
    <AbsoluteFill
      style={{
        top: dikey ? 250 : 110,
        bottom: dikey ? 640 : 170,
        left: dikey ? 60 : 120,
        right: dikey ? 60 : 120,
        width: 'auto',
        height: 'auto',
        display: 'flex',
        flexDirection: dikey ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: dikey ? 50 : 90,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ sahne bağlamı */
type SahneBilgi = {parca: Parca; ses: SesVerisi; sure: number};
const SahneCtx = createContext<SahneBilgi | null>(null);
export const SahneSaglayici = SahneCtx.Provider;

/** Sahne içinde: t (saniye), sesin başladığı an ve kelime zamanlayıcı k("susam"). */
export const useSahne = () => {
  const b = useContext(SahneCtx);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!b) throw new Error('useSahne yalnızca sahne içinde kullanılır');
  return {
    t: frame / fps,
    fps,
    sure: b.sure,
    sesBas: b.parca.sesBas - b.parca.bas,
    k: (ifade: string, kacinci = 1) => kelimeAni(b.ses, b.parca, ifade, kacinci),
  };
};

/* ------------------------------------------------------------ ses efekti */
export type SfxAd = 'whoosh' | 'pop' | 'say' | 'kasa' | 'dusus' | 'sting' | 'tik';
const SFX_SURE: Record<SfxAd, number> = {whoosh: 0.7, pop: 0.2, say: 0.9, kasa: 1.1, dusus: 0.75, sting: 1.8, tik: 0.06};

/** Görselle birlikte çalan efekt: `at` saniyesinde (içinde bulunduğu Sequence'e göre). */
export const Sfx: React.FC<{ad: SfxAd; at: number; ses?: number}> = ({ad, at, ses = 0.5}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.ceil(SFX_SURE[ad] * fps) + 2} layout="none">
      <Audio src={staticFile(`hk/sfx/${ad}.wav`)} volume={ses} />
    </Sequence>
  );
};

/** Döngüdeki lo-fi müzik yatağı; başta açılır, sonda kısılır. */
export const MuzikYatagi: React.FC<{toplam: number; ses?: number}> = ({toplam, ses = 0.11}) => {
  const {fps} = useVideoConfig();
  return (
    <Audio
      src={staticFile('hk/muzik.wav')}
      loop
      volume={(f) => ses * interpolate(f / fps, [0, 1.5, toplam - 3, toplam], [0, 1, 1, 0], cl)}
    />
  );
};

/* ------------------------------------------------------------ zemin */
export const Zemin: React.FC = () => {
  const frame = useCurrentFrame();
  const {dikey, W, H} = useDuzen();
  const t = frame / 30;
  const blob = (x: number, y: number, r: number, renk: string, hiz: number, faz: number) => (
    <div
      style={{
        position: 'absolute',
        left: x * W + Math.sin(t * hiz + faz) * 80 - r,
        top: y * H + Math.cos(t * hiz * 0.8 + faz) * 60 - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${renk} 0%, rgba(0,0,0,0) 70%)`,
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${R.zemin2} 0%, ${R.zemin} 55%, ${R.zeminKoyu} 100%)`, overflow: 'hidden'}}>
      {blob(0.15, 0.25, dikey ? 500 : 600, 'rgba(245,183,49,0.07)', 0.11, 0)}
      {blob(0.85, 0.75, dikey ? 600 : 700, 'rgba(91,141,239,0.10)', 0.09, 2)}
      {/* noktalı ızgara: "defter / hesap kâğıdı" hissi */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.6px)',
          backgroundSize: '48px 48px',
          backgroundPosition: `${(t * 4) % 48}px ${(t * 2) % 48}px`,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ logo */
export const LogoIkon: React.FC<{boyut?: number; t?: number}> = ({boyut = 64, t = 99}) => {
  // Yükselen üç çubuk + en uzununun üstünde ₺ madeni parası: "hesap" ve "büyüyen para".
  // (Yalnız çubuklar küçük boyutta telefon sinyal ikonuna benziyordu.)
  const h = [0.3, 0.5, 0.72];
  const para = interpolate(t, [0.35, 0.65], [0, 1], {...cl, easing: Easing.out(Easing.back(2.2))});
  return (
    <svg width={boyut} height={boyut} viewBox="0 0 100 100">
      <rect x="0" y="0" width="100" height="100" rx="22" fill={R.altin} />
      {h.map((v, i) => {
        const g = interpolate(t, [0.1 * i, 0.1 * i + 0.35], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
        const yuk = 66 * v * g;
        return <rect key={i} x={17 + i * 24} y={84 - yuk} width={17} height={yuk} rx={4} fill={R.zemin} />;
      })}
      <g transform={`translate(73.5 23) scale(${para})`}>
        <circle r="14" fill={R.zemin} />
        <circle r="10.5" fill="none" stroke={R.altin} strokeWidth="1.6" />
        <text y="5.6" textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize="15.5" fill={R.altin}>
          ₺
        </text>
      </g>
    </svg>
  );
};

export const Logo: React.FC<{boyut?: number; t?: number}> = ({boyut = 40, t = 99}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: boyut * 0.35}}>
    <LogoIkon boyut={boyut * 1.25} t={t} />
    <div style={{fontFamily: F.baslik, fontWeight: 600, fontSize: boyut, letterSpacing: boyut * 0.06, lineHeight: 1}}>
      <span style={{color: R.beyaz}}>HESAP </span>
      <span style={{color: R.altin}}>KİTAP</span>
    </div>
  </div>
);

/** Köşedeki kalıcı kanal imzası + seri adı. */
export const UstBar: React.FC<{seri: string; gorunur?: number}> = ({seri, gorunur = 1}) => {
  const {dikey} = useDuzen();
  return (
    <div
      style={{
        position: 'absolute',
        top: dikey ? 120 : 44,
        left: dikey ? 60 : 60,
        right: dikey ? 60 : 60,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        opacity: gorunur,
      }}
    >
      <Logo boyut={dikey ? 34 : 28} />
      <SeriRozet seri={seri} kucuk />
    </div>
  );
};

export const SeriRozet: React.FC<{seri: string; kucuk?: boolean}> = ({seri, kucuk}) => (
  <div
    style={{
      fontFamily: F.baslik,
      fontWeight: 500,
      fontSize: kucuk ? 22 : 40,
      letterSpacing: kucuk ? 3 : 6,
      color: R.altin,
      border: `${kucuk ? 2 : 3}px solid ${R.altin}`,
      borderRadius: 999,
      padding: kucuk ? '6px 18px' : '10px 34px',
      background: 'rgba(245,183,49,0.08)',
      whiteSpace: 'nowrap',
    }}
  >
    {seri}
  </div>
);

/* ------------------------------------------------------------ metin */
/** Kelime kelime yükselerek gelen başlık. */
export const Baslik: React.FC<{
  metin: string;
  at: number;
  boyut?: number;
  renk?: string;
  hiz?: number;
  hiza?: 'center' | 'left';
  font?: string;
  agirlik?: number;
  style?: React.CSSProperties;
}> = ({metin, at, boyut = 80, renk = R.beyaz, hiz = 0.06, hiza = 'center', font = F.baslik, agirlik = 600, style}) => {
  const {t} = useSahne();
  return (
    <div style={{fontFamily: font, fontWeight: agirlik, fontSize: boyut, color: renk, lineHeight: 1.12, textAlign: hiza, ...style}}>
      {metin.split(' ').map((w, i) => {
        const g = gir(t, at + i * hiz, 0.4);
        return (
          <span key={i} style={{display: 'inline-block', opacity: g, transform: `translateY(${(1 - g) * 0.4 * boyut}px)`, marginRight: boyut * 0.24}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Yumuşak giriş sarmalayıcı: opaklık + kayma + ölçek. */
export const Gir: React.FC<{at: number; children: React.ReactNode; y?: number; olcek?: number; style?: React.CSSProperties; sure?: number}> = ({
  at,
  children,
  y = 30,
  olcek = 0.96,
  style,
  sure = 0.45,
}) => {
  const {t} = useSahne();
  const g = gir(t, at, sure);
  return (
    <div style={{opacity: g, transform: `translateY(${(1 - g) * y}px) scale(${olcek + (1 - olcek) * g})`, ...style}}>{children}</div>
  );
};

export const Kart: React.FC<{children: React.ReactNode; style?: React.CSSProperties; vurgu?: string}> = ({children, style, vurgu}) => (
  <div
    style={{
      background: 'linear-gradient(180deg, rgba(25,56,104,0.85), rgba(16,40,77,0.85))',
      border: `2px solid ${vurgu ?? R.cizgi}`,
      borderRadius: 28,
      padding: '28px 36px',
      boxShadow: '0 30px 60px rgba(0,0,0,0.35)',
      ...style,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------ sayaç */
export const Sayac: React.FC<{
  at: number;
  den?: number;
  ile: number;
  sure?: number;
  ondalik?: number;
  boyut?: number;
  renk?: string;
  onEk?: string;
  sonEk?: string;
  ses?: boolean;
}> = ({at, den = 0, ile, sure = 0.9, ondalik = 0, boyut = 120, renk = R.beyaz, onEk = '', sonEk = ' ₺', ses = true}) => {
  const {t} = useSahne();
  const p = interpolate(t, [at, at + sure], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const v = den + (ile - den) * p;
  const yuvar = Math.round(v * 10 ** ondalik) / 10 ** ondalik;
  return (
    <span style={{fontFamily: F.metin, fontWeight: 700, fontSize: boyut, color: renk, fontVariantNumeric: 'tabular-nums', letterSpacing: -boyut * 0.02, whiteSpace: 'nowrap'}}>
      {onEk}
      {yuvar.toLocaleString('tr-TR', {minimumFractionDigits: ondalik, maximumFractionDigits: ondalik})}
      {sonEk}
      {ses && <Sfx ad="say" at={at} ses={0.35} />}
    </span>
  );
};

/* ------------------------------------------------------------ rozet */
export const Etiket: React.FC<{metin: string; renk?: string; boyut?: number; dolu?: boolean}> = ({metin, renk = R.altin, boyut = 30, dolu = true}) => (
  <span
    style={{
      fontFamily: F.baslik,
      fontWeight: 600,
      fontSize: boyut,
      letterSpacing: boyut * 0.06,
      padding: `${boyut * 0.18}px ${boyut * 0.55}px`,
      borderRadius: boyut * 0.4,
      background: dolu ? renk : 'transparent',
      border: dolu ? 'none' : `3px solid ${renk}`,
      color: dolu ? R.zemin : renk,
      whiteSpace: 'nowrap',
      display: 'inline-block',
    }}
  >
    {metin}
  </span>
);

/* ------------------------------------------------------------ altyazı */
const parcala = (ws: {w: string; s: number; e: number}[], maks: number) => {
  const out: (typeof ws)[] = [];
  let cur: typeof ws = [];
  for (const k of ws) {
    cur.push(k);
    if (/[.,!?…:;]["”]?$/.test(k.w) || cur.length >= maks) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

export const Altyazi: React.FC<{kelimeler: {w: string; s: number; e: number}[]}> = ({kelimeler}) => {
  const frame = useCurrentFrame();
  const {fps, dikey} = {...useVideoConfig(), ...useDuzen()};
  const t = frame / fps;
  const parcalar = React.useMemo(() => parcala(kelimeler, dikey ? 4 : 7), [kelimeler, dikey]);
  const i = parcalar.findIndex((p, j) => {
    const son = parcalar[j + 1] ? parcalar[j + 1][0].s : p[p.length - 1].e + 0.5;
    return t >= p[0].s - 0.05 && t < Math.min(son, p[p.length - 1].e + 0.5);
  });
  if (i < 0) return null;
  const aktif = parcalar[i];
  const g = interpolate(t, [aktif[0].s - 0.05, aktif[0].s + 0.1], [0, 1], cl);
  return (
    <AbsoluteFill style={{justifyContent: dikey ? 'flex-start' : 'flex-end', alignItems: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          marginTop: dikey ? 1330 : 0,
          marginBottom: dikey ? 0 : 56,
          maxWidth: dikey ? 960 : 1500,
          textAlign: 'center',
          fontFamily: dikey ? F.baslik : F.metin,
          fontSize: dikey ? 72 : 42,
          fontWeight: dikey ? 600 : 600,
          lineHeight: 1.25,
          opacity: g,
          transform: `translateY(${(1 - g) * 10}px) scale(${0.97 + 0.03 * g})`,
          padding: dikey ? 0 : '10px 26px',
          borderRadius: 16,
          background: dikey ? 'transparent' : 'rgba(6,16,31,0.55)',
          textShadow: dikey ? '0 4px 0 rgba(0,0,0,0.6), 0 0 24px rgba(0,0,0,0.6)' : 'none',
        }}
      >
        {aktif.map((k, j) => {
          const soyleniyor = t >= k.s && (t < k.e + 0.05 || j === aktif.length - 1 || t < aktif[j + 1].s);
          const gecti = t >= k.s;
          return (
            <span key={j} style={{marginRight: dikey ? 18 : 12, color: soyleniyor ? R.altin : gecti ? R.beyaz : 'rgba(255,255,255,0.45)', display: 'inline-block'}}>
              {(dikey ? k.w.toLocaleUpperCase('tr-TR') : k.w).replace(/\.\.\.$/, '…')}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ sahne geçişi */
/** Sahne kabuğu: girişte hafif yukarı kayıp belirir, çıkışta söner; çok hafif kamera itmesi. */
export const SahneKabugu: React.FC<{children: React.ReactNode; sure: number; whoosh?: boolean; ilk?: boolean}> = ({children, sure, whoosh = true, ilk = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // ilk sahne: ilk kare dolu olsun (Shorts akışında ve önizlemede boş kare görünmesin)
  const g = ilk ? 1 : interpolate(t, [0, 0.35], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const c = interpolate(t, [sure - 0.25, sure], [1, 0], cl);
  const itme = interpolate(t, [0, sure], [1, 1.025]);
  return (
    <AbsoluteFill style={{opacity: Math.min(g, c), transform: `translateY(${(1 - g) * 24}px) scale(${itme})`}}>
      {children}
      {whoosh && <Sfx ad="whoosh" at={0} ses={0.22} />}
    </AbsoluteFill>
  );
};
