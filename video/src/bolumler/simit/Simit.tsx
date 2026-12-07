import React from 'react';
import {AbsoluteFill} from 'remotion';
import ses from '../../../public/simit/ses.json';
import {BitisEkrani, Bolum, ShortKanca} from '../../hesapkitap/Bolum';
import {F, R} from '../../hesapkitap/tema';
import {Logo} from '../../hesapkitap/temel';
import {SesVerisi, zamanla} from '../../hesapkitap/zaman';
import {SAHNELER} from './sahneler';

const SES = ses as SesVerisi;
const SERI = 'NEDEN BU FİYAT?';
const BITIS = 20; // YouTube bitiş ekranı (5–20 sn)

/* ------------------------------------------------------------ uzun video */
// Bölüm geçişlerinde (durak kartları, ters köşe) nefes alacak ek boşluklar
const UZUN = zamanla(
  SES,
  SES.paragraflar.map((_, i) => i),
  {bosluk: 0.3, ekBosluk: {1: 0.7, 5: 1.2, 8: 1.2, 12: 1.2, 15: 0.5, 20: 0.6, 23: 0.9, 25: 0.5}, son: BITIS},
);
export const SIMIT_SURE = UZUN.toplam;

export const Simit: React.FC = () => (
  <Bolum
    ses={SES}
    sesDosyasi="simit/ses.mp3"
    zaman={UZUN}
    sahneler={SAHNELER}
    seri={SERI}
    ustBarGizli={[1]}
    bitis={{sure: BITIS, icerik: <BitisEkrani siradaki="Konser bileti neden bu kadar pahalı?" ikon="konser" />}}
  />
);

/* ------------------------------------------------------------ Shorts (9:16) */
const ShortSon: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 40, flexDirection: 'column', paddingBottom: 300}}>
    <Logo boyut={70} />
    <div style={{fontFamily: F.baslik, fontSize: 56, color: R.beyaz, textAlign: 'center'}}>Tam hesap kanalda</div>
  </AbsoluteFill>
);

export const SHORTLAR = [
  {id: 'SimitShort1', sira: [0, 6, 7, 25], kanca: null},
  {id: 'SimitShort2', sira: [14, 15, 16], kanca: 'SİMİTÇİ GÜNDE NE KAZANIR?'},
  {id: 'SimitShort3', sira: [20, 21, 22], kanca: null}, // sahnenin kendi başlığı var
].map((s) => ({...s, zaman: zamanla(SES, s.sira, {bosluk: 0.25, son: 1.4})}));

export const SimitShort: React.FC<{no: number}> = ({no}) => {
  const s = SHORTLAR[no];
  return (
    <Bolum
      ses={SES}
      sesDosyasi="simit/ses.mp3"
      zaman={s.zaman}
      sahneler={SAHNELER}
      seri={SERI}
      bitis={{sure: 1.4, icerik: <ShortSon />}}
      kanca={s.kanca ? <ShortKanca metin={s.kanca} /> : undefined}
    />
  );
};

export {SimitKapak} from './Kapak';
