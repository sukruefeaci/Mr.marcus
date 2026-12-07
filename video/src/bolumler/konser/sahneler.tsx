import React from 'react';
import {Easing, interpolate} from 'remotion';
import {AcilisSahnesi, DurakKarti} from '../../hesapkitap/Bolum';
import {Balon, Dilim, FiyatSeridi, Halka, HesapSatiri, Ikon, IkonAd, IkonRozet, Lejant} from '../../hesapkitap/grafikler';
import {cl, F, gir, R, sayi, yay} from '../../hesapkitap/tema';
import {Alan, Etiket, Gir, Kart, Sayac, Sfx, useDuzen, useSahne} from '../../hesapkitap/temel';

/*
 * Neden Bu Fiyat? · Konser Bileti
 * Örnek hesap: 2.000 ₺'lik bilet → vergi+telif 280, platform 200, mekân 300, prodüksiyon 400,
 * reklam 200, organizatör 220, sanatçı+ekip 400 (sanatçının cebi ~200).
 * Renk dili: masraflar kırmızı tonlarında, organizatör mavi, sanatçı altın.
 */

export const KALEM = {
  vergi: {ad: 'VERGİ', uzun: 'Vergi + telif', deger: 280, renk: '#A33030', yazi: R.beyaz, ikon: 'devlet' as IkonAd},
  platform: {ad: 'PLATFORM', uzun: 'Bilet platformu', deger: 200, renk: '#F47C7C', yazi: R.zemin, ikon: 'telefon' as IkonAd},
  mekan: {ad: 'MEKÂN', uzun: 'Mekân', deger: 300, renk: R.kirmizi, yazi: R.beyaz, ikon: 'bina' as IkonAd},
  sahne: {ad: 'SAHNE', uzun: 'Prodüksiyon', deger: 400, renk: '#C73B3B', yazi: R.beyaz, ikon: 'hoparlor' as IkonAd},
  reklam: {ad: 'REKLAM', uzun: 'Reklam', deger: 200, renk: '#E8875A', yazi: R.zemin, ikon: 'megafon' as IkonAd},
  org: {ad: 'ORGANİZ.', uzun: 'Organizatör', deger: 220, renk: R.mavi, yazi: R.beyaz, ikon: 'canta' as IkonAd},
  sanatci: {ad: 'SANATÇI', uzun: 'Sanatçı + ekip', deger: 400, renk: R.altin, yazi: R.zemin, ikon: 'mikrofon' as IkonAd},
};
type KalemAd = keyof typeof KALEM;
const SIRA: KalemAd[] = ['vergi', 'platform', 'mekan', 'sahne', 'reklam', 'org', 'sanatci'];
const HIC = 9999;

/** Bölüm boyunca dolan "fatura": 2.000 ₺'lik şerit, her durakta bir kalem eklenir. */
const Fatura: React.FC<{at: Partial<Record<KalemAd, number>>; kalan?: string; kalanAt?: number; genislik?: number; baslik?: string}> = ({
  at,
  kalan,
  kalanAt,
  genislik,
  baslik = '2.000 ₺’LİK BİLETİN FATURASI',
}) => {
  const {dikey} = useDuzen();
  const dilimler: Dilim[] = SIRA.map((a) => ({ad: KALEM[a].ad, deger: KALEM[a].deger, renk: KALEM[a].renk, yaziRengi: KALEM[a].yazi, at: at[a] ?? HIC}));
  return (
    <FiyatSeridi
      toplam={2000}
      genislik={genislik ?? (dikey ? 960 : 1600)}
      yukseklik={dikey ? 120 : 110}
      dilimler={dilimler}
      kalanEtiket={kalan}
      kalanAt={kalanAt}
      baslik={baslik}
    />
  );
};

