// YÖNETMEN: bir bölümü zaman çizelgesi olarak kurar ve herhangi bir t anını çizer.
//  oyuncu: poz anahtarları (yumuşak geçişli), yürüme, dönme, konuşma (visem + baş hareketi), bakış, ifade, otomatik göz kırpma ve nefes
//  kamera: plan listesi (yakın, orta, ikili, omuz üstü, alttan, geniş, serbest); kişileri izler, hafif el kamerası
//  altyazı: düz (konuşma) / italik (iç ses); ffmpeg ile videoya yakılmak üzere dışa verilir
import * as THREE from 'three';
import { karakterKur, kirpma, visemIzi, ortak } from './karakter.js';

const V = (...a) => new THREE.Vector3(...a);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const acıFark = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// ---------- poz kütüphanesi ----------
const KOL = { asagi: 1.28, ileri: -.04, ic: 0, dirsek: .22, bilek: 0, bukX: 0, bukY: 0, yumruk: .35, tut: 0 };
// el: [x, y, z] göğüs (spine_03) noktasına göre hedef (x: karakterin solu, y: yukarı, z: ön) → IK
export const POZLAR = {
  dur: {},
  rahat: { l: { asagi: 1.3, ileri: .05, dirsek: .35, yumruk: .45 }, r: { asagi: 1.32, ileri: .08, dirsek: .3, yumruk: .5 } },
  kollarBagli: { l: { el: [-.07, -.13, .2], yumruk: .25, dirsekYon: [1, -.7, .1] }, r: { el: [.08, -.1, .23], yumruk: .25, dirsekYon: [-1, -.7, .1] } },
  elArkada: { l: { el: [-.03, -.36, -.24], yumruk: .5, dirsekYon: [1, -.2, -.3] }, r: { el: [.03, -.38, -.24], yumruk: .5, dirsekYon: [-1, -.2, -.3] }, egil: -.03 },
  elKalcada: { l: { el: [.2, -.28, .0], yumruk: .9, dirsekYon: [1, .3, -.5] }, r: { el: [-.2, -.28, .0], yumruk: .9, dirsekYon: [-1, .3, -.5] } },
  isaret: { r: { el: [-.22, .05, .72], yumruk: 1.1, isaret: true }, l: { asagi: 1.3, ileri: -.1, dirsek: .2, yumruk: .6 } },
  selam: { r: { el: [-.01, -.0, .3], yumruk: 1.2, bilek: .3 }, l: { el: [.03, .02, .33], yumruk: 0, bilek: -.2 }, egil: .2, basX: .15 },
  eliGogsunde: { r: { el: [.07, -.02, .15], yumruk: .3, dirsekYon: [-1, -.8, 0] }, l: { asagi: 1.3, dirsek: .3 } },
  yumrukSik: { r: { asagi: 1.32, ileri: .15, dirsek: .5, yumruk: 1.3 }, l: { asagi: 1.32, ileri: .15, dirsek: .5, yumruk: 1.3 }, egil: .04 },
  ellerAcik: { r: { el: [-.36, -.2, .34], yumruk: .05, bilek: -.2 }, l: { el: [.36, -.2, .34], yumruk: .05, bilek: -.2 } },
  kilicTut: { r: { el: [-.22, -.4, .18], yumruk: 1.25, bukX: .5 }, l: { asagi: 1.3, dirsek: .25, yumruk: .5 } },
  kilicKaldir: { r: { el: [-.16, .02, .58], yumruk: 1.25, dirsekYon: [-1, -1, 0] }, l: { el: [.2, -.3, .12], yumruk: .9 }, egil: -.03, govdeDon: -.12 },
  geriCekil: { r: { el: [-.14, -.02, .3], yumruk: .1 }, l: { el: [.16, -.06, .27], yumruk: .1 }, egil: -.08, basX: -.08 },
  dusunceli: { r: { el: [-.02, .2, .16], yumruk: .7, dirsekYon: [-.6, -1, 0] }, l: { el: [-.05, -.12, .2], yumruk: .3 }, basX: .08 },
};
const SAYI = ['asagi', 'ileri', 'ic', 'dirsek', 'bilek', 'bukX', 'bukY', 'yumruk', 'tut'], GOVDE = ['egil', 'govdeDon', 'yanaEgil', 'basX', 'basY', 'basZ', 'kalcaDon'];
const tam = p => { const o = { l: { ...KOL, ...(p.l || {}) }, r: { ...KOL, ...(p.r || {}) } }; for (const k of GOVDE) o[k] = p[k] ?? 0; return o; };
const karis = (a, b, k) => { const o = { l: {}, r: {} }; for (const s of ['l', 'r']) for (const n of SAYI) o[s][n] = lerp(a[s][n], b[s][n], k); for (const n of GOVDE) o[n] = lerp(a[n], b[n], k); return o; };

