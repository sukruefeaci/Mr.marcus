import React from 'react';
import {AbsoluteFill} from 'remotion';
import ses from '../../../public/konser/ses.json';
import {BitisEkrani, Bolum, ShortKanca} from '../../hesapkitap/Bolum';
import {F, R} from '../../hesapkitap/tema';
import {Logo} from '../../hesapkitap/temel';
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
const ShortSon: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 40, flexDirection: 'column', paddingBottom: 300}}>
    <Logo boyut={70} />
    <div style={{fontFamily: F.baslik, fontSize: 56, color: R.beyaz, textAlign: 'center'}}>Tam hesap kanalda</div>
  </AbsoluteFill>
);

export const KONSER_SHORTLAR = [
  {id: 'KonserShort1', sira: [0, 3, 12, 13], kanca: null},
  {id: 'KonserShort2', sira: [14, 15, 16, 17], kanca: 'ORGANİZATÖR NE ZAMAN KÂRA GEÇER?'},
  {id: 'KonserShort3', sira: [19, 20, 21], kanca: 'BİLET PAHALIYSA SANATÇI MI KAZANIR?'},
].map((s) => ({...s, zaman: zamanla(SES, s.sira, {bosluk: 0.25, son: 1.4})}));

export const KonserShort: React.FC<{no: number}> = ({no}) => {
  const s = KONSER_SHORTLAR[no];
  return (
    <Bolum
      ses={SES}
      sesDosyasi="konser/ses.mp3"
      zaman={s.zaman}
      sahneler={SAHNELER}
      seri={SERI}
      bitis={{sure: 1.4, icerik: <ShortSon />}}
      kanca={s.kanca ? <ShortKanca metin={s.kanca} /> : undefined}
    />
  );
};

export {KonserKapak} from './Kapak';
