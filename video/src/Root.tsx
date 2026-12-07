import React from 'react';
import {Composition, Still} from 'remotion';
import {Morris, MORRIS_SURE} from './bolumler/morris/Morris';
import {Simit, SIMIT_SURE, SimitKapak, SimitShort, SHORTLAR} from './bolumler/simit/Simit';

export const Root: React.FC = () => (
  <>
    <Composition id="Morris" component={Morris} durationInFrames={Math.round(MORRIS_SURE * 30)} fps={30} width={1920} height={1080} />

    {/* Hesap Kitap · Neden Bu Fiyat? · Simit */}
    <Composition id="Simit" component={Simit} durationInFrames={Math.round(SIMIT_SURE * 30)} fps={30} width={1920} height={1080} />
    {SHORTLAR.map((s, i) => (
      <Composition
        key={s.id}
        id={s.id}
        component={SimitShort}
        defaultProps={{no: i}}
        durationInFrames={Math.round(s.zaman.toplam * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
    <Still id="SimitKapak" component={SimitKapak} width={1280} height={720} />
  </>
);