/** Bilet çizimi: sol gövde + kesik çizgi + koçan. */
const Bilet: React.FC<{fiyat: React.ReactNode; boyut?: number; ust?: string; renk?: string}> = ({fiyat, boyut = 1, ust = 'KONSER · AÇIK HAVA', renk = R.altin}) => (
  <div style={{transform: `scale(${boyut})`, display: 'flex', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.45))'}}>
    <div
      style={{
        width: 560,
        height: 300,
        background: renk,
        borderRadius: '28px 0 0 28px',
        padding: '34px 44px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        WebkitMaskImage: 'radial-gradient(circle at 100% 0, transparent 22px, #000 23px), radial-gradient(circle at 100% 100%, transparent 22px, #000 23px)',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <div style={{fontFamily: F.baslik, fontSize: 36, letterSpacing: 6, color: R.zemin, fontWeight: 600, opacity: 0.8}}>{ust}</div>
      <div style={{fontFamily: F.metin, fontWeight: 800, fontSize: 132, color: R.zemin, lineHeight: 1, letterSpacing: -4, whiteSpace: 'nowrap'}}>{fiyat}</div>
      <div style={{display: 'flex', gap: 18, fontFamily: F.metin, fontSize: 26, color: R.zemin, opacity: 0.75, fontWeight: 600}}>
        <span>SIRA 12</span>
        <span>KOLTUK 34</span>
        <span>21:00</span>
      </div>
    </div>
    <div
      style={{
        width: 150,
        height: 300,
        background: renk,
        borderRadius: '0 28px 28px 0',
        borderLeft: `5px dashed ${R.zemin}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        WebkitMaskImage: 'radial-gradient(circle at 0 0, transparent 22px, #000 23px), radial-gradient(circle at 0 100%, transparent 22px, #000 23px)',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
        {Array.from({length: 14}).map((_, i) => (
          <div key={i} style={{width: 74, height: i % 3 ? 6 : 10, background: R.zemin, opacity: 0.75, borderRadius: 2}} />
        ))}
      </div>
    </div>
  </div>
);

/** İkonlu küçük kalem çipi. */
const Cip: React.FC<{ad: string; at: number; ikon?: IkonAd; renk?: string; boyut?: number}> = ({ad, at, ikon, renk = R.beyaz, boyut = 36}) => {
  const {t, fps} = useSahne();
  const s = yay(t, at, fps, 12);
  return (
    <div
      style={{
        transform: `scale(${s})`,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        border: `3px solid ${renk}`,
        borderRadius: 999,
        padding: `${boyut * 0.22}px ${boyut * 0.6}px`,
        fontFamily: F.baslik,
        fontWeight: 500,
        fontSize: boyut,
        color: renk,
        whiteSpace: 'nowrap',
        background: 'rgba(6,16,31,0.35)',
      }}
    >
      {ikon && <Ikon ad={ikon} boyut={boyut * 1.3} renk={renk} />}
      {ad}
      <Sfx ad="pop" at={at} ses={0.3} />
    </div>
  );
};

/** Kalemin büyük kartı: ikon + ad + sayaç. */
const KalemKart: React.FC<{kalem: KalemAd; at: number; sayacAt: number; alt?: string; genislik?: number}> = ({kalem, at, sayacAt, alt = 'bilet başına', genislik = 520}) => {
  const K = KALEM[kalem];
  return (
    <Gir at={at} olcek={0.6}>
      <Kart style={{width: genislik, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}} vurgu={K.renk}>
        <Ikon ad={K.ikon} boyut={150} renk={K.renk} />
        <div style={{fontFamily: F.baslik, fontSize: 44, letterSpacing: 3, color: R.beyaz, fontWeight: 600}}>{K.uzun.toLocaleUpperCase('tr-TR')}</div>
        <Sayac at={sayacAt} ile={K.deger} boyut={120} renk={K.renk} />
        <div style={{fontFamily: F.metin, fontSize: 28, color: R.soluk}}>{alt}</div>
      </Kart>
    </Gir>
  );
};

/** Salon doluluk çubuğu: 4.000 koltuk, %85,5 başabaş eşiği. */
const Doluluk: React.FC<{
  at: number;
  hedef: number;
  genislik?: number;
  esikAt?: number;
  sponsorAt?: number;
  sure?: number;
}> = ({at, hedef, genislik = 1400, esikAt = HIC, sponsorAt = HIC, sure = 1.4}) => {
  const {t} = useSahne();
  const ESIK = 3420 / 4000;
  const p = interpolate(t, [at, at + sure], [0, hedef], {...cl, easing: Easing.out(Easing.cubic)});
  const sp = interpolate(t, [sponsorAt, sponsorAt + 0.9], [0, Math.max(0, ESIK - hedef)], {...cl, easing: Easing.out(Easing.cubic)});
  const renk = p >= ESIK - 0.001 ? R.altin : R.kirmizi;
  const H = 110;
  const eG = gir(t, esikAt, 0.4);
  return (
    <div style={{width: genislik, position: 'relative', paddingTop: 70}}>
      <div style={{position: 'relative', height: H, borderRadius: 20, background: 'rgba(255,255,255,0.06)', border: `2px solid ${R.cizgi}`, overflow: 'hidden'}}>
        {/* koltuk dokusu */}
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 5px, transparent 6px)', backgroundSize: '22px 22px'}} />
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: renk, opacity: 0.92}} />
        {sp > 0 && (
          <div
            style={{
              position: 'absolute',
              left: `${p * 100}%`,
              top: 0,
              bottom: 0,
              width: `${sp * 100}%`,
              background: `repeating-linear-gradient(135deg, ${R.turkuaz} 0 14px, rgba(60,199,180,0.6) 14px 28px)`,
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            fontFamily: F.metin,
            fontWeight: 800,
            fontSize: 50,
            color: R.zemin,
            opacity: gir(t, at + 0.2, 0.3),
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          %{Math.round(p * 100)} · {sayi(Math.round((p * 4000) / 10) * 10)} kişi
        </div>
        {sp > 0 && (
          <div style={{position: 'absolute', left: `${(p + sp / 2) * 100}%`, transform: 'translateX(-50%)', top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: F.baslik, fontWeight: 600, fontSize: 34, color: R.zemin, opacity: gir(t, sponsorAt + 0.5, 0.3)}}>
            SPONSOR
          </div>
        )}
      </div>
      {/* başabaş eşiği */}
      <div style={{position: 'absolute', left: `${ESIK * 100}%`, top: 40, height: H + 50, width: 6, marginLeft: -3, background: R.beyaz, borderRadius: 3, opacity: eG}} />
      <div style={{position: 'absolute', left: `${ESIK * 100}%`, top: 0, transform: 'translateX(-50%)', fontFamily: F.baslik, fontWeight: 600, fontSize: 34, color: R.beyaz, letterSpacing: 2, opacity: eG, whiteSpace: 'nowrap'}}>
        BAŞABAŞ %85
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.metin, fontSize: 24, color: R.soluk, marginTop: 10}}>
        <span>boş salon</span>
        <span>4.000 koltuk</span>
      </div>
      {esikAt < HIC && <Sfx ad="tik" at={esikAt} ses={0.4} />}
    </div>
  );
};

const Not: React.FC<{metin: string; at: number}> = ({metin, at}) => {
  const {t} = useSahne();
  return <div style={{opacity: gir(t, at, 0.4) * 0.85, fontFamily: F.metin, fontSize: 28, color: R.soluk, textAlign: 'center'}}>{metin}</div>;
};

const Damga: React.FC<{metin: string; at: number; renk?: string; boyut?: number; donme?: number}> = ({metin, at, renk = R.kirmizi, boyut = 70, donme = -8}) => {
  const {t, fps} = useSahne();
  const s = yay(t, at, fps, 9);
  return (
    <div
      style={{
        transform: `rotate(${donme}deg) scale(${(2 - s) * (s > 0.01 ? 1 : 0)})`,
        opacity: Math.min(1, s * 1.5),
        border: `8px solid ${renk}`,
        color: renk,
        borderRadius: 18,
        padding: '6px 30px',
        fontFamily: F.baslik,
        fontWeight: 700,
        fontSize: boyut,
        letterSpacing: 4,
        whiteSpace: 'nowrap',
        background: 'rgba(6,16,31,0.75)',
      }}
    >
      {metin}
      <Sfx ad="dusus" at={at} ses={0.4} />
    </div>
  );
};

/* ------------------------------------------------------------ p0 · KANCA */
export const S0: React.FC = () => {
  const {t, k} = useSahne();
  const {dikey} = useDuzen();
  const z = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - k('iki yüz')) / 0.35)));
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 70 : 60}}>
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 50 : 90}}>
        <div style={{transform: `rotate(-5deg) translateY(${Math.sin(t * 1.6) * 6}px)`}}>
          <Bilet fiyat="2.000 ₺" boyut={dikey ? 1.2 : 1} />
        </div>
        <Gir at={k('sanatçının')} olcek={0.5}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${1 + 0.12 * z})`}}>
            <IkonRozet ad="mikrofon" at={k('sanatçının')} boyut={dikey ? 170 : 190} />
            <div>
              <div style={{fontFamily: F.baslik, fontSize: 40, letterSpacing: 4, color: R.soluk}}>SANATÇININ CEBİ</div>
              <Sayac at={k('iki yüz')} ile={200} boyut={dikey ? 130 : 120} renk={R.altin} />
            </div>
          </div>
        </Gir>
      </div>
      <FiyatSeridi
        toplam={2000}
        genislik={dikey ? 960 : 1500}
        yukseklik={dikey ? 120 : 110}
        dilimler={[{ad: 'SANATÇI', deger: 200, renk: R.altin, at: k('iki yüz')}]}
        kalanEtiket="1.800 ₺ → NEREYE?"
        kalanAt={k('bin sekiz')}
      />
      <Sfx ad="kasa" at={k('İki bin')} ses={0.3} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p1 · AÇILIŞ */
export const S1: React.FC = () => {
  const {k, t} = useSahne();
  return (
    <AcilisSahnesi
      seri="NEDEN BU FİYAT?"
      baslik="KONSER BİLETİ"
      seriAt={k('Neden')}
      baslikAt={k('konser')}
      gorsel={
        <div style={{transform: `rotate(${Math.sin(t * 2) * 6}deg)`}}>
          <Ikon ad="konser" boyut={200} renk={R.altin} />
        </div>
      }
    />
  );
};

/* ------------------------------------------------------------ p2 · 2026 FİYATLARI */
const FiyatSutun: React.FC<{at: number; deger: number; maks: number; ad: string; renk: string; yukseklik: number; arti?: boolean}> = ({at, deger, maks, ad, renk, yukseklik, arti}) => {
  const {t} = useSahne();
  const g = interpolate(t, [at, at + 0.8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: gir(t, at - 0.05, 0.2)}}>
      <div style={{fontFamily: F.metin, fontWeight: 800, fontSize: 64, color: renk, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
        {sayi(Math.round((deger * g) / 50) * 50)}
        {arti ? '+' : ''} ₺
      </div>
      <div style={{width: 230, height: Math.max(6, (deger / maks) * yukseklik * g), background: renk, borderRadius: '16px 16px 4px 4px'}} />
      <div style={{fontFamily: F.baslik, fontSize: 38, letterSpacing: 3, color: R.beyaz}}>{ad}</div>
      <Sfx ad="say" at={at} ses={0.3} />
    </div>
  );
};

export const S2: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 40}}>
      <Gir at={k('İstanbul')}>
        <Etiket metin="2026 · İSTANBUL · AÇIK HAVA KONSERLERİ" dolu={false} renk={R.soluk} boyut={34} />
      </Gir>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 110}}>
        <FiyatSutun at={k('bin iki yüz')} deger={1200} maks={10000} ad="EN UCUZ" renk={R.beyaz} yukseklik={480} />
        <FiyatSutun at={k('beş bin')} deger={5000} maks={10000} ad="ÖN SIRA" renk={R.altin} yukseklik={480} />
        <FiyatSutun at={k('on bin')} deger={10000} maks={10000} ad="VIP" renk={R.kirmizi} yukseklik={480} arti />
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p3 · HERKESİN TAHMİNİ */
export const S3: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 60 : 120}}>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Halka
          boyut={dikey ? 560 : 560}
          kalinlik={110}
          toplam={2000}
          dilimler={[{ad: 'SANATÇI?', deger: 1500, renk: R.altin, at: k('büyük')}]}
          merkez={
            <Gir at={k('sanatçıya')}>
              <div style={{textAlign: 'center', opacity: 1 - 0.75 * gir(t, k('bambaşka'), 0.3)}}>
                <Ikon ad="mikrofon" boyut={130} renk={R.altin} />
                <div style={{fontFamily: F.baslik, fontSize: 54, color: R.beyaz}}>SANATÇIYA?</div>
              </div>
            </Gir>
          }
        />
        <div style={{position: 'absolute'}}>
          <Damga metin="HESAP BAŞKA DİYOR" at={k('bambaşka')} boyut={dikey ? 64 : 70} />
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 50, alignItems: dikey ? 'center' : 'flex-start'}}>
        <Balon at={k('Bu paranın')} boyut={dikey ? 46 : 50}>
          “Paranın çoğu sanatçıya.”
        </Balon>
        <Balon at={k('Sonuçta')} boyut={dikey ? 46 : 50}>
          “Onu dinlemeye gidiyoruz!”
        </Balon>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p4 · YOL HARİTASI */