// ---------- oyuncu ----------
class Oyuncu {
  constructor(yon, id, P, { konum = [0, 0], yon: aci = 0, zemin = 0, tohum = 0 } = {}) {
    Object.assign(this, { yon, id, P, tohum });
    this.pozlar = [{ t: -99, p: tam(POZLAR.dur), sure: 0 }];
    this.yollar = []; this.donusler = [{ t: -99, aci, sure: 0 }]; this.konum0 = [...konum]; this.zemin = zemin;
    this.konusmalar = []; this.ifadeler = [{ t: -99, f: {}, sure: 0 }]; this.bakislar = [{ t: -99, hedef: null, sure: 0 }];
    this.ekler = []; // her karede çağrılan ek işlevler (ör. kılıç parıltısı)
    P.root.updateMatrixWorld(true); this.bas0 = P.kemik('Head').getWorldPosition(V()).sub(P.root.position);
  }
  // baş konumu tahmini: yalnızca t'ye bağlı (kareler hangi sırayla çizilirse çizilsin aynı sonuç)
  basTahmin(t) { return this.bas0.clone().applyAxisAngle(V(0, 1, 0), this.aciAt(t)).add(this.konumAt(t)).add(V(0, this.zemin + .04, 0)); }
  poz(t, ad, { sure = .45, ...ek } = {}) { const b = typeof ad === 'string' ? POZLAR[ad] : ad; const p = tam(b);
    for (const s of ['l', 'r']) Object.assign(p[s], ek[s] || {}); for (const n of GOVDE) if (ek[n] != null) p[n] = ek[n];
    this.pozlar.push({ t, p, sure }); this.pozlar.sort((a, b) => a.t - b.t); return this; }
  // yürü: t0'dan başlayarak noktalardan geçer; hız m/sn
  yuru(t0, noktalar, { hiz = 1.1 } = {}) {
    const pts = [this.konumAt(t0), ...noktalar.map(p => V(p[0], 0, p[1]))]; let uz = 0; const birik = [0];
    for (let i = 1; i < pts.length; i++) { uz += pts[i].distanceTo(pts[i - 1]); birik.push(uz); }
    const sure = uz / hiz + .35; this.yollar.push({ t0, t1: t0 + sure, pts, birik, uz }); this.yollar.sort((a, b) => a.t0 - b.t0); return t0 + sure;
  }
  don(t, aci, sure = .6) { this.donusler.push({ t, aci, sure }); this.donusler.sort((a, b) => a.t - b.t); return this; }
  donHedef(t, hedef, sure = .6) { this.donusler.push({ t, hedef, sure }); this.donusler.sort((a, b) => a.t - b.t); return this; }
  ifade(t, f, sure = .3) { this.ifadeler.push({ t, f, sure }); this.ifadeler.sort((a, b) => a.t - b.t); return this; }
  bak(t, hedef, sure = .4) { this.bakislar.push({ t, hedef, sure }); this.bakislar.sort((a, b) => a.t - b.t); return this; }
  konus(t, ses, { metin, ic = false, kazanc = 1, altyazi = true } = {}) {
    const k = { t, ses, ic, kazanc, iz: visemIzi(ses.hiza), sure: ses.sure }; this.konusmalar.push(k);
    if (altyazi && metin) this.yon.altyazi(t + ses.ilk, t + ses.son + .15, metin, { ic });
    if (!ic) this.yon.sesler.push({ t, dosya: ses.dosya, kim: this.id }); else this.yon.sesler.push({ t, dosya: ses.dosya, kim: this.id, ic: true });
    return t + ses.sure;
  }
  // --- değerlendirme ---
  konumAt(t) {
    let p = V(this.konum0[0], 0, this.konum0[1]);
    for (const y of this.yollar) {
      if (t < y.t0) break;
      const k = clamp((t - y.t0) / (y.t1 - y.t0)), A = .12, vm = 1 / (1 - A);
      const s = (k < A ? vm * k * k / (2 * A) : k > 1 - A ? 1 - vm * (1 - k) * (1 - k) / (2 * A) : vm * (k - A / 2)) * y.uz;
      const d = clamp(s, 0, y.uz); let i = 1; while (i < y.birik.length - 1 && y.birik[i] < d) i++;
      const a = y.pts[i - 1], b = y.pts[i], seg = y.birik[i] - y.birik[i - 1]; p = a.clone().lerp(b, seg ? (d - y.birik[i - 1]) / seg : 1);
    }
    return p;
  }
  yuruyusAt(t) { // {faz, guc, yon}
    for (const y of this.yollar) if (t >= y.t0 && t <= y.t1) {
      const k = (t - y.t0) / (y.t1 - y.t0), guc = ease(k / .1) * ease((1 - k) / .1);
      const a = this.konumAt(Math.max(y.t0, t - .05)), b = this.konumAt(Math.min(y.t1, t + .05)); const yon = Math.atan2(b.x - a.x, b.z - a.z);
      const d = this.konumAt(t).distanceTo(y.pts[0]); return { faz: d / .62 * Math.PI, guc, yon: (b.distanceTo(a) > 1e-4) ? yon : null };
    }
    return null;
  }
  aciAt(t) {
    let aci = this.donusler[0].aci;
    for (const d of this.donusler) { if (t < d.t) break; const hedefA = d.hedef ? this.hedefAci(d.hedef, d.t) : d.aci; aci = aci + acıFark(aci, hedefA) * ease((t - d.t) / d.sure); }
    const w = this.yuruyusAt(t); if (w && w.yon != null) aci = aci + acıFark(aci, w.yon) * w.guc;
    return aci;
  }
  hedefAci(h, t) { const p = this.konumAt(t), q = typeof h === 'string' ? this.yon.oyuncular[h].konumAt(t) : V(...h); return Math.atan2(q.x - p.x, q.z - p.z); }
  bas() { return this.P.kemik('Head').getWorldPosition(V()).add(V(0, .07, 0)); }
  guncelle(t) {
    const P = this.P;
    // konum + yön
    const p = this.konumAt(t), aci = this.aciAt(t), w = this.yuruyusAt(t);
    P.root.position.set(p.x, this.zemin + (w ? Math.abs(Math.sin(w.faz)) * .025 * w.guc : 0), p.z); P.root.rotation.y = aci;
    // poz (geçişli)
    // etkin iki poz anahtarı: önceki ve şimdiki (geçiş oranı k)
    let i = 0; while (i + 1 < this.pozlar.length && this.pozlar[i + 1].t <= t) i++;
    const cur = this.pozlar[i], prev = this.pozlar[Math.max(0, i - 1)], kk = i ? ease((t - cur.t) / Math.max(.01, cur.sure)) : 1;
    const kopya = q => ({ l: { ...q.l }, r: { ...q.r }, ...Object.fromEntries(GOVDE.map(n => [n, q[n]])) });
    let poz = kopya(cur.p); const pozA = kk < 1 ? kopya(prev.p) : null;
    const ekle = (f) => { f(poz); if (pozA) f(pozA); };
    // nefes
    ekle(q => { q.egil += Math.sin(t * 1.9 + this.tohum) * .012; q.l.asagi += Math.sin(t * 1.9 + this.tohum) * .01; q.r.asagi += Math.sin(t * 1.9 + this.tohum) * .01; });
    // yürüme döngüsü
    const bacak = { l: {}, r: {} };
    if (w) { const s = Math.sin(w.faz), g = w.guc;
      bacak.l = { ileri: s * .42 * g, diz: Math.max(0, -Math.sin(w.faz - .9)) * .7 * g + .05 * g, ayak: -s * .15 * g };
      bacak.r = { ileri: -s * .42 * g, diz: Math.max(0, Math.sin(w.faz - .9)) * .7 * g + .05 * g, ayak: s * .15 * g };
      ekle(q => { q.l.ileri += -s * .3 * g; q.r.ileri += s * .3 * g; q.kalcaDon += s * .08 * g; q.govdeDon += -s * .06 * g; q.egil += .04 * g; }); }
    poz.bacak = bacak; if (pozA) pozA.bacak = bacak;
    // konuşma: visem + baş/kaş hareketi
    let agiz = 0, yuv = 0, konusuyor = 0;
    for (const k of this.konusmalar) { const d = t - k.t; if (d < 0 || d > k.sure + .1) continue; if (k.ic) continue;
      const v = k.iz(d, k.kazanc); agiz = Math.max(agiz, v.agiz); yuv = Math.max(yuv, v.yuv * Math.min(1, v.agiz * 3)); konusuyor = Math.max(konusuyor, ease(d / .2) * ease((k.sure - d) / .2)); }
    ekle(q => { q.basX += konusuyor * (Math.sin(t * 5.3 + this.tohum) * .025 + Math.sin(t * 2.1) * .015); q.basY += konusuyor * Math.sin(t * 3.1 + this.tohum) * .03; });
    // bakış: baş + gözler hedefe
    let bak = { x: 0, y: 0 };
    { let hx = 0, hy = 0;
      for (const b of this.bakislar) { if (t < b.t) break; const k = ease((t - b.t) / b.sure);
        let nx = 0, ny = 0; if (b.hedef) { const q = this.yon.noktaAt(b.hedef, t), h = this.basTahmin(t);
          const yerel = q.clone().sub(h); const ya = acıFark(aci, Math.atan2(yerel.x, yerel.z)); nx = clamp(ya, -1.2, 1.2); ny = Math.atan2(yerel.y, Math.hypot(yerel.x, yerel.z)); }
        hx = lerp(hx, nx, k); hy = lerp(hy, ny, k); }
      ekle(q => { q.basY += clamp(hx * .7, -.7, .7); q.govdeDon += clamp(hx * .25, -.3, .3); q.basX += clamp(-hy * .6, -.35, .35); });
      bak = { x: clamp(hx * .5, -.8, .8), y: clamp(hy * .4, -.6, .6) }; }
    if (pozA) { P.poz(pozA); const A = P.anlik(); P.poz(poz); P.karistir(A, P.anlik(), kk); } else P.poz(poz);
    // ifade
    let f = {}; for (const k of this.ifadeler) { if (t < k.t) break; const e = ease((t - k.t) / k.sure); const n = {}; for (const a of new Set([...Object.keys(f), ...Object.keys(k.f)])) n[a] = lerp(f[a] || 0, k.f[a] || 0, e); f = n; }
    P.ifade({ ...f, agiz: Math.max(f.agiz || 0, agiz), yuv: Math.max(f.yuv || 0, yuv), kasY: (f.kasY || 0) + konusuyor * Math.max(0, Math.sin(t * 4.7 + this.tohum)) * .004,
      kirp: Math.max(f.kirp || 0, kirpma(t, this.tohum)), bak });
    for (const e of this.ekler) e(t);
  }
}

