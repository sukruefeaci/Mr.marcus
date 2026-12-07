import React from 'react';
import {Composition, Still} from 'remotion';
import {Morris, MORRIS_SURE} from './bolumler/morris/Morris';
import {KanalBanner, KanalBannerKontrol, KanalFiligran, KanalLogo} from './hesapkitap/Kanal';
import {Simit, SIMIT_SURE, SimitKapak, SimitShort, SHORTLAR} from './bolumler/simit/Simit';
import {Konser, KONSER_SURE, KonserKapak, KonserShort, KONSER_SHORTLAR} from './bolumler/konser/Konser';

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

    {/* Hesap Kitap · Neden Bu Fiyat? · Konser bileti */}
    <Composition id="Konser" component={Konser} durationInFrames={Math.round(KONSER_SURE * 30)} fps={30} width={1920} height={1080} />
    {KONSER_SHORTLAR.map((s, i) => (
      <Composition
        key={s.id}
        id={s.id}
        component={KonserShort}
        defaultProps={{no: i}}
        durationInFrames={Math.round(s.zaman.toplam * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
    <Still id="KonserKapak" component={KonserKapak} width={1280} height={720} />

    {/* Kanal kimliği */}
    <Still id="KanalLogo" component={KanalLogo} width={800} height={800} />
    <Still id="KanalBanner" component={KanalBanner} width={2560} height={1440} />
    <Still id="KanalBannerKontrol" component={KanalBannerKontrol} width={2560} height={1440} />
    <Still id="KanalFiligran" component={KanalFiligran} width={150} height={150} />
  </>
);
