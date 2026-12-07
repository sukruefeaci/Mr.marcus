import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ikon, IkonAd} from './grafikler';
import {cl, F, gir, R, yay} from './tema';
import {Altyazi, Logo, LogoIkon, MuzikYatagi, SahneKabugu, SahneSaglayici, SeriRozet, Sfx, UstBar, useDuzen, Zemin} from './temel';
import {SesVerisi, Zaman} from './zaman';
import {interpolate} from 'remotion';

const sesSonuHesap = (z: Zaman) => z.parcalar[z.parcalar.length - 1].son;

/** Paragraf sesi kesilirken bırakılan pay (kare): 2 kare önce, 4 kare sonra. */
const ON = 2;
const ARKA = 4;

export type SahneHaritasi = Record<number, React.FC>;

/**
 * Bir Hesap Kitap bölümünü (uzun video ya da Short) kurar:
 * zemin → paragraf paragraf sahneler + ses → üst bar, altyazı, müzik → bitiş ekranı.
 */
export const Bolum: React.FC<{
  ses: SesVerisi;
  sesDosyasi: string;
  zaman: Zaman;
  sahneler: SahneHaritasi;
  seri: string;
  bitis?: {sure: number; icerik: React.ReactNode};
  ustBarGizli?: number[]; // üst barın gizlendiği paragraflar (ör. başlık sahnesi)
  kanca?: React.ReactNode; // Shorts için ilk saniyelerde üstte duran başlık
}> = ({ses, sesDosyasi, zaman, sahneler, seri, bitis, ustBarGizli = [], kanca}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const kare = (s: number) => Math.round(s * fps);
  // üst bar gizli sahnelerde yumuşakça söner, sonra geri gelir
  const ustBar = zaman.parcalar.reduce((o, p) => {
    if (!ustBarGizli.includes(p.p)) return o;
    return Math.min(o, 1 - interpolate(t, [p.bas - 0.3, p.bas, p.son - 0.3, p.son], [0, 1, 1, 0], cl));
  }, t < sesSonuHesap(zaman) ? 1 : 0);
  const sesSonu = zaman.parcalar[zaman.parcalar.length - 1].son;
  // dosyanın başındaki paragrafta önden pay alınamaz (öncesinde ses yok)
  const on = (p: Zaman['parcalar'][number]) => Math.min(ON, kare(p.kaynakBas), kare(p.sesBas));
  return (
    <AbsoluteFill style={{background: R.zemin}}>
      <Zemin />
      {zaman.parcalar.map((p, i) => {
        const Sahne = sahneler[p.p];
        const sure = p.son - p.bas;
        return (
          <React.Fragment key={p.p}>
            <Sequence from={kare(p.bas)} durationInFrames={kare(p.son) - kare(p.bas)} name={`p${p.p}`}>
              <SahneSaglayici value={{parca: p, ses, sure}}>
                <SahneKabugu sure={sure} whoosh={i > 0} ilk={i === 0}>
                  {Sahne ? <Sahne /> : null}
                </SahneKabugu>
              </SahneSaglayici>
            </Sequence>
            {/* Ses paragrafı kenarlarda pay bırakılarak kesilir (önce ÖN, sonra ARKA kare): ilk/son kelime asla kırpılmaz.
                Paylar paragraf arasındaki sessizliğin içinde kalır, komşu paragrafla çakışmaz. */}
            <Sequence from={kare(p.sesBas) - on(p)} durationInFrames={kare(p.son) - kare(p.sesBas) + on(p) + ARKA} name={`ses p${p.p}`} layout="none">
              <Audio src={staticFile(sesDosyasi)} trimBefore={kare(p.kaynakBas) - on(p)} trimAfter={kare(p.kaynakSon) + ARKA} />
            </Sequence>
          </React.Fragment>
        );
      })}
      {bitis && (
        <Sequence from={kare(sesSonu)} durationInFrames={kare(bitis.sure)} name="bitiş">
          {bitis.icerik}
        </Sequence>
      )}
      <UstBar seri={seri} gorunur={ustBar * 0.9} />
      {kanca}
      <Altyazi kelimeler={zaman.kelimeler} />
      <MuzikYatagi toplam={zaman.toplam} />
    </AbsoluteFill>
  );
};

/* ============================================================ hazır sahne kalıpları */

/** Kanal açılışı: logo + seri rozeti + bölüm adı. */
export const AcilisSahnesi: React.FC<{seri: string; baslik: string; seriAt: number; baslikAt: number; gorsel?: React.ReactNode}> = ({
  seri,
  baslik,
  seriAt,
  baslikAt,
  gorsel,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {dikey} = useDuzen();
  const t = frame / fps;
  const logoS = yay(t, 0.05, fps, 12);
  const bG = yay(t, baslikAt, fps, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 46, paddingBottom: dikey ? 500 : 60}}>
      <div style={{transform: `scale(${logoS})`}}>
        <Logo boyut={dikey ? 70 : 64} t={t} />
      </div>
      <div style={{opacity: gir(t, seriAt, 0.4), transform: `translateY(${(1 - gir(t, seriAt, 0.4)) * 20}px)`}}>
        <SeriRozet seri={seri} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 40, transform: `scale(${bG})`}}>
        {gorsel}
        <div style={{fontFamily: F.baslik, fontWeight: 600, fontSize: dikey ? 190 : 210, color: R.beyaz, letterSpacing: 6, lineHeight: 1}}>{baslik}</div>
      </div>
      <Sfx ad="sting" at={0} ses={0.55} />
      <Sfx ad="whoosh" at={baslikAt} ses={0.3} />
    </AbsoluteFill>
  );
};

