import React from 'react';
import {AbsoluteFill} from 'remotion';
import ses from '../../../public/simit/ses.json';
import {BitisEkrani, Bolum, ShortKanca} from '../../hesapkitap/Bolum';
import {SimitCizim} from '../../hesapkitap/grafikler';
import {F, R} from '../../hesapkitap/tema';
import {Logo, SeriRozet} from '../../hesapkitap/temel';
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
  {bosluk: 0.55, ekBosluk: {1: 0.9, 5: 1.6, 8: 1.6, 12: 1.6, 15: 0.8, 20: 1.0, 23: 1.2, 25: 0.8}, son: BITIS},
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
].map((s) => ({...s, zaman: zamanla(SES, s.sira, {bosluk: 0.35, son: 1.4})}));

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

/* ------------------------------------------------------------ kapak (thumbnail) */
export const SimitKapak: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 50%, ${R.zemin2} 0%, ${R.zemin} 55%, ${R.zeminKoyu} 100%)`}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 2px, transparent 2.2px)', backgroundSize: '40px 40px'}} />
    <div style={{position: 'absolute', left: -60, top: 70}}>
      <SimitCizim boyut={640} donme={-12} seed="kapak" />
    </div>
    <div style={{position: 'absolute', right: 60, top: 60, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14}}>
      <SeriRozet seri={SERI} />
      <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: 250, color: R.altin, lineHeight: 0.95, letterSpacing: -8, textShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>30₺</div>
      <div style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 92, color: R.beyaz, lineHeight: 1, textAlign: 'right'}}>
        SADECE <span style={{background: R.kirmizi, padding: '0 16px', borderRadius: 12}}>2₺</span>
        <br />
        UN?!
      </div>
    </div>
    <div style={{position: 'absolute', left: 40, bottom: 34}}>
      <Logo boyut={40} />
    </div>
  </AbsoluteFill>
);