// ---------- yönetmen ----------
export class Yonetmen {
  constructor(scene, { W = 1920, H = 1080 } = {}) {
    Object.assign(this, { scene, W, H }); this.oyuncular = {}; this.planlar = []; this.altyazilar = []; this.sesler = []; this.olaylar = []; this.kartlar = [];
    this.kamera = new THREE.PerspectiveCamera(40, W / H, .05, 400);
  }
  async oyuncu(id, tanimYolu, ayar = {}) {
    const tanim = typeof tanimYolu === 'string' ? await (await fetch(tanimYolu)).json() : tanimYolu;
    const P = await karakterKur(tanim); this.scene.add(P.root);
    const o = new Oyuncu(this, id, P, { tohum: Object.keys(this.oyuncular).length * 1.7 + .3, ...ayar }); this.oyuncular[id] = o; return o;
  }
  noktaAt(h, t) { if (typeof h === 'string') return this.oyuncular[h].basTahmin(t); return V(...h); }
  plan(t0, t1, ayar) { this.planlar.push({ t0, t1, ...ayar }); this.planlar.sort((a, b) => a.t0 - b.t0); return t1; }
  altyazi(t0, t1, metin, { ic = false } = {}) { this.altyazilar.push({ t0, t1, metin, ic }); }
  olay(t0, t1, f) { this.olaylar.push({ t0, t1, f }); }
  kart(t0, t1, tip, veri = {}) { this.kartlar.push({ t0, t1, tip, ...veri }); }
  sure() { return Math.max(0, ...this.planlar.map(p => p.t1)); }

