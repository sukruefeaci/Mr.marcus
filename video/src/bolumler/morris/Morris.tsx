import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import cues from '../../../public/morris/cues.json';
import ses from '../../../public/morris/ses.json';
import {Altyazi} from '../../bilesenler/Altyazi';
import {Bantlar, FilmKatmani, Gecis, Itme} from '../../bilesenler/Sinema';
import {Fontlar} from '../../fontlar';
import {OdaSahnesi} from './OdaSahnesi';
import {AgSahnesi, BaslikSahnesi, IsimEtiketi, KodSahnesi, TarihSahnesi} from './Sahneler2D';

export const MORRIS_SURE = cues.sahneler.baslik[1];

export const Morris: React.FC = () => {
  const {fps} = useVideoConfig();
  const S = cues.sahneler;
  const kare = (a: number) => Math.round(a * fps);
  const sahne = (ad: keyof typeof S, icerik: (sure: number) => React.ReactNode, giris = 6, cikis = 4) => {
    const [a, b] = S[ad];
    const sure = kare(b) - kare(a);
    return (
      <Sequence from={kare(a)} durationInFrames={sure} name={ad}>
        <Gecis sure={sure} giris={giris} cikis={cikis}>
          {icerik(sure)}
        </Gecis>
      </Sequence>
    );
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sahne('tarih', () => <TarihSahnesi />, 1, 3)}
      {sahne('oda', (sure) => (
        <>
          <OdaSahnesi sure={sure} />
          <IsimEtiketi isim="ROBERT TAPPAN MORRIS" aciklama="22 yaşında · Cornell Üniversitesi yüksek lisans öğrencisi" bas={1.35} sure={4.6} />
        </>
      ), 10, 4)}
      {sahne('kod', () => <KodSahnesi hataAni={cues.efektler.hata - S.kod[0]} />, 3, 2)}
      {sahne('ag', (sure) => (
        <Itme sure={sure} bas={1} son={1.03}>
          <AgSahnesi birOndaAni={cues.efektler.bir_onda - S.ag[0]} />
        </Itme>
      ), 1, 2)}
      {sahne('baslik', () => <BaslikSahnesi />, 1, 12)}

      <FilmKatmani />
      <Bantlar />
      <Altyazi kelimeler={ses.words} font={Fontlar.sans} />

      <Audio src={staticFile('morris/ses.mp3')} />
      <Audio src={staticFile('morris/muzik.wav')} />
    </AbsoluteFill>
  );
};
