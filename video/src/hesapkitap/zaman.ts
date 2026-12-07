/**
 * Seslendirme zamanını video zamanına çevirir.
 *
 * ses.json her paragrafın başlangıç/bitişini ve her kelimenin paragraf numarasını
 * ("p") taşır. Bir kurgu (uzun video ya da Short) paragrafları sırayla ve isteğe
 * bağlı ek boşluklarla dizer; her paragraf bir sahnedir. Sahne, önceki paragrafın
 * sesi bittiği anda başlar, kendi sesi bitince biter. Böylece sahneler sese kendiliğinden
 * oturur ve senaryo değişince yeniden seslendirmek yeterlidir.
 */
export type Kelime = {w: string; s: number; e: number; p: number};
export type SesVerisi = {duration: number; words: Kelime[]; paragraflar: {s: number; e: number}[]};

export type Parca = {
  p: number; // paragraf numarası
  bas: number; // sahnenin video içindeki başlangıcı (sn)
  sesBas: number; // paragraf sesinin video içindeki başlangıcı (sn)
  son: number; // sahnenin ve sesin bitişi (sn)
  kaynakBas: number; // ses dosyasındaki başlangıç (sn)
  kaynakSon: number;
};

export type Zaman = {
  parcalar: Parca[];
  toplam: number;
  kelimeler: {w: string; s: number; e: number}[]; // video zamanında
};

export const zamanla = (
  ses: SesVerisi,
  sira: number[],
  opts: {bosluk?: number; ekBosluk?: Record<number, number>; bas?: number; son?: number} = {},
): Zaman => {
  const bosluk = opts.bosluk ?? 0.55;
  let t = opts.bas ?? 0;
  const parcalar: Parca[] = [];
  const kelimeler: Zaman['kelimeler'] = [];
  sira.forEach((p, i) => {
    const kaynak = ses.paragraflar[p];
    const bas = t;
    const sesBas = bas + (i === 0 ? 0 : bosluk) + (opts.ekBosluk?.[p] ?? 0);
    const son = sesBas + (kaynak.e - kaynak.s);
    parcalar.push({p, bas, sesBas, son, kaynakBas: kaynak.s, kaynakSon: kaynak.e});
    for (const k of ses.words) {
      if (k.p === p) kelimeler.push({w: k.w, s: k.s - kaynak.s + sesBas, e: k.e - kaynak.s + sesBas});
    }
    t = son;
  });
  return {parcalar, toplam: t + (opts.son ?? 0), kelimeler};
};

const sade = (s: string) =>
  s
    .toLocaleLowerCase('tr-TR')
    .replace(/[^\p{L}\p{N}' ]/gu, '')
    .trim();

/**
 * Bir paragrafta geçen ifadenin, sahnenin başına göre saniyesi.
 * "un" → "un" ile başlayan ilk kelime; "iki yüz yirmi" → ardışık kelimeler.
 * `kacinci` aynı ifade birden çok geçiyorsa hangisi (1'den başlar).
 */
export const kelimeAni = (ses: SesVerisi, parca: Parca, ifade: string, kacinci = 1): number => {
  const ws = ses.words.filter((k) => k.p === parca.p);
  const aranan = sade(ifade).split(/\s+/);
  let bulunan = 0;
  for (let i = 0; i + aranan.length <= ws.length; i++) {
    const uyar = aranan.every((a, j) => {
      const w = sade(ws[i + j].w);
      return j === aranan.length - 1 ? w.startsWith(a) : w === a;
    });
    if (uyar && ++bulunan === kacinci) return ws[i].s - parca.kaynakBas + (parca.sesBas - parca.bas);
  }
  throw new Error(`"${ifade}" paragraf ${parca.p} içinde bulunamadı`);
};