  kameraAt(t) {
    const pl = this.planlar.find(p => t >= p.t0 && t < p.t1) || this.planlar[this.planlar.length - 1];
    const k = ease((t - pl.t0) / (pl.t1 - pl.t0)), cam = this.kamera, el = pl.titreme ?? .006;
    const sall = V(Math.sin(t * 1.3) * el + Math.sin(t * 3.7) * el * .3, Math.cos(t * 1.7) * el * .8, 0);
    const kim = pl.kim ? this.oyuncular[pl.kim] : null, karsi = pl.karsi ? this.oyuncular[pl.karsi] : null;
    const yaklas = 1 - (pl.yaklas ?? .08) * k; // yavaş itme
    let pos, hedef, fov = pl.fov;
    const onAci = o => o.aciAt(t);
    if (pl.tip === 'yakin' || pl.tip === 'orta' || pl.tip === 'boy' || pl.tip === 'alt') {
      const h = kim.bas(), a = onAci(kim) + (pl.aci ?? .45);
      const d = (pl.uzak ?? { yakin: .95, orta: 2.0, boy: 4.2, alt: 2.2 }[pl.tip]) * yaklas;
      const yuk = { yakin: -.02, orta: -.18, boy: -.55, alt: -1.0 }[pl.tip] + (pl.yuk ?? 0);
      pos = h.clone().add(V(Math.sin(a) * d, yuk, Math.cos(a) * d));
      hedef = h.clone().add(V(0, { yakin: -.03, orta: -.2, boy: -.75, alt: -.05 }[pl.tip], 0));
      fov = fov ?? { yakin: 28, orta: 32, boy: 34, alt: 40 }[pl.tip];
      if (pl.yan) { const sag = V(Math.cos(a), 0, -Math.sin(a)); pos.addScaledVector(sag, pl.yan); hedef.addScaledVector(sag, pl.yan * .6); }
    } else if (pl.tip === 'omuz') { // karsi'nın omzunun üstünden kim'e
      const h = kim.bas(), o = karsi.bas(), yonv = h.clone().sub(o).setY(0).normalize(), sag = V(yonv.z, 0, -yonv.x).multiplyScalar(pl.taraf ?? 1);
      pos = o.clone().addScaledVector(yonv, -.75 * yaklas).addScaledVector(sag, .38).add(V(0, .02, 0));
      hedef = h.clone().addScaledVector(sag, -.05).add(V(0, -.05, 0)); fov = fov ?? 30;
    } else if (pl.tip === 'ikili') { // iki kişi yan yana, kesişme çizgisine dik
      const a = kim.bas(), b = karsi.bas(), m = a.clone().add(b).multiplyScalar(.5), d = b.clone().sub(a).setY(0), L = d.length(), dik = V(-d.z, 0, d.x).normalize().multiplyScalar(pl.taraf ?? 1);
      pos = m.clone().addScaledVector(dik, (L * 1.1 + 1.2) * yaklas).add(V(0, -.12 + (pl.yuk ?? 0), 0)); hedef = m.clone().add(V(0, -.18, 0)); fov = fov ?? 34;
    } else { // serbest: pos/hedef verilir, isteğe bağlı bitiş konumu
      pos = V(...pl.pos); hedef = V(...pl.hedef);
      if (pl.pos2) pos.lerp(V(...pl.pos2), k); if (pl.hedef2) hedef.lerp(V(...pl.hedef2), k);
      fov = fov ?? 40;
    }
    cam.fov = fov; cam.position.copy(pos.add(sall)); cam.lookAt(hedef); cam.updateProjectionMatrix();
    return pl;
  }
  guncelle(t) {
    ortak.zaman.value = t;
    for (const o of Object.values(this.oyuncular)) o.guncelle(t);
    for (const e of this.olaylar) if (t >= e.t0 && t < e.t1) e.f((t - e.t0) / (e.t1 - e.t0), t);
    this.scene.updateMatrixWorld(true);
    return this.kameraAt(t);
  }
  // ffmpeg için ASS altyazı + kartlar
  ass() {
    const W = this.W, H = this.H, z = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sn = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${sn}`; };
    const fs = Math.round(H * .046);
    let s = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n`;
    s += `Style: Konusma,Inter SemiBold,${fs},&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,${(fs * .09).toFixed(1)},${(fs * .05).toFixed(1)},2,120,120,${Math.round(H * .07)},1\n`;
    s += `Style: IcSes,Inter SemiBold,${fs},&H00E8F4FF,&H00FFFFFF,&H00301A10,&H80000000,0,1,0,0,100,100,0,0,1,${(fs * .09).toFixed(1)},${(fs * .05).toFixed(1)},2,120,120,${Math.round(H * .07)},1\n`;
    s += `Style: Rozet,Inter SemiBold,${Math.round(H * .022)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H99000000,0,0,0,0,100,100,2,0,3,${Math.round(H * .008)},0,7,${Math.round(W * .025)},0,${Math.round(H * .035)},1\n`;
    s += `Style: Marka,Inter SemiBold,${Math.round(H * .016)},&H0045C1E9,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,3,0,1,0,0,7,${Math.round(W * .025)},0,${Math.round(H * .082)},1\n`;
    s += `Style: Baslik,Inter Display Medium,${Math.round(H * .12)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,6,0,1,${Math.round(H * .004)},${Math.round(H * .006)},5,0,0,0,1\n`;
    s += `Style: Alt,Inter SemiBold,${Math.round(H * .034)},&H0045C1E9,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,8,0,1,${Math.round(H * .002)},${Math.round(H * .003)},5,0,0,0,1\n`;
    s += `\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
    for (const a of this.altyazilar) s += `Dialogue: 1,${z(a.t0)},${z(a.t1)},${a.ic ? 'IcSes' : 'Konusma'},,0,0,0,,{\\fad(120,120)}${a.metin}\n`;
    for (const k of this.kartlar) {
      if (k.tip === 'rozet') { s += `Dialogue: 2,${z(k.t0)},${z(k.t1)},Rozet,,0,0,0,,{\\fad(300,300)}${k.dizi}  |  ${k.bolum}\n`; s += `Dialogue: 2,${z(k.t0)},${z(k.t1)},Marka,,0,0,0,,{\\fad(300,300)}${k.marka}\n`; }
      if (k.tip === 'baslik') { s += `Dialogue: 3,${z(k.t0)},${z(k.t1)},Baslik,,0,0,0,,{\\fad(400,500)\\pos(${W / 2},${H * .45})}${k.dizi}\n`; s += `Dialogue: 3,${z(k.t0)},${z(k.t1)},Alt,,0,0,0,,{\\fad(400,500)\\pos(${W / 2},${H * .58})}${k.alt}\n`;
        if (k.marka) s += `Dialogue: 3,${z(k.t0)},${z(k.t1)},Alt,,0,0,0,,{\\fad(400,500)\\pos(${W / 2},${H * .66})\\fs${Math.round(H * .022)}\\c&HDDDDDD&}${k.marka}\n`; }
      if (k.tip === 'son') { s += `Dialogue: 4,${z(k.t0)},${z(k.t1)},Baslik,,0,0,0,,{\\fad(300,0)\\pos(${W / 2},${H * .7})\\fs${Math.round(H * .09)}}${k.metin}\n`; if (k.alt) s += `Dialogue: 4,${z(k.t0)},${z(k.t1)},Alt,,0,0,0,,{\\fad(500,0)\\pos(${W / 2},${H * .79})}${k.alt}\n`; }
    }
    return s;
  }
}