export const S4: React.FC = () => {
  const {k} = useSahne();
  const duraklar: [KalemAd, string, string][] = [
    ['vergi', 'DEVLET', 'devlet'],
    ['platform', 'PLATFORM', 'platform'],
    ['mekan', 'MEKÂN', 'mekân'],
    ['sahne', 'SAHNE', 'sahne'],
    ['reklam', 'REKLAM', 'reklam'],
    ['org', 'ORGANİZATÖR', 'organizatör'],
    ['sanatci', 'SANATÇI', 'sanatçı'],
  ];
  return (
    <Alan style={{flexDirection: 'column', gap: 60}}>
      <Gir at={0.1}>
        <Bilet fiyat="2.000 ₺" boyut={0.62} />
      </Gir>
      <div style={{display: 'flex', gap: 22}}>
        {duraklar.map(([a, ad, kelime]) => (
          <Gir key={a} at={k(kelime)} olcek={0.6}>
            <Kart style={{width: 210, height: 250, padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}} vurgu={KALEM[a].renk}>
              <Ikon ad={a === 'sahne' ? 'sahne' : KALEM[a].ikon} boyut={110} renk={KALEM[a].renk} />
              <div style={{fontFamily: F.baslik, fontSize: ad.length > 8 ? 30 : 36, color: R.beyaz, fontWeight: 600, letterSpacing: 1}}>{ad}</div>
            </Kart>
            <Sfx ad="pop" at={k(kelime)} ses={0.35} />
          </Gir>
        ))}
      </div>
      <Not metin="ⓘ  Örnek hesap · sektör açıklamalarından derlenmiş, yuvarlanmış rakamlar · her konserde değişir" at={k('Not')} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p5 · 1. DURAK: DEVLET */
export const S5: React.FC = () => {
  const {k} = useSahne();
  const icerik = k('Konser') - 0.3;
  return (
    <>
      <DurakKarti no="1. DURAK" ad="DEVLET" ikon="devlet" kalis={icerik - 0.3} renk={R.kirmizi} />
      <Alan style={{flexDirection: 'column', gap: 60, paddingTop: 60}}>
        <div style={{display: 'flex', gap: 60, alignItems: 'stretch'}}>
          <Gir at={k('KDV')} olcek={0.6}>
            <Kart style={{width: 560, textAlign: 'center', height: '100%'}} vurgu={KALEM.vergi.renk}>
              <div style={{fontFamily: F.baslik, fontSize: 60, color: R.beyaz, fontWeight: 600}}>KDV</div>
              <Gir at={k('yüzde on')} olcek={0.6}>
                <Etiket metin="SANATSAL ETKİNLİK · %10" renk={R.soluk} dolu={false} boyut={32} />
              </Gir>
              <div style={{marginTop: 14}}>
                <Sayac at={k('yüz seksen')} ile={180} boyut={120} renk={R.kirmizi} />
              </div>
            </Kart>
          </Gir>
          <Gir at={k('telif')} olcek={0.6}>
            <Kart style={{width: 560, textAlign: 'center', height: '100%'}} vurgu={KALEM.vergi.renk}>
              <div style={{fontFamily: F.baslik, fontSize: 60, color: R.beyaz, fontWeight: 600}}>TELİF</div>
              <Gir at={k('söz')} olcek={0.6}>
                <Etiket metin="SÖZ YAZARI + BESTECİ" renk={R.soluk} dolu={false} boyut={32} />
              </Gir>
              <div style={{marginTop: 14}}>
                <Sayac at={k('yüz lira')} ile={100} boyut={120} renk={R.kirmizi} />
              </div>
            </Kart>
          </Gir>
        </div>
        <Fatura at={{vergi: k('iki yüz seksen')}} kalan="SAHNE DAHA KURULMADI" kalanAt={k('kurulmadan')} />
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p6 · PLATFORM */
export const S6: React.FC = () => {
  const {k, t, fps} = useSahne();
  const bas = yay(t, k('Satış') - 0.3, fps, 10);
  return (
    <Alan style={{flexDirection: 'column', gap: 60}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 80}}>
        <Gir at={k('uygulama')} olcek={0.5}>
          <div style={{position: 'relative'}}>
            <Ikon ad="telefon" boyut={330} renk={KALEM.platform.renk} />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '58%',
                transform: `translate(-50%, -50%) scale(${0.95 + 0.05 * bas})`,
                fontFamily: F.baslik,
                fontSize: 26,
                fontWeight: 600,
                color: R.zemin,
                whiteSpace: 'nowrap',
              }}
            >
              SATIN AL
            </div>
          </div>
        </Gir>
        <div style={{display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start'}}>
          <Gir at={k('bedava')}>
            <div style={{fontFamily: F.baslik, fontSize: 56, color: R.beyaz}}>
              O da <span style={{color: R.kirmizi}}>bedava</span> çalışmıyor
            </div>
          </Gir>
          <div style={{display: 'flex', gap: 20}}>
            <Cip ad="SATIŞ KOMİSYONU" at={k('Satış')} renk={KALEM.platform.renk} />
            <Cip ad="KREDİ KARTI" at={k('kredi')} renk={KALEM.platform.renk} />
            <Gir at={k('yüzde')} olcek={0.5}>
              <Etiket metin="≈ %10" renk={KALEM.platform.renk} boyut={46} />
            </Gir>
          </div>
          <Sayac at={k('iki yüz')} ile={200} boyut={130} renk={KALEM.platform.renk} />
        </div>
      </div>
      <Fatura at={{vergi: 0, platform: k('iki yüz')}} kalan="HENÜZ TEK NOTA YOK" kalanAt={k('Tek')} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p7 · 2. DURAK: MEKÂN */
export const S7: React.FC = () => {
  const {k} = useSahne();
  const icerik = k('Önce') - 0.2;
  return (
    <>
      <DurakKarti no="2. DURAK" ad="SAHNE" ikon="sahne" kalis={icerik - 0.3} renk={R.kirmizi} />
      <Alan style={{flexDirection: 'column', gap: 44, paddingTop: 150}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
          <KalemKart kalem="mekan" at={k('Önce')} sayacAt={k('Bizim')} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
            <div style={{display: 'flex', gap: 18}}>
              <Cip ad="AÇIK HAVA" at={k('Açık')} />
              <Cip ad="STADYUM" at={k('stadyum')} />
              <Cip ad="SALON" at={k('kapalı')} />
            </div>
            <div style={{display: 'flex', gap: 18}}>
              <Cip ad="KİRA" at={k('Kirası')} renk={R.kirmizi} />
              <Cip ad="GÜVENLİK" at={k('güvenliği')} renk={R.kirmizi} />
              <Cip ad="TEMİZLİK" at={k('temizliği')} renk={R.kirmizi} />
            </div>
            <div style={{display: 'flex', gap: 18}}>
              <Cip ad="IŞIK, ELEKTRİK" at={k('ışıklandırması')} renk={R.kirmizi} />
            </div>
          </div>
        </div>
        <Fatura at={{vergi: 0, platform: 0, mekan: k('Bizim')}} />
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p8 · PRODÜKSİYON */
export const S8: React.FC = () => {
  const {k} = useSahne();
  const c = KALEM.sahne.renk;
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <KalemKart kalem="sahne" at={k('prodüksiyon')} sayacAt={k('dört yüz')} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start'}}>
          <div style={{display: 'flex', gap: 18}}>
            <Cip ad="SES" ikon="hoparlor" at={k('Ses')} renk={R.beyaz} />
            <Cip ad="IŞIK" at={k('ışıklar')} renk={R.beyaz} />
            <Cip ad="DEV EKRAN" at={k('dev')} renk={R.beyaz} />
          </div>
          <div style={{display: 'flex', gap: 18}}>
            <Cip ad="SAHNE KURULUMU" ikon="sahne" at={k('sahne kurulumu')} renk={R.beyaz} />
            <Cip ad="TEKNİK EKİP" ikon="kisi" at={k('teknik')} renk={R.beyaz} />
          </div>
          <div style={{display: 'flex', gap: 18}}>
            <Cip ad="ÇOĞU İTHAL" ikon="dolar" at={k('ithal')} renk={R.altin} />
            <Gir at={k('dövizle')} olcek={0.5}>
              <Etiket metin="KİRASI DÖVİZLE" renk={R.altin} boyut={36} />
            </Gir>
          </div>
          <Gir at={k('Yani')} olcek={0.6}>
            <Etiket metin="= SANATÇI + EKİBİNİN PAYI KADAR" renk={c} boyut={40} />
          </Gir>
        </div>
      </div>
      <Fatura at={{vergi: 0, platform: 0, mekan: 0, sahne: k('dört yüz')}} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p9 · REKLAM */
export const S9: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 54}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <KalemKart kalem="reklam" at={k('reklam')} sayacAt={k('Bilet başına')} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-start'}}>
          <Gir at={k('Kimse')}>
            <div style={{fontFamily: F.baslik, fontSize: 70, color: R.beyaz, lineHeight: 1.1}}>
              Kimse duymazsa
              <br />
              <span style={{color: KALEM.reklam.renk}}>kimse gelmez.</span>
            </div>
          </Gir>
          <div style={{display: 'flex', gap: 18}}>
            <Cip ad="BILLBOARD" at={k('Billboard')} renk={KALEM.reklam.renk} />
            <Cip ad="SOSYAL MEDYA" at={k('sosyal')} renk={KALEM.reklam.renk} />
            <Cip ad="AFİŞ" at={k('afişler')} renk={KALEM.reklam.renk} />
          </div>
        </div>
      </div>
      <Fatura at={{vergi: 0, platform: 0, mekan: 0, sahne: 0, reklam: k('Bilet başına')}} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p10 · ORGANİZATÖR */
export const S10: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 54}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <KalemKart kalem="org" at={k('organizatöre')} sayacAt={k('iki yüz yirmi')} />
        <Gir at={k('dikkat')} olcek={0.6}>
          <Kart style={{width: 640, display: 'flex', flexDirection: 'column', gap: 18}} vurgu={R.kirmizi}>
            <div style={{fontFamily: F.baslik, fontSize: 52, color: R.kirmizi, fontWeight: 600, letterSpacing: 2}}>⚠ DİKKAT</div>
            <div style={{fontFamily: F.metin, fontSize: 46, color: R.beyaz, fontWeight: 600, lineHeight: 1.25}}>
              Bu rakam sadece salon <span style={{color: R.altin}}>tamamen dolarsa</span> geçerli.
            </div>
            <Sfx ad="dusus" at={k('dikkat')} ses={0.3} />
          </Kart>
        </Gir>
      </div>
      <Fatura at={{vergi: 0, platform: 0, mekan: 0, sahne: 0, reklam: 0, org: k('iki yüz yirmi')}} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p11 · 3. DURAK: SANATÇI */
export const S11: React.FC = () => {
  const {k} = useSahne();
  const icerik = k('Ve sonunda') - 0.1;
  return (
    <>
      <DurakKarti no="3. DURAK" ad="SANATÇI" ikon="mikrofon" kalis={icerik - 0.3} />
      <Alan style={{flexDirection: 'column', gap: 44, paddingTop: 150}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
          <KalemKart kalem="sanatci" at={k('Ve sonunda')} sayacAt={k('dört yüz')} />
          <Gir at={k('tek bir')} olcek={0.6}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center'}}>
              <div style={{display: 'flex', gap: 14}}>
                {Array.from({length: 7}).map((_, i) => (
                  <Ikon key={i} ad="kisi" boyut={i === 3 ? 110 : 80} renk={i === 3 ? R.altin : R.soluk} />
                ))}
              </div>
              <div style={{fontFamily: F.baslik, fontSize: 50, color: R.beyaz}}>Tek kişiye gitmiyor</div>
            </div>
          </Gir>
        </div>
        <Fatura at={{vergi: 0, platform: 0, mekan: 0, sahne: 0, reklam: 0, org: 0, sanatci: k('dört yüz')}} />
      </Alan>
    </>
  );
};

/* ------------------------------------------------------------ p12 · SANATÇININ CEBİ */
export const S12: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  const cipler: [string, string][] = [
    ['ORKESTRA', 'orkestra'],
    ['VOKAL', 'vokaller'],
    ['DANSÇI', 'dansçılar'],
    ['MENAJER', 'menajer'],
    ['YOL + OTEL', 'yol'],
  ];
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 60 : 50}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <IkonRozet ad="mikrofon" at={0.1} boyut={dikey ? 170 : 180} />
        <div>
          <div style={{fontFamily: F.baslik, fontSize: 38, letterSpacing: 4, color: R.soluk}}>SANATÇI + EKİP</div>
          <Sayac at={0.15} ile={400} boyut={dikey ? 110 : 110} renk={R.altin} ses={false} />
        </div>
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, maxWidth: dikey ? 960 : 1500}}>
        {cipler.map(([ad, kelime]) => (
          <Cip key={ad} ad={ad} at={k(kelime)} renk={R.kirmizi} boyut={dikey ? 40 : 38} />
        ))}
      </div>
      <FiyatSeridi
        toplam={400}
        genislik={dikey ? 960 : 1300}
        yukseklik={dikey ? 130 : 120}
        baslik="400 ₺ NEREYE?"
        dilimler={[
          {ad: 'EKİP + MASRAF', deger: 200, renk: R.kirmizi, at: k('Hepsi'), yaziRengi: R.beyaz},
          {ad: 'SANATÇININ CEBİ', deger: 200, renk: R.altin, at: k('iki yüz')},
        ]}
      />
      <Gir at={k('yüzde')} olcek={0.5}>
        <Etiket metin="BİLETİN SADECE %10’U" renk={R.altin} boyut={dikey ? 60 : 56} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p13 · TOPARLAYALIM */
export const S13: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  const kel: Record<KalemAd, string> = {
    vergi: 'İki yüz seksen',
    platform: 'İki yüz bilet',
    mekan: 'Üç yüz',
    sahne: 'Dört yüz sahne',
    reklam: 'İki yüz reklam',
    org: 'İki yüz yirmi',
    sanatci: 'Dört yüz sanatçı',
  };
  const dilimler: Dilim[] = SIRA.map((a) => ({ad: KALEM[a].uzun, deger: KALEM[a].deger, renk: KALEM[a].renk, at: k(kel[a])}));
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 50 : 110}}>
      <Halka
        dilimler={dilimler}
        toplam={2000}
        boyut={dikey ? 500 : 560}
        kalinlik={dikey ? 100 : 110}
        merkez={
          <div style={{textAlign: 'center'}}>
            <div style={{fontFamily: F.baslik, fontSize: 34, letterSpacing: 4, color: R.soluk}}>TOPLAM</div>
            <Sayac at={k('Toplam')} ile={2000} boyut={dikey ? 84 : 92} renk={R.beyaz} />
          </div>
        }
      />
      <Lejant dilimler={dilimler} boyut={dikey ? 40 : 40} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p14 · SABİT vs DEĞİŞKEN */
const Sutun: React.FC<{baslik: string; alt: string; renk: string; at: number; ogeler: [KalemAd | 'telif' | 'komisyon', string, number][]; toplam: number; toplamAt: number; genislik: number; sikisik?: boolean}> = ({
  baslik,
  alt,
  renk,
  at,
  ogeler,
  toplam,
  toplamAt,
  genislik,
  sikisik,
}) => (
  <Gir at={at} olcek={0.7}>
    <Kart style={{width: genislik, display: 'flex', flexDirection: 'column', gap: sikisik ? 10 : 16, padding: sikisik ? '20px 32px' : undefined}} vurgu={renk}>
      <div style={{fontFamily: F.baslik, fontSize: 52, color: renk, fontWeight: 600, letterSpacing: 2}}>{baslik}</div>
      <div style={{fontFamily: F.metin, fontSize: 28, color: R.soluk, marginTop: -8}}>{alt}</div>
      <div style={{display: 'flex', flexDirection: sikisik ? 'row' : 'column', flexWrap: 'wrap', gap: sikisik ? '8px 26px' : 16}}>
      {ogeler.map(([a, ad, oAt]) => (
        <Gir key={ad} at={oAt} y={14}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.baslik, fontSize: sikisik ? 40 : 42, color: R.beyaz}}>
            <div style={{width: 22, height: 22, borderRadius: 6, background: a in KALEM ? KALEM[a as KalemAd].renk : renk}} />
            {ad}
          </div>
          <Sfx ad="tik" at={oAt} ses={0.3} />
        </Gir>
      ))}
      </div>
      <div style={{borderTop: `2px solid ${R.cizgi}`, paddingTop: 10}}>
        <Sayac at={toplamAt} ile={toplam} boyut={sikisik ? 64 : 76} renk={renk} sonEk=" ₺ / bilet" />
      </div>
    </Kart>
  </Gir>
);

export const S14: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  const g = dikey ? 940 : 640;
  const doluG = gir(t, k('dolu'), 0.4);
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 40 : 70, alignItems: dikey ? 'center' : 'center'}}>
      <Sutun
        baslik="HER BİLETTE"
        alt="satış arttıkça artar"
        renk={R.kirmizi}
        at={k('değişiyor')}
        genislik={g}
        sikisik={dikey}
        ogeler={[
          ['vergi', 'Vergi', k('Vergi')],
          ['platform', 'Komisyon', k('komisyon')],
          ['telif', 'Telif', k('telif')],
        ]}
        toplam={480}
        toplamAt={k('ödeniyor')}
      />
      <Sutun
        baslik="SABİT"
        alt="salon boş da olsa dolu da olsa"
        renk={R.altin}
        at={k('değişmiyor')}
        genislik={g}
        sikisik={dikey}
        ogeler={[
          ['mekan', 'Mekân', k('mekân')],
          ['sahne', 'Sahne', k('sahne')],
          ['reklam', 'Reklam', k('reklam')],
          ['sanatci', 'Sanatçı ücreti', k('sanatçının')],
        ]}
        toplam={1300}
        toplamAt={k('salon')}
      />
      {!dikey && (
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', opacity: gir(t, k('boş'), 0.4)}}>
          {[0, 1].map((d) => (
            <div key={d} style={{display: 'grid', gridTemplateColumns: 'repeat(6, 26px)', gap: 8, opacity: d === 1 ? doluG : 1}}>
              {Array.from({length: 24}).map((_, i) => (
                <div key={i} style={{width: 26, height: 26, borderRadius: 6, background: d === 1 ? R.altin : 'rgba(255,255,255,0.12)'}} />
              ))}
            </div>
          ))}
          <div style={{fontFamily: F.baslik, fontSize: 34, color: R.beyaz, opacity: gir(t, k('aynı'), 0.4)}}>MASRAF AYNI</div>
        </div>
      )}
    </Alan>
  );
};

