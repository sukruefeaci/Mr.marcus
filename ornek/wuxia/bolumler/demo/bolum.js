// DENEME BÖLÜMÜ (yatay): Kırık Mühür — "Şüphe" sahnesi
import { avluKur } from '/ornek/wuxia/motor/mekan_avlu.js';
import { kilicYap, eleVer } from '/ornek/wuxia/motor/esyalar.js';
export async function kur(yon, { scene, ses }) {
  const avlu = avluKur(scene), T = avlu.TAP_Z, K = '/ornek/wuxia/karakterler/';
  const kaan = await yon.oyuncu('kaan', K + 'kaan.json', { konum: [0, 0], yon: Math.PI });
  eleVer(kaan.P, kilicYap());
  const lin = await yon.oyuncu('lin', K + 'lin.json', { konum: [-7, 2.6], yon: Math.PI / 2 });
  const emre = await yon.oyuncu('emre', K + 'emre.json', { konum: [1.8, 1.1], yon: -2.3 });
  const usta = await yon.oyuncu('usta', K + 'usta.json', { konum: [0, T + 3.3], yon: 0, zemin: 2.2 });
  const S = {}; for (const id of ['lin1', 'kaan1', 'lin2', 'emre1', 'kaan_ic']) S[id] = await ses(id);

  // --- oyuncular ---
  kaan.poz(0, 'kilicTut', { sure: 0 }).bak(0, 'usta', 0).ifade(0, { kasA: .2 });
  usta.poz(0, 'elArkada', { sure: 0 }).bak(0, 'kaan', 0).ifade(0, { kasA: .25 });
  emre.poz(0, 'kollarBagli', { sure: 0 }).bak(0, 'kaan', 0).ifade(0, { kasU: .5 });
  lin.poz(0, 'dur', { sure: 0 }).bak(0, 'kaan', 0);
  lin.yuru(.3, [[-3.5, 1.4], [-1.15, .45]], { hiz: 1.5 });
  lin.konus(1.5, S.lin1, { metin: 'Kaan! Ustanın karşısında kılıç mı çektin sen?' });
  lin.ifade(1.4, { kasA: .3, agiz: .05 }).poz(2.6, 'isaret', { sure: .4 }).poz(4.3, 'dur', { sure: .6 });
  lin.donHedef(4.4, 'kaan', .5);
  kaan.bak(1.6, 'lin', .35).donHedef(3.3, 'lin', .9).ifade(3.2, { kasA: 0, kasU: .35 });
  emre.bak(1.7, 'lin', .4);
  kaan.konus(5.0, S.kaan1, { metin: 'Çekmeseydim... şimdi ölüydüm.' });
  kaan.poz(4.9, 'kilicTut', { sure: .5, egil: .05 });
  lin.ifade(6.6, { kasA: .4, kirp: .25 }, .5);
  lin.konus(8.25, S.lin2, { metin: 'Sen... dün böyle konuşmuyordun.' });
  lin.poz(8.0, 'kollarBagli', { sure: .7 });
  emre.bak(11.0, 'usta', .5).poz(11.2, 'geriCekil', { sure: .5 }).ifade(11.2, { kasU: .8, kasA: -.3 });
  emre.konus(11.6, S.emre1, { metin: 'Sesinizi alçaltın... Usta bize bakıyor!' });
  emre.bak(13.6, 'kaan', .4);
  lin.bak(12.4, 'usta', .5); kaan.bak(13.5, 'usta', .5).donHedef(14.0, 'usta', 1.0);
  usta.ifade(14.6, { kasA: .55 }, .6).bak(14.6, 'kaan', .3);
  kaan.konus(15.1, S.kaan_ic, { metin: 'Baksın. Bu sefer... her şeyi biliyorum.', ic: true });
  kaan.ifade(18.0, { kasA: .4, gul: .25 }, .6);

  // --- kamera planları ---
  yon.plan(0, 4.6, { tip: 'serbest', pos: [6.8, 2.5, 7.6], pos2: [5.6, 2.2, 6.2], hedef: [-1.2, 1.3, -.6], hedef2: [-1, 1.25, -.3], fov: 38, giris: .8, titreme: .01 });
  yon.plan(4.6, 8.0, { tip: 'ikili', kim: 'kaan', karsi: 'lin', taraf: -1, yaklas: .06 });
  yon.plan(8.0, 11.4, { tip: 'yakin', kim: 'lin', aci: .5, yaklas: .1 });
  yon.plan(11.4, 14.8, { tip: 'orta', kim: 'emre', aci: .35 });
  yon.plan(14.8, 18.2, { tip: 'alt', kim: 'usta', aci: .25, uzak: 1.8, yuk: -.45, fov: 38, soluk: 0 });
  yon.plan(18.2, 21.2, { tip: 'yakin', kim: 'kaan', aci: -.35, yaklas: .14, cikis: .8 });
  // --- üst yazılar ---
  yon.kart(.4, 3.8, 'baslik', { dizi: 'KIRIK MÜHÜR', alt: '2. BÖLÜM — ŞÜPHE', marka: 'MR. MARCUS tarafından hazırlanmıştır' });
  yon.kart(4.0, 20.2, 'rozet', { dizi: 'KIRIK MÜHÜR', bolum: 'BÖLÜM 2', marka: 'MR. MARCUS' });
  yon.kart(19.6, 21.2, 'son', { metin: 'DEVAM EDECEK', alt: 'KIRIK MÜHÜR' });
  return { guncelle: t => avlu.guncelle(t), muzik: { ruh: 'gerilim', tohum: 3 },
    efektler: [{ t: 4.6, tip: 'davul', g: .6 }, { t: 14.8, tip: 'davul' }, { t: 18.2, tip: 'davul', g: .7 }, { t: 11.3, tip: 'hisirti' },
      ...Array.from({ length: 6 }, (_, i) => ({ t: .5 + i * .42, tip: 'adim' }))] };
}
