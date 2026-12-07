import React from 'react';
import {AcilisSahnesi, DurakKarti} from '../../hesapkitap/Bolum';
import {
  Balon,
  BarGrafik,
  FiyatEtiketi,
  FiyatSeridi,
  Halka,
  HesapSatiri,
  Ikon,
  IkonAd,
  IkonRozet,
  Lejant,
  MerdivenGrafik,
  SimitCizim,
  SimitIzgara,
} from '../../hesapkitap/grafikler';
import {F, gir, R, yay} from '../../hesapkitap/tema';
import {Alan, Baslik, Etiket, Gir, Kart, Sayac, Sfx, useDuzen, useSahne} from '../../hesapkitap/temel';

/* Renk dili: maliyet kalemleri kırmızı tonlarında, kâr/kazanç altın, fiyat beyaz. */
const K1 = R.kirmizi;
const K2 = '#F47C7C';
const K3 = '#C73B3B';
export const DILIM = {malzeme: '#F47C7C', firinGider: R.kirmizi, firinKar: R.mavi, simitci: R.altin};

const Ok: React.FC<{at: number; boyut?: number; renk?: string; asagi?: boolean}> = ({at, boyut = 90, renk = R.soluk, asagi}) => {
  const {t} = useSahne();
  const g = gir(t, at, 0.35);
  return (
    <svg width={boyut} height={boyut * 0.6} viewBox="0 0 100 60" style={{opacity: g, transform: `${asagi ? 'rotate(90deg) ' : ''}translateX(${(1 - g) * -20}px)`, flexShrink: 0}}>
      <path d="M5 30 L80 30 M60 10 L85 30 L60 50" stroke={renk} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Not: React.FC<{metin: string; at: number}> = ({metin, at}) => {
  const {t} = useSahne();
  return (
    <div style={{opacity: gir(t, at, 0.4) * 0.85, fontFamily: F.metin, fontSize: 28, color: R.soluk, letterSpacing: 0.5}}>
      {metin}
    </div>
  );
};

/* ------------------------------------------------------------ p0 · KANCA */
export const S0: React.FC = () => {
  const {t, k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 60 : 50}}>
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 30 : 110}}>
        <SimitCizim boyut={dikey ? 520 : 400} donme={t * 6} seed="kanca" />
        {/* ilk kare dolu olsun: fiyat baştan 30 ₺, "otuz" denince zıplar */}
        <div style={{transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - k('Otuz')) / 0.35)))})`}}>
          <FiyatEtiketi boyut={dikey ? 1.35 : 1.1}>30 ₺</FiyatEtiketi>
          <Sfx ad="kasa" at={k('Otuz')} ses={0.3} />
        </div>
      </div>
      <FiyatSeridi
        toplam={30}
        genislik={dikey ? 960 : 1400}
        yukseklik={dikey ? 120 : 110}
        dilimler={[{ad: 'UN', deger: 2, renk: K1, at: k('iki lirası'), yaziRengi: R.beyaz}]}
        kalanEtiket="28 ₺ → NEREYE?"
        kalanAt={k('yirmi sekiz')}
      />
      <Sfx ad="dusus" at={k('iki lirası')} ses={0.25} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p1 · AÇILIŞ */
export const S1: React.FC = () => {
  const {k, t} = useSahne();
  return (
    <AcilisSahnesi
      seri="NEDEN BU FİYAT?"
      baslik="SİMİT"
      seriAt={k('Neden')}
      baslikAt={k('simit')}
      gorsel={<SimitCizim boyut={190} donme={t * 20} seed="acilis" />}
    />
  );
};

/* ------------------------------------------------------------ p2 · ZAM */
export const S2: React.FC = () => {
  const {k, t} = useSahne();
  const ciz = gir(t, k('otuz'), 0.35);
  return (
    <Alan style={{flexDirection: 'column', gap: 60}}>
      <Gir at={k('İstanbul')}>
        <Etiket metin="EYLÜL 2026 · İSTANBUL" dolu={false} renk={R.soluk} boyut={34} />
      </Gir>
      <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
        <Gir at={k('yirmi beş')}>
          <div style={{position: 'relative'}}>
            <FiyatEtiketi renk={R.beyaz} donme={-4}>
              25 ₺
            </FiyatEtiketi>
            <div style={{position: 'absolute', left: '8%', top: '50%', height: 10, width: `${ciz * 92}%`, background: R.kirmizi, borderRadius: 5, transform: 'rotate(-8deg)'}} />
          </div>
        </Gir>
        <Ok at={k('otuz')} />
        <Gir at={k('otuz')} olcek={0.6}>
          <FiyatEtiketi donme={-4}>30 ₺</FiyatEtiketi>
          <Sfx ad="kasa" at={k('otuz')} ses={0.3} />
        </Gir>
        <Gir at={k('yüzde')} olcek={0.5}>
          <Etiket metin="+%20" renk={R.kirmizi} boyut={64} />
          <Sfx ad="dusus" at={k('yüzde')} ses={0.35} />
        </Gir>
      </div>
      <div style={{alignSelf: 'flex-start', marginLeft: 330}}>
        <Balon at={k('Un')}>“Un pahalandı herhalde…”</Balon>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p3 · ENDEKS */
const EndeksKart: React.FC<{at: number; baslik: string; alt: string; altAt: number; gorsel: React.ReactNode; vurgu?: string}> = ({at, baslik, alt, altAt, gorsel, vurgu}) => (
  <Gir at={at} olcek={0.85}>
    <Kart style={{width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28}} vurgu={vurgu}>
      {gorsel}
      <div style={{fontFamily: F.baslik, fontSize: 64, fontWeight: 600, color: R.beyaz, letterSpacing: 2}}>{baslik}</div>
      <Gir at={altAt} y={10}>
        <div style={{fontFamily: F.metin, fontSize: 32, color: R.soluk, textAlign: 'center', lineHeight: 1.3}}>{alt}</div>
      </Gir>
    </Kart>
    <Sfx ad="pop" at={at} ses={0.4} />
  </Gir>
);

export const S3: React.FC = () => {
  const {k, t} = useSahne();
  return (
    <Alan>
      <EndeksKart
        at={k('Big')}
        baslik="BIG MAC ENDEKSİ"
        alt={'Hamburger fiyatından\nparanın gerçek değeri'}
        altAt={k('Hamburger')}
        gorsel={<Ikon ad="burger" boyut={220} renk={R.altin} />}
      />
      <Gir at={k('Bizim')} olcek={0.4}>
        <div style={{fontFamily: F.baslik, fontSize: 90, color: R.altin}}>vs</div>
      </Gir>
      <EndeksKart
        at={k('simidimiz')}
        baslik="SİMİT ENDEKSİ"
        alt="Herkesin her gün aldığı, cebe dokunan fiyat"
        altAt={k('Herkesin')}
        gorsel={<SimitCizim boyut={220} donme={t * 10} seed="endeks" />}
        vurgu={R.altin}
      />
    </Alan>
  );
};

/* ------------------------------------------------------------ p4 · YOL HARİTASI */
const DurakKucuk: React.FC<{no: string; ad: string; ikon: IkonAd; at: number; renk?: string}> = ({no, ad, ikon, at, renk = R.altin}) => (
  <Gir at={at} olcek={0.7}>
    <Kart style={{width: 330, height: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}} vurgu={renk}>
      <Ikon ad={ikon} boyut={150} renk={renk} />
      <div style={{fontFamily: F.baslik, fontSize: 30, letterSpacing: 6, color: renk}}>{no}</div>
      <div style={{fontFamily: F.baslik, fontSize: 52, color: R.beyaz, fontWeight: 600, textAlign: 'center', lineHeight: 1.05}}>{ad}</div>
    </Kart>
    <Sfx ad="pop" at={at} ses={0.4} />
  </Gir>
);

export const S4: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', gap: 40}}>
        <DurakKucuk no="1" ad="MALZEME" ikon="bugday" at={k('malzeme')} />
        <DurakKucuk no="2" ad="FIRIN" ikon="alev" at={k('fırın')} />
        <DurakKucuk no="3" ad="TEZGÂH" ikon="tezgah" at={k('tezgâh')} />
        <DurakKucuk no="4" ad="GİZLİ KALEM" ikon="soru" at={k('gizli')} renk={R.kirmizi} />
      </div>
      <Not metin="ⓘ  Örnek hesap · sektör haberlerinden derlenmiş, yuvarlanmış rakamlar · fırından fırına değişir" at={k('Not')} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p5 · MALZEME: UN */
export const S5: React.FC = () => {
  const {k} = useSahne();
  const icerik = k('Bir simit') - 0.4;
  return (
    <>
      <DurakKarti no="1. DURAK" ad="MALZEME" ikon="bugday" kalis={icerik - 0.3} />
      <Alan style={{flexDirection: 'column', gap: 70, paddingTop: 80}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
          <IkonRozet ad="bugday" at={k('yüz gram')} boyut={210} />
          <HesapSatiri
            terimler={[
              {m: '100 g', at: k('yüz gram')},
              {m: '×', at: k('kilosu'), renk: R.soluk},
              {m: '20 ₺/kg', at: k('yirmi')},
              {m: '=', at: k('iki lira') - 0.3, renk: R.soluk},
              {m: '', at: k('iki lira'), renk: K1, sayac: {ile: 2}},
            ]}
          />
        </div>
        <FiyatSeridi
          toplam={30}
          genislik={1400}
          dilimler={[{ad: 'UN', deger: 2, renk: K1, at: k('Otuz'), yaziRengi: R.beyaz}]}
          kalanEtiket="otuz liranın 1/15'i"
          kalanAt={k('on beşte')}
        />
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p6 · SUSAM */
export const S6: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row'}}>
      <div style={{display: 'flex', flexDirection: dikey ? 'row' : 'column', alignItems: 'center', gap: 34}}>
        <IkonRozet ad="susam" at={k('susam')} boyut={dikey ? 230 : 260} />
        <Gir at={k('dolarla')} olcek={0.6}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <Ikon ad="dolar" boyut={86} renk={R.altin} />
            <div style={{fontFamily: F.baslik, fontSize: 38, color: R.beyaz, lineHeight: 1.1}}>
              BÜYÜK KISMI İTHAL
              <br />
              <span style={{color: R.altin}}>fiyatı dolarla oynar</span>
            </div>
          </div>
        </Gir>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
        <Gir at={0.2}>
          <div style={{fontFamily: F.baslik, fontSize: 40, letterSpacing: 4, color: R.soluk}}>SİMİT BAŞINA</div>
        </Gir>
        <BarGrafik
          genislik={dikey ? 960 : 900}
          maks={3.2}
          etiketGenislik={dikey ? 250 : 260}
          barlar={[
            {ad: 'Un', deger: 2, renk: K2, at: k('un'), ikon: 'bugday'},
            {ad: 'Susam', deger: 3, renk: K1, at: k('üç'), ikon: 'susam'},
          ]}
        />
        <Gir at={k('undan')} olcek={0.6}>
          <Etiket metin="SUSAM > UN" renk={R.altin} boyut={46} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p7 · MALZEME TOPLAMI */
export const S7: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 50 : 46}}>
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 40 : 90}}>
        <BarGrafik
          genislik={dikey ? 960 : 980}
          maks={3.2}
          kalinlik={dikey ? 64 : 66}
          etiketGenislik={dikey ? 300 : 340}
          barlar={[
            {ad: 'Un', deger: 2, renk: K2, at: 0.1, ikon: 'bugday'},
            {ad: 'Susam', deger: 3, renk: K1, at: 0.25, ikon: 'susam'},
            {ad: dikey ? 'Pekmez +' : 'Pekmez, maya…', deger: 0.5, renk: K3, at: k('yarım'), ikon: 'pekmez'},
          ]}
        />
        <Gir at={k('toplamı')} olcek={0.6}>
          <Kart style={{textAlign: 'center', padding: '24px 50px'}} vurgu={K1}>
            <div style={{fontFamily: F.baslik, fontSize: 34, letterSpacing: 4, color: R.soluk}}>MALZEME TOPLAMI</div>
            <Sayac at={k('beş buçuk')} ile={5.5} ondalik={1} boyut={dikey ? 130 : 120} renk={K1} />
          </Kart>
        </Gir>
      </div>
      <FiyatSeridi
        toplam={30}
        genislik={dikey ? 960 : 1400}
        dilimler={[{ad: 'MALZEME', deger: 5.5, renk: K1, at: k('Otuz'), yaziRengi: R.beyaz}]}
        kalanEtiket="beşte biri bile değil"
        kalanAt={k('beşte')}
      />
    </Alan>
  );
};

/* ------------------------------------------------------------ p8 · FIRIN: ENERJİ */
export const S8: React.FC = () => {
  const {k, t} = useSahne();
  const icerik = k('Simit') - 0.2;
  return (
    <>
      <DurakKarti no="2. DURAK" ad="FIRIN" ikon="alev" kalis={icerik - 0.3} renk={R.kirmizi} />
      <Alan style={{paddingTop: 80}}>
        <Gir at={k('gece')} olcek={0.6}>
          <Kart style={{textAlign: 'center', width: 460}}>
            <Ikon ad="saat" boyut={150} renk={R.soluk} />
            <div style={{fontFamily: F.mono, fontSize: 110, color: R.beyaz, fontWeight: 400}}>
              03<span style={{opacity: Math.floor(t * 2) % 2 ? 0.2 : 1}}>:</span>00
            </div>
            <div style={{fontFamily: F.baslik, fontSize: 32, color: R.soluk, letterSpacing: 4}}>FIRIN YANIYOR</div>
          </Kart>
        </Gir>
        <Gir at={k('enerji')} olcek={0.6}>
          <Kart style={{textAlign: 'center', width: 620}} vurgu={K1}>
            <div style={{display: 'flex', justifyContent: 'center', gap: 20}}>
              <Ikon ad="alev" boyut={150} renk={K1} />
            </div>
            <div style={{fontFamily: F.baslik, fontSize: 40, color: R.beyaz, letterSpacing: 3}}>DOĞALGAZ + ELEKTRİK</div>
            <Sayac at={k('bir buçuk')} ile={1.5} ondalik={1} boyut={120} renk={K1} />
            <div style={{fontFamily: F.metin, fontSize: 28, color: R.soluk}}>simit başına</div>
          </Kart>
        </Gir>
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p9 · İŞÇİLİK */
export const S9: React.FC = () => {
  const {k} = useSahne();
  const adimlar: [string, string][] = [
    ['Yoğur', 'yoğuran'],
    ['Burgu yap', 'burgu'],
    ['Pekmeze batır', 'pekmeze'],
    ['Susama bula', 'susama'],
  ];
  return (
    <Alan style={{flexDirection: 'column', gap: 60}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
        <IkonRozet ad="usta" at={k('insan')} boyut={210} />
        {adimlar.map(([ad, kelime], i) => (
          <React.Fragment key={ad}>
            {i > 0 && <Ok at={k(kelime)} boyut={50} />}
            <Gir at={k(kelime)} olcek={0.7}>
              <Etiket metin={ad} renk={R.beyaz} dolu={false} boyut={36} />
              <Sfx ad="pop" at={k(kelime)} ses={0.3} />
            </Gir>
          </React.Fragment>
        ))}
      </div>
      <BarGrafik
        genislik={1300}
        maks={5.8}
        etiketGenislik={380}
        barlar={[
          {ad: 'İşçilik', deger: 5, renk: K1, at: k('payı'), ikon: 'usta'},
          {ad: 'Tüm malzeme', deger: 5.5, renk: K2, at: k('Neredeyse'), ikon: 'bugday'},
        ]}
      />
    </Alan>
  );
};

/* ------------------------------------------------------------ p10 · FIRIN MALİYETİ */
export const S10: React.FC = () => {
  const {k} = useSahne();
  const kalemler: [string, string][] = [
    ['kira', 'kira'],
    ['vergi', 'vergi'],
    ['sigorta', 'sigorta'],
    ['ambalaj', 'ambalaj'],
    ['bakım', 'bakım'],
  ];
  return (
    <Alan style={{flexDirection: 'column', gap: 54}}>
      <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
        {kalemler.map(([ad, kelime]) => (
          <Gir key={ad} at={k(kelime)} olcek={0.6}>
            <Etiket metin={ad.toLocaleUpperCase('tr-TR')} renk={K2} dolu={false} boyut={34} />
            <Sfx ad="tik" at={k(kelime)} ses={0.35} />
          </Gir>
        ))}
        <Gir at={k('üç')} olcek={0.6}>
          <Etiket metin="= 3 ₺" renk={K3} boyut={40} />
        </Gir>
      </div>
      <HesapSatiri
        boyut={84}
        terimler={[
          {m: '5,5', at: k('beş buçuk'), renk: K2},
          {m: '+', at: k('bir buçuk') - 0.15, renk: R.soluk},
          {m: '1,5', at: k('bir buçuk'), renk: K2},
          {m: '+', at: k('beş işçilik') - 0.15, renk: R.soluk},
          {m: '5', at: k('beş işçilik'), renk: K2},
          {m: '+', at: k('üç diğer') - 0.15, renk: R.soluk},
          {m: '3', at: k('üç diğer'), renk: K2},
          {m: '=', at: k('maliyeti'), renk: R.soluk},
          {m: '', at: k('maliyeti') + 0.1, renk: K1, sayac: {ile: 15}},
        ]}
      />
      <FiyatSeridi
        toplam={30}
        genislik={1400}
        dilimler={[
          {ad: 'MALZEME', deger: 5.5, renk: K2, at: k('beş buçuk'), yaziRengi: R.zemin},
          {ad: 'ENERJİ', deger: 1.5, renk: K3, at: k('bir buçuk'), yaziRengi: R.beyaz},
          {ad: 'İŞÇİLİK', deger: 5, renk: K1, at: k('beş işçilik'), yaziRengi: R.beyaz},
          {ad: 'DİĞER', deger: 3, renk: '#A33030', at: k('üç diğer'), yaziRengi: R.beyaz},
        ]}
        kalanEtiket="FIRIN MALİYETİ: 15 ₺"
        kalanAt={k('maliyeti') + 0.3}
      />
    </Alan>
  );
};

/* ------------------------------------------------------------ p11 · FIRININ KÂRI */
export const S11: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 60}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <IkonRozet ad="bina" at={0.1} boyut={190} />
        <Gir at={k('yirmi')}>
          <div style={{fontFamily: F.baslik, fontSize: 36, color: R.soluk, letterSpacing: 4}}>TEZGÂHA SATIŞ</div>
          <Sayac at={k('yirmi')} ile={20} boyut={130} />
        </Gir>
        <Gir at={k('kârı')} olcek={0.6}>
          <Kart vurgu={R.mavi} style={{textAlign: 'center'}}>
            <div style={{fontFamily: F.baslik, fontSize: 34, color: R.soluk, letterSpacing: 4}}>FIRININ KÂRI</div>
            <Sayac at={k('kârı')} ile={5} boyut={110} renk={R.mavi} onEk="+" />
          </Kart>
        </Gir>
      </div>
      <FiyatSeridi
        toplam={30}
        genislik={1400}
        dilimler={[
          {ad: 'FIRIN MALİYETİ', deger: 15, renk: K1, at: 0, yaziRengi: R.beyaz},
          {ad: 'KÂR', deger: 5, renk: R.mavi, at: k('kârı'), yaziRengi: R.beyaz},
        ]}
      />
      <div style={{display: 'flex', gap: 30}}>
        <Gir at={k('adet')} olcek={0.7}>
          <Etiket metin="ADET İŞİ" renk={R.altin} boyut={38} />
        </Gir>
        <Gir at={k('binlerce')} olcek={0.7}>
          <Etiket metin="× GÜNDE BİNLERCE SİMİT" renk={R.altin} dolu={false} boyut={38} />
        </Gir>
        <Gir at={k('arıza')} olcek={0.7}>
          <Etiket metin="ARIZA · DURGUN HAFTA" renk={R.kirmizi} dolu={false} boyut={38} />
          <Sfx ad="dusus" at={k('arıza')} ses={0.3} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p12 · TEZGÂH */
export const S12: React.FC = () => {
  const {k} = useSahne();
  const icerik = k('Simitçi') - 0.2;
  return (
    <>
      <DurakKarti no="3. DURAK" ad="TEZGÂH" ikon="tezgah" kalis={icerik - 0.3} />
      <Alan style={{gap: 50, paddingTop: 60}}>
        <Gir at={k('yirmi')}>
          <div style={{fontFamily: F.baslik, fontSize: 36, color: R.soluk, letterSpacing: 4, marginBottom: 14}}>ALIŞ</div>
          <FiyatEtiketi renk={R.beyaz} donme={0}>
            20 ₺
          </FiyatEtiketi>
        </Gir>
        <Ok at={k('otuz')} />
        <Gir at={k('otuz')}>
          <div style={{fontFamily: F.baslik, fontSize: 36, color: R.soluk, letterSpacing: 4, marginBottom: 14}}>SATIŞ</div>
          <FiyatEtiketi donme={0}>30 ₺</FiyatEtiketi>
        </Gir>
        <Gir at={k('on lira')} olcek={0.4}>
          <Etiket metin="+10 ₺" renk={R.altin} boyut={90} />
          <Sfx ad="kasa" at={k('on lira')} ses={0.35} />
        </Gir>
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p13 · YÜZDE OYUNU */
const YuzdeKart: React.FC<{baslik: string; formul: string; yuzde: number; at: number; formulAt: number; kim: string; kimAt: number}> = ({baslik, formul, yuzde, at, formulAt, kim, kimAt}) => (
  <Gir at={formulAt} olcek={0.8}>
    <Kart style={{width: 640, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center'}} vurgu={R.altin}>
      <div style={{fontFamily: F.baslik, fontSize: 40, color: R.soluk, letterSpacing: 4}}>{baslik}</div>
      <div style={{fontFamily: F.metin, fontSize: 52, color: R.beyaz, fontWeight: 600}}>{formul}</div>
      <Sayac at={at} ile={yuzde} onEk="%" sonEk="" boyut={150} renk={R.altin} />
      <Gir at={kimAt} y={10}>
        <Etiket metin={kim} renk={R.soluk} dolu={false} boyut={32} />
      </Gir>
    </Kart>
  </Gir>
);

export const S13: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 40}}>
      <Baslik metin="Bu 10 ₺ yüzde kaç?" at={k('yüzde')} boyut={76} />
      <div style={{display: 'flex', gap: 60}}>
        <YuzdeKart baslik="ALIŞ FİYATINA GÖRE" formul="10 ÷ 20" yuzde={50} formulAt={k('Alış')} at={k('elli')} kim="ESNAF BUNU SÖYLER" kimAt={k('Esnaf')} />
        <YuzdeKart baslik="SATIŞ FİYATINA GÖRE" formul="10 ÷ 30" yuzde={33} formulAt={k('Satış')} at={k('otuz üç')} kim="MUHASEBECİ BUNU" kimAt={k('muhasebeci')} />
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p14 · CANLI HESAP (Short 2 başlangıcı) */
export const S14: React.FC = () => {
  const {k, t, fps} = useSahne();
  const {dikey} = useDuzen();
  const dur = yay(t, k('dur'), fps, 9);
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 60 : 70}}>
      <IkonRozet ad="tezgah" at={0.1} boyut={dikey ? 220 : 200} />
      <HesapSatiri
        boyut={dikey ? 80 : 104}
        terimler={[
          {m: '200 simit', at: k('iki yüz')},
          {m: '×', at: k('on') - 0.2, renk: R.soluk},
          {m: '10 ₺', at: k('on'), renk: R.altin},
          {m: '=', at: k('iki bin') - 0.3, renk: R.soluk},
          {m: '', at: k('iki bin'), renk: R.altin, sayac: {ile: 2000}},
        ]}
      />
      <div style={{transform: `scale(${dur}) rotate(-6deg)`}}>
        <Etiket metin="DUR! BİR KALEM EKSİK" renk={R.kirmizi} boyut={dikey ? 58 : 62} />
        <Sfx ad="dusus" at={k('dur')} ses={0.45} />
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p15 · GİZLİ KALEM: FİRE */
export const S15: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  const satir = (m: string, at: number, renk: string = R.beyaz) => (
    <Gir at={at} y={14}>
      <div style={{fontFamily: F.baslik, fontSize: dikey ? 52 : 54, color: renk, fontWeight: 500, whiteSpace: 'nowrap'}}>{m}</div>
    </Gir>
  );
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 40 : 70}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 26, alignItems: dikey ? 'center' : 'flex-start'}}>
        <Gir at={k('gizli')}>
          <Etiket metin="GİZLİ KALEM: SATILMAYAN SİMİT" renk={R.kirmizi} boyut={dikey ? 44 : 40} />
        </Gir>
        <SimitIzgara n={220} sutun={20} boyut={dikey ? 42 : 42} at={k('iki yüz yirmi')} kayip={{adet: 20, at: k('yirmi simit')}} />
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {satir('220 simit alındı', k('iki yüz yirmi'))}
        {satir('200 satıldı', k('bilemez'))}
        {satir('20 elde kaldı', k('yirmi simit'), R.kirmizi)}
        <Gir at={k('Dört yüz')} olcek={0.7}>
          <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: dikey ? 76 : 66, color: R.kirmizi, whiteSpace: 'nowrap'}}>20 × 20 = −400 ₺</div>
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p16 · 1 = 2 */
export const S16: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  const boy = dikey ? 230 : 260;
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 60 : 50}}>
      <div style={{display: 'flex', alignItems: 'center', gap: dikey ? 40 : 120}}>
        <Gir at={k('Satılmayan')} olcek={0.6}>
          <div style={{textAlign: 'center'}}>
            <SimitCizim boyut={boy} bayat seed="bayat" />
            <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: 80, color: R.kirmizi}}>−20 ₺</div>
            <div style={{fontFamily: F.baslik, fontSize: 30, color: R.soluk, letterSpacing: 3}}>SATILMAYAN</div>
          </div>
          <Sfx ad="dusus" at={k('kayıp')} ses={0.4} />
        </Gir>
        <Gir at={k('Satılan')} olcek={0.6}>
          <div style={{textAlign: 'center'}}>
            <SimitCizim boyut={boy} seed="taze" />
            <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: 80, color: R.altin}}>+10 ₺</div>
            <div style={{fontFamily: F.baslik, fontSize: 30, color: R.soluk, letterSpacing: 3}}>SATILAN</div>
          </div>
          <Sfx ad="kasa" at={k('kâr')} ses={0.3} />
        </Gir>
      </div>
      <Gir at={k('satamadığın')} olcek={0.7}>
        <Kart vurgu={R.altin} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 40px'}}>
          <SimitCizim boyut={dikey ? 90 : 100} bayat seed="b2" />
          <div style={{fontFamily: F.baslik, fontSize: dikey ? 64 : 70, color: R.beyaz}}>=</div>
          <SimitCizim boyut={dikey ? 90 : 100} seed="t2" />
          <SimitCizim boyut={dikey ? 90 : 100} seed="t3" />
          <div style={{fontFamily: F.baslik, fontSize: dikey ? 38 : 44, color: R.altin, lineHeight: 1.05}}>
            İKİ SİMİDİN
            <br />
            KÂRI GİDER
          </div>
        </Kart>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p17 · TAHMİN */
export const S17: React.FC = () => {
  const {k, t} = useSahne();
  const terazi = Math.sin(t * 1.6) * 6;
  return (
    <Alan style={{gap: 60}}>
      <Gir at={k('Az')} olcek={0.7}>
        <Kart style={{width: 520, textAlign: 'center'}} vurgu={R.kirmizi}>
          <div style={{fontFamily: F.baslik, fontSize: 50, color: R.beyaz}}>AZ ALIRSAN</div>
          <div style={{margin: '20px 0'}}>
            <Ikon ad="tezgah" boyut={140} renk={R.soluk} />
          </div>
          <div style={{fontFamily: F.metin, fontSize: 34, color: R.kirmizi, fontWeight: 600}}>Öğlen tezgâh boş, müşteri kaçar</div>
        </Kart>
      </Gir>
      <Gir at={k('doğru')} olcek={0.5}>
        <div style={{textAlign: 'center', transform: `rotate(${terazi}deg)`}}>
          <div style={{fontFamily: F.baslik, fontSize: 40, color: R.soluk, letterSpacing: 4}}>KÂR =</div>
          <div style={{fontFamily: F.baslik, fontSize: 84, color: R.altin, fontWeight: 600, lineHeight: 1}}>DOĞRU</div>
          <div style={{fontFamily: F.baslik, fontSize: 84, color: R.altin, fontWeight: 600, lineHeight: 1}}>TAHMİN</div>
        </div>
        <Sfx ad="kasa" at={k('doğru')} ses={0.3} />
      </Gir>
      <Gir at={k('Çok')} olcek={0.7}>
        <Kart style={{width: 520, textAlign: 'center'}} vurgu={R.kirmizi}>
          <div style={{fontFamily: F.baslik, fontSize: 50, color: R.beyaz}}>ÇOK ALIRSAN</div>
          <div style={{margin: '20px 0', display: 'flex', justifyContent: 'center', gap: 6}}>
            {[0, 1, 2].map((i) => (
              <SimitCizim key={i} boyut={110} bayat seed={`c${i}`} />
            ))}
          </div>
          <div style={{fontFamily: F.metin, fontSize: 34, color: R.kirmizi, fontWeight: 600}}>Akşam elinde kalır</div>
        </Kart>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p18 · SAATLİK KAZANÇ */
export const S18: React.FC = () => {
  const {k} = useSahne();
  const satir = (sol: string, sag: string, at: number, renk: string, kalin = false) => (
    <Gir at={at} y={12}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: 780, borderTop: kalin ? `3px solid ${R.cizgi}` : 'none', paddingTop: kalin ? 10 : 0}}>
        <span style={{fontFamily: F.baslik, fontSize: 40, color: R.soluk, letterSpacing: 1}}>{sol}</span>
        <span style={{fontFamily: F.metin, fontWeight: 700, fontSize: kalin ? 64 : 56, color: renk, fontVariantNumeric: 'tabular-nums'}}>{sag}</span>
      </div>
      <Sfx ad="tik" at={at} ses={0.3} />
    </Gir>
  );
  return (
    <Alan style={{gap: 100}}>
      <Kart style={{display: 'flex', flexDirection: 'column', gap: 14, padding: '34px 46px'}}>
        {satir('Brüt kâr', '2.000 ₺', 0.1, R.altin)}
        {satir('Fire (satılmayan)', '− 400 ₺', k('dört yüz'), R.kirmizi)}
        {satir('', '1.600 ₺', k('bin altı yüz'), R.beyaz, true)}
        {satir('İşgaliye · araba · yol', '− 200 ₺', k('iki yüz lira'), R.kirmizi)}
        {satir('Günlük net', '1.400 ₺', k('bin dört yüz'), R.altin, true)}
      </Kart>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
        <Gir at={k('on iki saat')} olcek={0.6}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Ikon ad="saat" boyut={110} renk={R.soluk} />
            <div style={{fontFamily: F.baslik, fontSize: 56, color: R.beyaz}}>06:00 – 18:00</div>
          </div>
        </Gir>
        <Gir at={k('yüz on yedi')}>
          <div style={{textAlign: 'center'}}>
            <Sayac at={k('yüz on yedi')} ile={117} boyut={130} renk={R.altin} onEk="≈ " sonEk=" ₺" />
            <div style={{fontFamily: F.baslik, fontSize: 40, color: R.soluk, letterSpacing: 4}}>SAAT BAŞINA</div>
          </div>
        </Gir>
        <Gir at={k('dört simitlik')} olcek={0.6}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div style={{fontFamily: F.baslik, fontSize: 50, color: R.beyaz, marginRight: 14}}>=</div>
            {[0, 1, 2, 3].map((i) => (
              <SimitCizim key={i} boyut={92} seed={`h${i}`} />
            ))}
          </div>
          <Sfx ad="pop" at={k('dört simitlik')} ses={0.4} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p19 · FIRSAT MALİYETİ */
export const S19: React.FC = () => {
  const {k, t} = useSahne();
  const kutu = (ikon: IkonAd, ust: string, alt: string, at: number, renk: string = R.kirmizi) => (
    <Gir at={at} olcek={0.7}>
      <Kart style={{width: 330, textAlign: 'center', padding: '24px 20px'}}>
        <Ikon ad={ikon} boyut={110} renk={renk} />
        <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: 52, color: renk}}>{ust}</div>
        <div style={{fontFamily: F.baslik, fontSize: 30, color: R.soluk, letterSpacing: 2}}>{alt}</div>
      </Kart>
      <Sfx ad="pop" at={at} ses={0.35} />
    </Gir>
  );
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
        <IkonRozet ad="ev" at={k('evde')} boyut={180} />
        {kutu('bugday', '5–6 ₺', 'MALZEME', k('Malzemeye'))}
        {kutu('alev', '1 saat', 'FIRIN YANAR', k('fırını'))}
        {kutu('saat', '2 saat', 'SENİN EMEĞİN', k('iki saat'), R.altin)}
      </div>
      <Gir at={k('fırsat')} olcek={0.6}>
        <div style={{textAlign: 'center'}}>
          <Etiket metin="FIRSAT MALİYETİ" renk={R.altin} boyut={70} />
          <div style={{fontFamily: F.metin, fontSize: 36, color: R.beyaz, marginTop: 20, opacity: gir(t, k('zamanın'), 0.4)}}>
            Simitçinin sattığı şey: <b style={{color: R.altin}}>senin zamanın</b>
          </div>
        </div>
        <Sfx ad="kasa" at={k('fırsat')} ses={0.3} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p20 · NEDEN 5'ER LİRA (Short 3 başlangıcı) */
export const S20: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  const ciz = gir(t, k('satamazsın'), 0.3);
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 60 : 56}}>
      <Baslik metin="ZAM NEDEN HEP BİR ANDA GELİR?" at={0.1} boyut={dikey ? 72 : 76} />
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 50 : 70}}>
        <Gir at={k('maliyetler')} olcek={0.7}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: 200}}>
            {Array.from({length: 8}).map((_, i) => (
              <div key={i} style={{width: 34, height: 60 + i * 18 * gir(t, k('her ay') + i * 0.12, 0.3), background: R.altin, borderRadius: 8, opacity: 0.5 + i * 0.06}} />
            ))}
            <div style={{fontFamily: F.baslik, fontSize: 34, color: R.altin, marginLeft: 16, lineHeight: 1.1}}>
              MALİYET
              <br />
              HER AY ↑
            </div>
          </div>
        </Gir>
        <Gir at={k('yirmi altı')} olcek={0.7}>
          <div style={{position: 'relative'}}>
            <FiyatEtiketi renk={R.beyaz} boyut={0.85}>
              26,40 ₺
            </FiyatEtiketi>
            <div style={{position: 'absolute', left: '4%', right: '4%', top: '48%', height: 12, borderRadius: 6, background: R.kirmizi, transform: `rotate(-10deg) scaleX(${ciz})`, transformOrigin: 'left'}} />
          </div>
          <Sfx ad="dusus" at={k('satamazsın')} ses={0.35} />
        </Gir>
      </div>
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', gap: 26, alignItems: 'center'}}>
        <Gir at={k('bozuk')} olcek={0.7}>
          <Etiket metin="BOZUK PARA YOK" renk={R.soluk} dolu={false} boyut={40} />
        </Gir>
        <Gir at={k('etiket')} olcek={0.7}>
          <Etiket metin="ETİKET HER HAFTA DEĞİŞMEZ" renk={R.soluk} dolu={false} boyut={40} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p21 · MERDİVEN GRAFİĞİ */
export const S21: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: 30}}>
      <MerdivenGrafik genislik={dikey ? 960 : 1400} yukseklik={dikey ? 620 : 600} maliyetAt={k('Altın')} fiyatAt={k('Beyaz')} />
      <Gir at={k('menü')} olcek={0.6}>
        <Etiket metin="MENÜ MALİYETİ" renk={R.altin} boyut={dikey ? 56 : 52} />
        <Sfx ad="kasa" at={k('menü')} ses={0.3} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p22 · BİRİKEN FARK */
export const S22: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: 34}}>
      <div style={{position: 'relative'}}>
        <MerdivenGrafik genislik={dikey ? 960 : 1300} yukseklik={dikey ? 540 : 470} maliyetAt={-10} fiyatAt={-10} />
      </div>
      <Gir at={k('Zam')} olcek={0.8}>
        <Kart vurgu={R.altin} style={{textAlign: 'center', padding: '22px 44px', maxWidth: dikey ? 960 : 1300}}>
          <span style={{fontFamily: F.baslik, fontSize: dikey ? 50 : 52, color: R.beyaz, lineHeight: 1.15}}>
            ZAM = <span style={{color: R.altin}}>aylarca biriken maliyetin</span> tek seferde etikete yansıması
          </span>
        </Kart>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p23 · TERS KÖŞE */
export const S23: React.FC = () => {
  const {k} = useSahne();
  const satir = (sol: string, sag: string, at: number) => (
    <Gir at={at} y={14}>
      <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
        <span style={{fontFamily: F.baslik, fontSize: 54, color: R.beyaz, minWidth: 360}}>{sol}</span>
        <Ok at={at + 0.2} boyut={70} />
        <span style={{fontFamily: F.metin, fontWeight: 700, fontSize: 60, color: R.kirmizi}}>{sag}</span>
      </div>
      <Sfx ad="tik" at={at} ses={0.35} />
    </Gir>
  );
  return (
    <Alan style={{flexDirection: 'column', gap: 44}}>
      <Gir at={0.05} olcek={0.5}>
        <Etiket metin="↺ TERS KÖŞE" renk={R.altin} boyut={64} />
        <Sfx ad="kasa" at={0.05} ses={0.3} />
      </Gir>
      <Balon at={k('suçlu')}>“Un pahalandı!”</Balon>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
        {satir('Un  +%50', 'simit +1 ₺', k('yüzde elli'))}
        {satir('Dolar  +%10', 'simit +0,3 ₺', k('Dolar'))}
      </div>
      <Gir at={k('İkisi')} olcek={0.7}>
        <Kart vurgu={R.kirmizi} style={{padding: '18px 40px'}}>
          <span style={{fontFamily: F.metin, fontWeight: 700, fontSize: 52, color: R.beyaz}}>
            1,3 ₺ <span style={{color: R.kirmizi}}>≠</span> 5 ₺ zam
          </span>
        </Kart>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p24 · ASIL SEBEP */
export const S24: React.FC = () => {
  const {k, t} = useSahne();
  const kalemler: [string, IkonAd, string][] = [
    ['İŞÇİLİK', 'usta', 'İşçilik'],
    ['KİRA', 'bina', 'kira'],
    ['ENERJİ', 'alev', 'enerji'],
    ['SUSAM ($)', 'dolar', 'susam'],
  ];
  return (
    <Alan style={{flexDirection: 'column', gap: 40}}>
      <div style={{display: 'flex', gap: 34}}>
        {kalemler.map(([ad, ikon, kelime]) => (
          <Gir key={ad} at={k(kelime)} olcek={0.7}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: 250}}>
              <Ikon ad={ikon} boyut={110} renk={R.kirmizi} />
              <span style={{fontFamily: F.baslik, fontSize: 40, color: R.beyaz}}>{ad}</span>
            </div>
            <Sfx ad="pop" at={k(kelime)} ses={0.35} />
          </Gir>
        ))}
      </div>
      <Ok at={k('enflasyonu')} asagi boyut={80} />
      <Gir at={k('enflasyonu')} olcek={0.6}>
        <Etiket metin="GENEL ENFLASYON" renk={R.kirmizi} boyut={70} />
      </Gir>
      <Gir at={k('Elindeki')} olcek={0.6}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
          <SimitCizim boyut={150} donme={t * 15} seed="rapor" />
          <span style={{fontFamily: F.baslik, fontSize: 52, color: R.altin}}>= KÜÇÜK BİR ENFLASYON RAPORU</span>
        </div>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p25 · TOPARLAMA (Short 1 sonu) */
export const S25: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  const dilimler = [
    {ad: 'Malzeme', deger: 5.5, renk: DILIM.malzeme, at: k('beş buçuk')},
    {ad: 'Fırın gideri', deger: 9.5, renk: DILIM.firinGider, at: k('dokuz buçuk')},
    {ad: 'Fırın kârı', deger: 5, renk: DILIM.firinKar, at: k('Beş lirası')},
    {ad: 'Simitçi', deger: 10, renk: DILIM.simitci, at: k('on lirası')},
  ];
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 40 : 110}}>
      <Halka
        dilimler={dilimler}
        toplam={30}
        boyut={dikey ? 520 : 560}
        merkez={
          <>
            <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: 120, color: R.beyaz}}>30 ₺</div>
            <div style={{fontFamily: F.baslik, fontSize: 32, letterSpacing: 4, color: R.soluk}}>BİR SİMİT</div>
          </>
        }
      />
      <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
        <Lejant dilimler={dilimler} boyut={dikey ? 44 : 46} />
        <Gir at={k('satılmayan')} y={10}>
          <div style={{fontFamily: F.metin, fontSize: 32, color: R.kirmizi, fontWeight: 600}}>…ve simitçinin payından fire ayrıca düşer</div>
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p26 · EMEK */
export const S26: React.FC = () => {
  const {k, t} = useSahne();
  const kisi = (ikon: IkonAd, saat: string, ad: string, at: number) => (
    <Gir at={at} olcek={0.7}>
      <Kart style={{width: 440, textAlign: 'center'}}>
        <Ikon ad={ikon} boyut={140} renk={R.altin} />
        <div style={{fontFamily: F.mono, fontSize: 64, color: R.beyaz}}>{saat}</div>
        <div style={{fontFamily: F.baslik, fontSize: 36, color: R.soluk, letterSpacing: 2}}>{ad}</div>
      </Kart>
      <Sfx ad="pop" at={at} ses={0.35} />
    </Gir>
  );
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <Gir at={0.1}>
        <SimitCizim boyut={170} donme={t * 12} seed="emek" />
      </Gir>
      <div style={{display: 'flex', gap: 40}}>
        {kisi('usta', '03:00', 'FIRIN USTASI', k('Gece'))}
        {kisi('tezgah', '06:00', 'SİMİTÇİ', k('sabah'))}
        {kisi('dolar', '$', 'BİRAZ SUSAM', k('dolarla'))}
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p27 · SIRADAKİ */
export const S27: React.FC = () => {
  const {k, t, fps} = useSahne();
  const abone = yay(t, k('abone'), fps, 10);
  return (
    <Alan style={{flexDirection: 'column', gap: 44}}>
      <Gir at={0.1}>
        <Etiket metin="SIRADAKİ VİDEO" renk={R.altin} dolu={false} boyut={40} />
      </Gir>
      <div style={{display: 'flex', alignItems: 'center', gap: 50}}>
        <IkonRozet ad="konser" at={k('Konser')} boyut={240} />
        <div>
          <Baslik metin="KONSER BİLETİ" at={k('Konser')} boyut={110} hiza="left" />
          <Gir at={k('sanatçıya')} y={10}>
            <div style={{fontFamily: F.metin, fontSize: 44, color: R.soluk, fontWeight: 600}}>
              Paranın ne kadarı <span style={{color: R.altin}}>sanatçıya</span> gidiyor?
            </div>
          </Gir>
        </div>
      </div>
      <div style={{transform: `scale(${abone})`, display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{fontFamily: F.baslik, fontWeight: 600, fontSize: 50, letterSpacing: 3, padding: '16px 56px', borderRadius: 999, background: R.kirmizi, color: R.beyaz}}>ABONE OL</div>
        <Sfx ad="pop" at={k('abone')} ses={0.4} />
      </div>
      <Gir at={k('simit alayım')} y={10}>
        <span style={{fontSize: 70}}>
          <SimitCizim boyut={90} seed="son" donme={t * 30} />
        </span>
      </Gir>
    </Alan>
  );
};

export const SAHNELER: Record<number, React.FC> = {
  0: S0, 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: S11, 12: S12, 13: S13,
  14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25,
  26: S26, 27: S27,
};

