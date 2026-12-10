import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import sonSes from '../../../public/konser/shortson.json';
import ses from '../../../public/konser/ses.json';
import {BitisEkrani, Bolum, ShortKanca} from '../../hesapkitap/Bolum';
import {cl, F, R, yay} from '../../hesapkitap/tema';
import {Logo, Sfx} from '../../hesapkitap/temel';
import {SesVerisi, zamanla} from '../../hesapkitap/zaman';
import {SAHNELER} from './sahneler';

const SES = ses as SesVerisi;
const SERI = 'NEDEN BU FİYAT?';
const BITIS = 20;

/* ------------------------------------------------------------ uzun video */
const UZUN = zamanla(
  SES,
  SES.paragraflar.map((_, i) => i),
  {bosluk: 0.3, ekBosluk: {1: 0.7, 5: 1.2, 7: 1.2, 11: 1.2, 14: 0.5, 19: 0.9, 22: 0.6, 24: 0.5}, son: BITIS},
);
export const KONSER_SURE = UZUN.toplam;

export const Konser: React.FC = () => (
  <Bolum
    ses={SES}
    sesDosyasi="konser/ses.mp3"
    zaman={UZUN}
    sahneler={SAHNELER}
    seri={SERI}
    ustBarGizli={[1]}
    bitis={{sure: BITIS, icerik: <BitisEkrani siradaki="Bedava oyunlar nasıl milyarlar kazanıyor?" ikon="oyun" />}}
  />
);

/* ------------------------------------------------------------ Shorts (9:16) */
const SON = sonSes as SesVerisi;
const sonSure = (no: number) => SON.paragraflar[no].e - SON.paragraflar[no].s + 1.6;

/** Short kapanışı: cevabı vermeden soruyu sorar, izleyiciyi uzun videoya yollar (kendi seslendirmesiyle). */
const ShortSoru: React.FC<{no: number}> = ({no}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const par = SON.paragraflar[no];
  const kel = SON.words.filter((w) => w.p === no).map((w) => ({...w, s: w.s - par.s, e: w.e - par.s}));
  const uzunAt = kel.find((w) => w.w.toLocaleLowerCase('tr-TR').startsWith('uzun'))?.s ?? par.e - par.s - 1;
  const b = yay(t, uzunAt, fps, 10);
  const nabiz = 1 + 0.04 * Math.sin(Math.max(0, t - uzunAt) * 7);
  const ok = interpolate((t * 1.6) % 1, [0, 0.5, 1], [0, 18, 0], cl);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 260}}>
      <Audio src={staticFile('konser/shortson.mp3')} trimBefore={Math.max(0, Math.round(par.s * fps) - 2)} trimAfter={Math.round(par.e * fps) + 4} />
      <Logo boyut={56} />
      <div style={{marginTop: 70, width: 960, textAlign: 'center', fontFamily: F.baslik, fontWeight: 600, fontSize: 92, lineHeight: 1.12}}>
        {kel.map((w, i) => {
          const g = interpolate(t, [w.s - 0.05, w.s + 0.12], [0, 1], cl);
          const simdi = t >= w.s && t < (kel[i + 1]?.s ?? 99);
          return (
            <span key={i} style={{display: 'inline-block', marginRight: 22, opacity: g, transform: `translateY(${(1 - g) * 20}px)`, color: simdi ? R.altin : R.beyaz, textShadow: '0 5px 0 rgba(0,0,0,0.5)'}}>
              {w.w.toLocaleUpperCase('tr-TR')}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, transform: `scale(${b * nabiz})`}}>
        <div style={{background: R.altin, color: R.zemin, fontFamily: F.baslik, fontWeight: 700, fontSize: 64, padding: '18px 48px', borderRadius: 999, boxShadow: '0 18px 40px rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>
          TAM HESAP UZUN VİDEODA
        </div>
        <div style={{fontFamily: F.baslik, fontSize: 90, color: R.altin, transform: `translateY(${ok}px)`, lineHeight: 1}}>▼</div>
      </div>
      <Sfx ad="kasa" at={uzunAt} ses={0.35} />
    </AbsoluteFill>
  );
};

// Kapanışta cevap verilmez: her Short, cevabı uzun videoda olan bir soruyla biter.
export const KONSER_SHORTLAR = [
  {id: 'KonserShort1', sira: [0, 3, 12], kanca: null, son: 0},
  {id: 'KonserShort2', sira: [14, 15, 16, 17], kanca: 'ORGANİZATÖR NE ZAMAN KÂRA GEÇER?', son: 1},
  {id: 'KonserShort3', sira: [19, 20, 21], kanca: 'BİLET PAHALIYSA SANATÇI MI KAZANIR?', son: 2},
].map((s) => ({...s, zaman: zamanla(SES, s.sira, {bosluk: 0.25, son: sonSure(s.son) + 0.4})}));

export const KonserShort: React.FC<{no: number}> = ({no}) => {
  const s = KONSER_SHORTLAR[no];
  return (
    <Bolum
      ses={SES}
      sesDosyasi="konser/ses.mp3"
      zaman={s.zaman}
      sahneler={SAHNELER}
      seri={SERI}
      bitis={{sure: sonSure(s.son) + 0.4, icerik: <ShortSoru no={s.son} />}}
      kanca={s.kanca ? <ShortKanca metin={s.kanca} /> : undefined}
    />
  );
};

export {KonserKapak} from './Kapak';