/** Bölüm arası durak kartı: "1. DURAK · MALZEME" ekranın ortasında belirir, sonra köşeye küçülür. */
export const DurakKarti: React.FC<{no: string; ad: string; ikon: IkonAd; kalis?: number; renk?: string}> = ({no, ad, ikon, kalis = 2.6, renk = R.altin}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {dikey} = useDuzen();
  const t = frame / fps;
  const g = yay(t, 0.05, fps, 12);
  const k = interpolate(t, [kalis, kalis + 0.6], [0, 1], {...cl});
  const ease = k * k * (3 - 2 * k);
  // ortadan sol üst köşeye (üst barın altına) küçülerek gider
  const olcek = 1 - 0.62 * ease;
  const x = dikey ? 0 : -640 * ease;
  const y = dikey ? -620 * ease : -380 * ease;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{transform: `translate(${x}px, ${y}px) scale(${olcek * g})`, display: 'flex', alignItems: 'center', gap: 34, background: 'rgba(6,16,31,0.6)', padding: '26px 50px', borderRadius: 30, border: `3px solid ${renk}`}}>
        <Ikon ad={ikon} boyut={130} renk={renk} />
        <div>
          <div style={{fontFamily: F.baslik, fontSize: 44, letterSpacing: 10, color: renk, fontWeight: 500}}>{no}</div>
          <div style={{fontFamily: F.baslik, fontSize: 120, color: R.beyaz, fontWeight: 600, lineHeight: 1, letterSpacing: 4}}>{ad}</div>
        </div>
      </div>
      <Sfx ad="whoosh" at={0} ses={0.35} />
      <Sfx ad="pop" at={0.1} ses={0.4} />
    </AbsoluteFill>
  );
};

/** YouTube bitiş ekranı: solda "sıradaki video" alanı, sağda abone ol butonu (YouTube öğeleri bunların üstüne yerleşir). */
export const BitisEkrani: React.FC<{siradaki: string; ikon: IkonAd}> = ({siradaki, ikon}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const tik = 1.6;
  const basili = t > tik && t < tik + 0.25;
  const abone = t > tik + 0.1;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: gir(t, 0, 0.5)}}>
      <div style={{position: 'absolute', top: 80}}>
        <Logo boyut={46} t={t} />
      </div>
      <div style={{display: 'flex', gap: 120, alignItems: 'center'}}>
        <div style={{transform: `scale(${yay(t, 0.2, fps)})`}}>
          <div style={{fontFamily: F.baslik, fontSize: 34, letterSpacing: 6, color: R.altin, marginBottom: 16}}>SIRADAKİ VİDEO</div>
          <div
            style={{
              width: 760,
              height: 428,
              borderRadius: 26,
              border: `4px solid ${R.altin}`,
              background: 'linear-gradient(135deg, rgba(245,183,49,0.18), rgba(20,48,90,0.9))',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
            }}
          >
            <Ikon ad={ikon} boyut={170} renk={R.altin} />
            <div style={{fontFamily: F.baslik, fontSize: 52, color: R.beyaz, fontWeight: 600, textAlign: 'center', padding: '0 40px', lineHeight: 1.1}}>{siradaki}</div>
          </div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, transform: `scale(${yay(t, 0.45, fps)})`}}>
          <div style={{width: 330, height: 330, borderRadius: '50%', border: `4px solid ${R.cizgi}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.04)'}}>
            <LogoIkon boyut={190} t={t} />
          </div>
          <div
            style={{
              fontFamily: F.baslik,
              fontWeight: 600,
              fontSize: 46,
              letterSpacing: 3,
              padding: '18px 56px',
              borderRadius: 999,
              background: abone ? 'rgba(255,255,255,0.15)' : R.kirmizi,
              color: R.beyaz,
              transform: `scale(${basili ? 0.92 : 1})`,
            }}
          >
            {abone ? '✓ ABONE OLUNDU' : 'ABONE OL'}
          </div>
          <Sfx ad="tik" at={tik} ses={0.6} />
          <Sfx ad="kasa" at={tik + 0.1} ses={0.3} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Shorts için ilk saniyelerde ekranın üstünde duran kanca başlığı. */
export const ShortKanca: React.FC<{metin: string; sure?: number}> = ({metin, sure = 3.2}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const g = yay(t, 0.05, fps, 12);
  const c = interpolate(t, [sure, sure + 0.4], [1, 0], cl);
  if (c <= 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 230, pointerEvents: 'none'}}>
      <div
        style={{
          transform: `scale(${g})`,
          opacity: c,
          background: R.altin,
          color: R.zemin,
          fontFamily: F.baslik,
          fontWeight: 600,
          fontSize: 76,
          lineHeight: 1.05,
          padding: '22px 40px',
          borderRadius: 26,
          maxWidth: 940,
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        }}
      >
        {metin}
      </div>
    </AbsoluteFill>
  );
};