/* ------------------------------------------------------------ p15 · CANLI HESAP: SABİT GİDER */
export const S15: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  const koltuk = interpolate(t, [k('Dört bin'), k('Dört bin') + 1.2], [0, 1], cl);
  const N = dikey ? 160 : 200;
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 50 : 46}}>
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 30 : 60}}>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${dikey ? 20 : 25}, 18px)`, gap: 6}}>
          {Array.from({length: N}).map((_, i) => (
            <div key={i} style={{width: 18, height: 18, borderRadius: 4, background: R.soluk, opacity: i / N < koltuk ? 0.55 : 0.05}} />
          ))}
        </div>
        <Gir at={k('Dört bin')} olcek={0.6}>
          <div style={{textAlign: dikey ? 'center' : 'left'}}>
            <div style={{fontFamily: F.metin, fontWeight: 800, fontSize: 100, color: R.beyaz, lineHeight: 1}}>4.000</div>
            <div style={{fontFamily: F.baslik, fontSize: 40, letterSpacing: 4, color: R.soluk}}>KİŞİLİK AÇIK HAVA</div>
          </div>
        </Gir>
      </div>
      <Gir at={k('Sabit')}>
        <Etiket metin="SABİT GİDER: 1.300 ₺ / BİLET" renk={R.altin} dolu={false} boyut={dikey ? 44 : 40} />
      </Gir>
      <HesapSatiri
        boyut={dikey ? 64 : 84}
        terimler={[
          {m: '1.300 ₺', at: k('bin üç yüz', 2), renk: R.altin},
          {m: '×', at: k('çarpı'), renk: R.soluk},
          {m: '4.000', at: k('dört bin', 2)},
          {m: '=', at: k('beş milyon') - 0.3, renk: R.soluk},
          {m: '', at: k('beş milyon'), renk: R.kirmizi, sayac: {ile: 5200000}},
        ]}
      />
      <Gir at={k('Daha')} olcek={0.6}>
        <Etiket metin="… DAHA TEK BİLET SATILMADAN" renk={R.kirmizi} boyut={dikey ? 44 : 42} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p16 · BAŞABAŞ */
export const S16: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 46 : 50}}>
      <HesapSatiri
        boyut={dikey ? 64 : 76}
        terimler={[
          {m: '2.000', at: k('vergi') - 0.2},
          {m: '−', at: k('vergi'), renk: R.soluk},
          {m: '480', at: k('vergi') + 0.1, renk: R.kirmizi},
          {m: '=', at: k('bin beş yüz yirmi') - 0.2, renk: R.soluk},
          {m: '', at: k('bin beş yüz yirmi'), renk: R.mavi, sayac: {ile: 1520}},
        ]}
      />
      <HesapSatiri
        boyut={dikey ? 56 : 76}
        terimler={[
          {m: '5.200.000', at: k('Beş milyon'), renk: R.kirmizi},
          {m: '÷', at: k('bölelim'), renk: R.soluk},
          {m: '1.520', at: k('bölelim') + 0.1, renk: R.mavi},
          {m: '≈', at: k('üç bin') - 0.2, renk: R.soluk},
          {m: '', at: k('üç bin'), renk: R.beyaz, sayac: {ile: 3420, sonEk: dikey ? '' : ' bilet'}},
        ]}
      />
      <Doluluk at={k('yüzde seksen')} hedef={3420 / 4000} esikAt={k('yüzde seksen')} genislik={dikey ? 960 : 1400} />
      <Gir at={k('tek kuruş')} olcek={0.6}>
        <Etiket metin="EŞİĞE KADAR ORGANİZATÖR: 0 ₺ KÂR" renk={R.kirmizi} boyut={dikey ? 40 : 42} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p17 · %70 DOLARSA */
export const S17: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 46 : 44}}>
      <Doluluk at={k('yüzde yetmiş')} hedef={0.7} esikAt={0.2} genislik={dikey ? 960 : 1400} />
      <HesapSatiri
        boyut={dikey ? 52 : 72}
        terimler={[
          {m: '2.800', at: k('İki bin sekiz')},
          {m: '×', at: k('çarpı'), renk: R.soluk},
          {m: '1.520', at: k('çarpı') + 0.2, renk: R.mavi},
          {m: '=', at: k('dört milyon') - 0.2, renk: R.soluk},
          {m: '', at: k('dört milyon'), renk: R.altin, sayac: {ile: 4256000}},
        ]}
      />
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', alignItems: 'center', gap: dikey ? 30 : 60}}>
        <Gir at={k('Giderler')}>
          <div style={{fontFamily: F.metin, fontWeight: 700, fontSize: dikey ? 52 : 56, color: R.soluk}}>
            Gider: <span style={{color: R.kirmizi}}>5.200.000 ₺</span>
          </div>
        </Gir>
        <Gir at={k('zarar')} olcek={0.5}>
          <Kart style={{textAlign: 'center', padding: '18px 44px'}} vurgu={R.kirmizi}>
            <div style={{fontFamily: F.baslik, fontSize: 36, letterSpacing: 4, color: R.kirmizi}}>ORGANİZATÖR ZARARDA</div>
            <Sayac at={k('zarar')} ile={-944000} boyut={dikey ? 96 : 100} renk={R.kirmizi} />
          </Kart>
          <Sfx ad="dusus" at={k('zarar')} ses={0.45} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p18 · SPONSOR */
export const S18: React.FC = () => {
  const {k, t} = useSahne();
  const bG = yay(t, k('marka'), 30, 11);
  return (
    <Alan style={{flexDirection: 'column', gap: 46}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 80}}>
        <div style={{position: 'relative', width: 420, height: 330, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
          <Ikon ad="sahne" boyut={400} renk={R.soluk} />
          <div
            style={{
              position: 'absolute',
              top: 8,
              left: '50%',
              transform: `translateX(-50%) scale(${bG})`,
              background: R.turkuaz,
              color: R.zemin,
              fontFamily: F.baslik,
              fontWeight: 700,
              fontSize: 44,
              letterSpacing: 4,
              padding: '6px 34px',
              borderRadius: 10,
            }}
          >
            MARKA ★
          </div>
          <Sfx ad="pop" at={k('marka')} ses={0.4} />
        </div>
        <Gir at={k('Sponsor yoksa')} olcek={0.6}>
          <Kart style={{width: 700}} vurgu={R.turkuaz}>
            <div style={{fontFamily: F.baslik, fontSize: 30, letterSpacing: 4, color: R.soluk}}>SEKTÖRDE SIK DUYULAN SÖZ</div>
            <div style={{fontFamily: F.baslik, fontSize: 84, color: R.beyaz, fontWeight: 600, lineHeight: 1.05, marginTop: 8}}>
              “Sponsor yoksa <span style={{color: R.turkuaz}}>konser yok.</span>”
            </div>
          </Kart>
        </Gir>
      </div>
      <Doluluk at={0.1} sure={0.01} hedef={0.7} esikAt={0.1} sponsorAt={k('sigortası')} genislik={1400} />
    </Alan>
  );
};

/* ------------------------------------------------------------ p19 · TERS KÖŞE: RİSK */
const RiskKart: React.FC<{ad: string; ikon: IkonAd; renk: string; at: number; satirlar: [string, number, string][]; genislik: number}> = ({ad, ikon, renk, at, satirlar, genislik}) => (
  <Gir at={at} olcek={0.7}>
    <Kart style={{width: genislik, display: 'flex', flexDirection: 'column', gap: 18}} vurgu={renk}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <Ikon ad={ikon} boyut={100} renk={renk} />
        <div style={{fontFamily: F.baslik, fontSize: 56, fontWeight: 600, color: R.beyaz}}>{ad}</div>
      </div>
      {satirlar.map(([m, sAt, rk]) => (
        <Gir key={m} at={sAt} y={12}>
          <div style={{fontFamily: F.metin, fontSize: 38, fontWeight: 600, color: rk, lineHeight: 1.2}}>{m}</div>
          <Sfx ad="tik" at={sAt} ses={0.3} />
        </Gir>
      ))}
    </Kart>
  </Gir>
);

export const S19: React.FC = () => {
  const {k} = useSahne();
  const {dikey} = useDuzen();
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 36 : 50}}>
      {!dikey && (
        <Gir at={0.1} olcek={0.5}>
          <Etiket metin="TERS KÖŞE" renk={R.kirmizi} boyut={50} />
        </Gir>
      )}
      <Sfx ad="sting" at={0.1} ses={0.4} />
      <div style={{display: 'flex', flexDirection: dikey ? 'column' : 'row', gap: dikey ? 30 : 60}}>
        <RiskKart
          ad="SANATÇI"
          ikon="mikrofon"
          renk={R.altin}
          at={k('Oysa')}
          genislik={dikey ? 940 : 660}
          satirlar={[
            ['✓ Ücreti önceden belli', k('önceden'), R.beyaz],
            ['✓ Salon yarı boş olsa da parası garanti', k('parasını'), R.beyaz],
          ]}
        />
        <RiskKart
          ad="ORGANİZATÖR"
          ikon="canta"
          renk={R.mavi}
          at={k('Riskin')}
          genislik={dikey ? 940 : 660}
          satirlar={[
            ['✗ %85 dolmazsa zarar', k('Riskin') + 0.4, R.kirmizi],
            ['⚠ Riskin büyüğü onda', k('organizatör'), R.kirmizi],
          ]}
        />
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p20 · DÖVİZ */
export const S20: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  const kurAt = k('Kur');
  const fiyatAt = k('bilet fiyatı');
  const okG = (at: number) => interpolate(t, [at, at + 0.6], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
  const Yukselen: React.FC<{ad: string; at: number; renk: string; ikon: IkonAd}> = ({ad, at, renk, ikon}) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: gir(t, at, 0.3)}}>
      <Ikon ad={ikon} boyut={dikey ? 150 : 170} renk={renk} />
      <div style={{fontFamily: F.baslik, fontSize: 60, color: R.beyaz, fontWeight: 600}}>{ad}</div>
      <div style={{fontFamily: F.baslik, fontSize: 120, color: renk, lineHeight: 0.9, transform: `translateY(${(1 - okG(at)) * 60}px)`}}>▲</div>
      <Sfx ad="kasa" at={at} ses={0.3} />
    </div>
  );
  return (
    <Alan style={{flexDirection: 'column', gap: dikey ? 50 : 50}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, maxWidth: dikey ? 960 : 1500}}>
        <Cip ad="DÖVİZLE GELEN KALEMLER" ikon="dolar" at={k('dövizle')} renk={R.altin} boyut={dikey ? 40 : 38} />
        <Cip ad="SES + IŞIK" ikon="hoparlor" at={k('Ses')} boyut={dikey ? 40 : 38} />
        <Cip ad="SAHNE MALZEMESİ" ikon="sahne" at={k('sahne malzemeleri')} boyut={dikey ? 40 : 38} />
        <Cip ad="YABANCI SANATÇI" ikon="mikrofon" at={k('yabancı')} boyut={dikey ? 40 : 38} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: dikey ? 50 : 120}}>
        <Yukselen ad="KUR" at={kurAt} renk={R.altin} ikon="dolar" />
        <div style={{fontFamily: F.baslik, fontSize: 100, color: R.soluk, opacity: gir(t, fiyatAt - 0.2, 0.3)}}>→</div>
        <Yukselen ad="BİLET" at={fiyatAt} renk={R.kirmizi} ikon="konser" />
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p21 · ÖN SIRA */
export const S21: React.FC = () => {
  const {k, t} = useSahne();
  const {dikey} = useDuzen();
  const satir = 7;
  const W = dikey ? 900 : 980;
  return (
    <Alan style={{flexDirection: dikey ? 'column' : 'row', gap: dikey ? 40 : 80}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
        <div style={{width: W * 0.6, height: 56, borderRadius: '0 0 60px 60px', background: R.soluk, opacity: 0.35, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.baslik, fontSize: 30, letterSpacing: 6, color: R.beyaz}}>
          SAHNE
        </div>
        {Array.from({length: satir}).map((_, r) => {
          const on = r < 2;
          const g = on ? gir(t, k('ön sıra'), 0.4) : gir(t, 0.1 + r * 0.05, 0.3);
          const n = 10 + r * 2;
          return (
            <div key={r} style={{display: 'flex', gap: 8, opacity: 0.4 + 0.6 * g}}>
              {Array.from({length: n}).map((_, i) => (
                <div key={i} style={{width: (W * 0.9) / 24, height: dikey ? 30 : 34, borderRadius: 6, background: on && g > 0.5 ? R.altin : 'rgba(255,255,255,0.18)'}} />
              ))}
            </div>
          );
        })}
        <div style={{display: 'flex', justifyContent: 'space-between', width: W * 0.9, marginTop: 10}}>
          <Gir at={k('ön sıra')} olcek={0.5}>
            <Etiket metin="ÖN SIRA 5.000 ₺" renk={R.altin} boyut={dikey ? 40 : 38} />
          </Gir>
          <Gir at={k('birkaç')} olcek={0.5}>
            <Etiket metin="ARKA 1.200 ₺" renk={R.soluk} dolu={false} boyut={dikey ? 40 : 38} />
          </Gir>
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 26, alignItems: dikey ? 'center' : 'flex-start', maxWidth: dikey ? 960 : 600}}>
        <Gir at={k('sahne masrafı')}>
          <div style={{fontFamily: F.metin, fontSize: dikey ? 44 : 42, fontWeight: 600, color: R.beyaz, textAlign: dikey ? 'center' : 'left'}}>
            Koltuğun masrafı: <span style={{color: R.altin}}>aynı</span>
          </div>
        </Gir>
        <Gir at={k('yüzde seksen')}>
          <div style={{fontFamily: F.metin, fontSize: dikey ? 44 : 42, fontWeight: 600, color: R.beyaz, textAlign: dikey ? 'center' : 'left'}}>
            %85 eşiğine <span style={{color: R.altin}}>en hızlı</span> yol
          </div>
        </Gir>
        <Gir at={k('fiyat farklılaştırması')} olcek={0.6}>
          <Kart style={{padding: '18px 30px'}} vurgu={R.altin}>
            <div style={{fontFamily: F.baslik, fontSize: 28, letterSpacing: 4, color: R.soluk}}>EKONOMİDE ADI</div>
            <div style={{fontFamily: F.baslik, fontSize: dikey ? 60 : 54, color: R.altin, fontWeight: 600, lineHeight: 1.05}}>FİYAT FARKLILAŞTIRMASI</div>
          </Kart>
          <Sfx ad="pop" at={k('fiyat farklılaştırması')} ses={0.4} />
        </Gir>
      </div>
    </Alan>
  );
};

/* ------------------------------------------------------------ p22 · ÖZET */
export const S22: React.FC = () => {
  const {k} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <Gir at={0.1}>
          <Bilet fiyat="2.000 ₺" boyut={0.72} />
        </Gir>
        <Gir at={k('iki yüz')} olcek={0.6}>
          <Kart style={{textAlign: 'center'}} vurgu={R.altin}>
            <div style={{fontFamily: F.baslik, fontSize: 38, letterSpacing: 4, color: R.soluk}}>SANATÇININ CEBİ</div>
            <Sayac at={k('iki yüz')} ile={200} boyut={120} renk={R.altin} />
          </Kart>
        </Gir>
      </div>
      <FiyatSeridi
        toplam={2000}
        genislik={1600}
        baslik="ÖZET"
        dilimler={[
          {ad: 'SANATÇI', deger: 200, renk: R.altin, at: k('iki yüz')},
          {ad: 'EKİP', deger: 200, renk: '#F7CF73', at: k('Gerisi')},
          {ad: 'VERGİ', deger: 280, renk: KALEM.vergi.renk, at: k('vergiye'), yaziRengi: R.beyaz},
          {ad: 'PLATFORM', deger: 200, renk: KALEM.platform.renk, at: k('platforma')},
          {ad: 'MEKÂN', deger: 300, renk: KALEM.mekan.renk, at: k('mekâna'), yaziRengi: R.beyaz},
          {ad: 'SAHNE', deger: 400, renk: KALEM.sahne.renk, at: k('sahneye'), yaziRengi: R.beyaz},
          {ad: 'REKLAM', deger: 200, renk: KALEM.reklam.renk, at: k('reklama')},
          {ad: 'ORGANİZ.', deger: 220, renk: KALEM.org.renk, at: k('organizatör'), yaziRengi: R.beyaz},
        ]}
      />
      <Gir at={k('yüzde seksen')} olcek={0.6}>
        <Etiket metin="ORGANİZATÖR %85 DOLANA KADAR ZARARDA" renk={R.kirmizi} boyut={44} />
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p23 · EMEK */
export const S23: React.FC = () => {
  const {k, t} = useSahne();
  const yuzler = k('yüzlerce');
  const N = 60;
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <div style={{display: 'flex', gap: 22}}>
        <Cip ad="SES TEKNİSYENİ" ikon="hoparlor" at={k('ses teknisyeninden')} />
        <Cip ad="AFİŞÇİ" ikon="megafon" at={k('afişçiye')} />
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(15, 70px)', gap: 12}}>
        {Array.from({length: N}).map((_, i) => {
          const g = gir(t, yuzler + i * 0.015, 0.3);
          return (
            <div key={i} style={{opacity: g, transform: `scale(${0.5 + 0.5 * g})`}}>
              <Ikon ad={i === 37 ? 'mikrofon' : 'kisi'} boyut={70} renk={i === 37 ? R.altin : R.soluk} />
            </div>
          );
        })}
      </div>
      <Gir at={k('en az')} olcek={0.6}>
        <div style={{fontFamily: F.baslik, fontSize: 62, color: R.beyaz, textAlign: 'center'}}>
          Sanatçı, o gece <span style={{color: R.altin}}>en az kazananlardan</span> biri olabilir.
        </div>
      </Gir>
    </Alan>
  );
};

/* ------------------------------------------------------------ p24 · SIRADAKİ */
export const S24: React.FC = () => {
  const {k, t} = useSahne();
  return (
    <Alan style={{flexDirection: 'column', gap: 50}}>
      <Gir at={0.1}>
        <Etiket metin="SIRADAKİ BÖLÜM" renk={R.altin} dolu={false} boyut={40} />
      </Gir>
      <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
        <div style={{transform: `rotate(${Math.sin(t * 3) * 5}deg)`}}>
          <IkonRozet ad="oyun" at={k('bedava')} boyut={300} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
          <Gir at={k('bedava')}>
            <div style={{fontFamily: F.baslik, fontSize: 90, color: R.beyaz, fontWeight: 600, lineHeight: 1}}>
              BEDAVA OYUN<span style={{color: R.soluk}}>:</span> <span style={{color: R.altin}}>0 ₺</span>
            </div>
          </Gir>
          <Gir at={k('milyarlar')}>
            <div style={{fontFamily: F.baslik, fontSize: 90, color: R.altin, fontWeight: 600, lineHeight: 1}}>KAZANÇ: MİLYARLAR?</div>
            <Sfx ad="kasa" at={k('milyarlar')} ses={0.35} />
          </Gir>
        </div>
      </div>
      <Gir at={k('abone')} olcek={0.6}>
        <Etiket metin="ABONE OL" renk={R.kirmizi} boyut={56} />
      </Gir>
    </Alan>
  );
};

export const SAHNELER: Record<number, React.FC> = {
  0: S0, 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: S11, 12: S12,
  13: S13, 14: S14, 15: S15, 16: S16, 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24,
};
