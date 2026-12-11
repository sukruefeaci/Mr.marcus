// KARAKTER MOTORU
// Quaternius "Universal Base Characters" (CC0) gövdelerinden, bir JSON tanımına göre wuxia karakteri kurar.
//  - beden: erkek / kadin, boy, kilo, yaş duruşu; yüz biçimi (çene, burun, elmacık, yüz uzunluğu) ağa işlenir
//  - kıyafet: gövde ağından türetilen, iskelete bağlı kumaş kabuğu (üst, yen, pantolon, çizme),
//    3B çapraz yaka, bacaklarla bükülen etek, kuşak, pelerin, zırh, şapka/taç
//  - yüz: göz kapağı (kırpma), bakış, çene + dudak biçimleri (visem), diş, kaş
//  - saç: modeldeki saçlar aynı iskelete bağlanır; tepe topuzu / at kuyruğu eklenebilir; uzun saç rüzgârda salınır
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const B = '/ornek/wuxia/modeller/ubc/';
const gradYap = d => { const t = new THREE.DataTexture(new Uint8Array(d.flatMap(v => [v, v, v, 255])), d.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
const grad = gradYap([118, 196, 255]), gradTen = gradYap([172, 222, 255]);
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const tenMat = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradTen, ...extra });
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (...a) => new THREE.Vector3(...a);
const loader = new GLTFLoader();
const onbellek = new Map();
const gltfYukle = ad => { if (!onbellek.has(ad)) onbellek.set(ad, loader.loadAsync(B + ad)); return onbellek.get(ad); };
const resimler = new Map();
const resimYukle = ad => { if (!resimler.has(ad)) resimler.set(ad, new Promise((ok, red) => { const i = new Image(); i.onload = () => ok(i); i.onerror = red; i.src = B + ad; })); return resimler.get(ad); };

let gozDok = null;
const gozDokusu = () => gozDok || (gozDok = new THREE.TextureLoader().loadAsync(B + 'T_Eye_Brown.png').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; }));
// tüm saç malzemelerinin paylaştığı zaman (rüzgâr salınımı)
export const ortak = { zaman: { value: 0 }, ruzgar: { value: 1 } };

// ---------- beden verileri (ölçülmüş) ----------
const BEDEN = {
  erkek: { gltf: 'Superhero_Male_FullBody.gltf', doku: { acik: 'T_Superhero_Male_Ligh.png', koyu: 'T_Superhero_Male_Dark.png' },
    dudakY: 1.611, pivotY: 1.645, ceneY: 1.572, gozY: 1.699, gozZ: .066, yakaY: 1.5, bel: 1.0, bas: 1.6 },
  kadin: { gltf: 'Superhero_Female_FullBody.gltf', doku: { acik: 'T_Superhero_Female_Dark_BaseColor.png', koyu: 'T_Superhero_Female_Dark_BaseColor.png' },
    dudakY: 1.585, pivotY: 1.617, ceneY: 1.538, gozY: 1.657, gozZ: .059, yakaY: 1.452, bel: .975, bas: 1.55 },
};

// ---------- deri dokusu: açma/koyultma, yaş çizgileri ----------
async function tenDokusu(bd, ten, nok, uvAt) {
  const img = await resimYukle(bd.doku[ten.doku || 'acik']);
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d');
  g.filter = `brightness(${ten.parlak ?? (bd === BEDEN.kadin && ten.doku !== 'koyu' ? 1.45 : 1)}) saturate(${ten.doygun ?? .88})`;
  g.drawImage(img, 0, 0); g.filter = 'none';
  // yaş: alın çizgileri, burun-dudak çizgileri, göz altı (3B noktaların UV karşılığına çizilir)
  const yas = ten.yas || 0;
  if (yas > 0) {
    const cizgi = (pts, w, a) => { g.strokeStyle = `rgba(70,35,25,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
      pts.forEach((p, i) => { const [u, v] = uvAt(p); i ? g.lineTo(u * cv.width, v * cv.height) : g.moveTo(u * cv.width, v * cv.height); }); g.stroke(); };
    const gy = bd.gozY, dy = bd.dudakY;
    for (const s of [-1, 1]) {
      const yol = []; for (let i = 0; i <= 8; i++) { const t = i / 8; yol.push(V(s * lerp(.016, .036, t), lerp(gy - .028, dy - .006, t), 0)); } cizgi(yol, 5, .35 * yas);
      const ga = []; for (let i = 0; i <= 6; i++) { const t = i / 6; ga.push(V(s * lerp(.022, .046, t), gy - .016 - Math.sin(t * Math.PI) * .004, 0)); } cizgi(ga, 3, .3 * yas);
      const kaz = []; for (let i = 0; i <= 4; i++) { const t = i / 4; kaz.push(V(s * lerp(.05, .06, t), gy + lerp(.004, -.008, t), 0)); } cizgi(kaz, 3, .3 * yas);
    }
    for (let k = 0; k < 3; k++) { const yol = []; for (let i = 0; i <= 10; i++) { const t = i / 10; yol.push(V(lerp(-.035, .035, t), gy + .042 + k * .011 + Math.sin(t * Math.PI) * .003, 0)); } cizgi(yol, 3, .26 * yas); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
  // göz kapağı rengi: göz altı derisinin ortalaması
  let r = 0, gg = 0, b = 0, n = 0;
  for (const p of [V(.045, bd.dudakY + .03, 0), V(-.045, bd.dudakY + .03, 0), V(0, bd.gozY + .045, 0), V(.02, bd.gozY + .04, 0)]) {
    const [u, v] = uvAt(p), px = g.getImageData(Math.round(u * cv.width) - 4, Math.round(v * cv.height) - 4, 9, 9).data;
    for (let i = 0; i < px.length; i += 4) { r += px[i]; gg += px[i + 1]; b += px[i + 2]; n++; } }
  const renk = new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
  return { tex: t, renk };
}

// ---------- gövde noktaları ----------
function noktalar(sk) {
  const pos = sk.geometry.attributes.position, si = sk.geometry.attributes.skinIndex, sw = sk.geometry.attributes.skinWeight;
  const bones = sk.skeleton.bones, out = [];
  for (let i = 0; i < pos.count; i++) {
    let best = 0, bw = -1;
    for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
    out.push({ p: V().fromBufferAttribute(pos, i).applyMatrix4(sk.matrixWorld), kemik: bones[best].name });
  }
  return out;
}

// ---------- beden ve yüz biçimi: ağa işlenir (kıyafetten ve morflardan önce) ----------
function bedenIsle(govde, bd, o) {
  const geo = govde.geometry, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  const sk = govde.skeleton, kp = n => sk.getBoneByName(n).getWorldPosition(V()), bones = sk.bones;
  const kilo = o.kilo || 0, y = o.yuz || {};
  // gövde ekseni: y'ye göre ön/arka orta
  const zc = new Map(); for (let i = 0; i < pos.count; i++) { const v = V().fromBufferAttribute(pos, i); const k = Math.round(v.y * 50);
    if (Math.abs(v.x) < .02) { const e = zc.get(k) || [9, -9]; e[0] = Math.min(e[0], v.z); e[1] = Math.max(e[1], v.z); zc.set(k, e); } }
  const eksenZ = yy => { const e = zc.get(Math.round(yy * 50)); return e ? (e[0] + e[1]) / 2 : -.02; };
  const seg = {};
  for (const s of ['l', 'r']) { seg['upperarm_' + s] = [kp('upperarm_' + s), kp('lowerarm_' + s)]; seg['lowerarm_' + s] = [kp('lowerarm_' + s), kp('hand_' + s)];
    seg['thigh_' + s] = [kp('thigh_' + s), kp('calf_' + s)]; seg['calf_' + s] = [kp('calf_' + s), kp('foot_' + s)]; }
  const v = V(), d = V(), ab = V(), q = V();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); d.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k); if (w <= 0) continue; const ad = bones[si.getComponent(i, k)].name;
      if (kilo && /^(pelvis|spine_0[123]|clavicle_[lr])$/.test(ad)) {
        const z0 = eksenZ(v.y), gobek = kilo > 0 && v.z > z0 ? kilo * .045 * ss(.93, 1.05, v.y) * (1 - ss(1.2, 1.32, v.y)) * Math.max(0, (v.z - z0) / .12) : 0;
        const ust = 1 - ss(1.33, 1.5, v.y) * .5;
        d.x += w * v.x * kilo * .11 * ust; d.z += w * ((v.z - z0) * kilo * .12 * ust + gobek);
      } else if (kilo && seg[ad]) {
        const [a, b] = seg[ad]; ab.copy(b).sub(a); const t = Math.max(0, Math.min(1, q.copy(v).sub(a).dot(ab) / ab.lengthSq()));
        q.copy(a).addScaledVector(ab, t); d.addScaledVector(q.sub(v).negate(), w * kilo * (ad.startsWith('thigh') ? .14 : .1));
      } else if (kilo && ad === 'neck_01') { d.x += w * v.x * kilo * .08; d.z += w * (v.z + .03) * kilo * .08; }
    }
    // yüz (baş kemiği bölgesi)
    let wb = 0; for (let k = 0; k < 4; k++) if (/^(Head|neck_01)$/.test(bones[si.getComponent(i, k)].name)) wb += sw.getComponent(i, k);
    if (wb > 0 && v.y > bd.ceneY - .06) {
      const ax = Math.abs(v.x), alt = 1 - ss(bd.dudakY - .005, bd.gozY - .02, v.y), on = ss(-.03, .04, v.z);
      if (y.cene) d.x += v.x * y.cene * .14 * alt * ss(bd.ceneY - .05, bd.ceneY, v.y);
      if (y.uzun) d.y -= y.uzun * .012 * (1 - ss(bd.ceneY - .01, bd.dudakY + .01, v.y)) * ss(bd.ceneY - .06, bd.ceneY - .02, v.y);
      if (y.burun) { const w = (1 - ss(.012, .028, ax)) * ss(.07, .095, v.z) * ss(bd.dudakY + .008, bd.dudakY + .02, v.y) * (1 - ss(bd.gozY - .012, bd.gozY, v.y));
        d.z += w * y.burun * .009; d.x += w * v.x * y.burun * .25; }
      if (y.elmacik) { const w = ss(.025, .045, ax) * (1 - ss(.055, .07, ax)) * (1 - ss(.012, .02, Math.abs(v.y - (bd.gozY - .032)))) * on;
        d.x += w * Math.sign(v.x) * y.elmacik * .004; d.z += w * y.elmacik * .003; }
      if (y.genis) d.x += v.x * y.genis * .07 * (1 - ss(bd.gozY + .02, bd.gozY + .06, v.y));
      if (y.dudak) { const w = (1 - ss(.012, .03, ax)) * (1 - ss(.004, .012, Math.abs(v.y - bd.dudakY))) * ss(.07, .085, v.z); d.z += w * y.dudak * .003; }
    }
    if (d.lengthSq()) pos.setXYZ(i, v.x + d.x, v.y + d.y, v.z + d.z);
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
}

// ---------- kumaş dokusu ----------
function kumasDokusu(o) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
  const yA = .8, yB = 1.6, vy = y => (1 - (y - yA) / (yB - yA)) * 1024, ux = a => 1024 * (.04 + .96 * (.5 + a));
  g.fillStyle = o.renk; g.fillRect(0, 0, 1024, 1024);
  // dokuma: ince yatay/dikey lifler (yakında kumaş hissi)
  // kumaş kırışıkları: bel altında dökülen, göğüste yumuşak çekme çizgileri
  g.lineCap = 'round'; g.strokeStyle = o.kivrimRenk;
  for (let i = 0; i < 70; i++) { const x = 40 + (i * 131) % 984, y0 = vy(o.bel + .2 + (i % 5) * .04); g.lineWidth = 2 + (i % 3);
    g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 14, (y0 + 1024) / 2, x + ((i * 37) % 26 - 13), 1024); g.stroke(); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { g.lineWidth = 3; g.beginPath(); const x0 = ux(s * (.2 + k * .02)), y0 = vy(o.yakaY - .05 - k * .03);
    g.moveTo(x0, y0); g.quadraticCurveTo(ux(s * .1), vy(o.bel + .12 + k * .03), ux(s * .02 * k), vy(o.bel + .05)); g.stroke(); }
  // yen şeridi (u<0.03): omuzdan bileğe; dirsekte kırışık, bilekte kenar bandı
  g.fillStyle = o.renk; g.fillRect(0, 0, 32, 1024);
  g.strokeStyle = o.kivrimRenk; for (let k = 0; k < 6; k++) { g.lineWidth = 3; const yy = 1024 * (.42 + k * .035); g.beginPath(); g.moveTo(0, yy); g.lineTo(32, yy + 8); g.stroke(); }
  if (o.yenBant) { g.fillStyle = o.yenBant; g.fillRect(0, 1024 * .9, 32, 1024 * .1); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 1024 * .9, 32, 4); }
  // iç giysi üçgeni (yakanın arasında görünen)
  if (o.icGiysi) { g.fillStyle = o.icGiysi; g.beginPath(); g.moveTo(ux(-.075), vy(1.62)); g.lineTo(ux(.075), vy(1.62)); g.lineTo(ux(-.005), vy(lerp(o.yakaY, o.bel, .45))); g.fill(); }
  if (o.nakis) { g.strokeStyle = o.nakis; g.lineWidth = 5;
    for (const s of [-1, 1]) { const cx = ux(s * .17), cy = vy(o.yakaY - .16); g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(cx, cy, 18, Math.PI, Math.PI * 2.6); g.stroke();
      g.beginPath(); g.moveTo(cx - 40, cy + 44); g.bezierCurveTo(cx - 10, cy + 30, cx + 10, cy + 62, cx + 42, cy + 46); g.stroke(); } }
  if (o.desen === 'cizgili') { g.globalAlpha = .18; g.fillStyle = '#000'; for (let x = 40; x < 1024; x += 48) g.fillRect(x, 0, 6, 1024); g.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}
function duzDoku(renk, kivrim, bant) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = renk; g.fillRect(0, 0, 256, 256); g.strokeStyle = kivrim; g.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const x = (i * 59) % 256; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (i % 5 - 2) * 4, 256); g.stroke(); }
  if (bant) { g.fillStyle = bant; g.fillRect(0, 256 * .9, 256, 256 * .1); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- kumaş kabuğu ----------
// Gövde ağının kıyafet altında kalan üçgenleri kopyalanır, yumuşatılmış normaller boyunca dışa itilir ve aynı iskelete bağlanır.
// Alttaki deri üçgenleri silinir. Bölgeler: 1 üst gövde, 2 kol (yen), 3 bacak (pantolon), 4 çizme.
function kumasKabugu(govde, nok, o) {
  const geo = govde.geometry, pos = geo.attributes.position, nrm = geo.attributes.normal, idx = geo.index.array;
  const sk = govde.skeleton, kp = n => sk.getBoneByName(n).getWorldPosition(V());
  const seg = {};
  for (const s of ['l', 'r']) { seg['upperarm_' + s] = [kp('upperarm_' + s), kp('lowerarm_' + s)]; seg['lowerarm_' + s] = [kp('lowerarm_' + s), kp('hand_' + s)];
    seg['thigh_' + s] = [kp('thigh_' + s), kp('calf_' + s)]; seg['calf_' + s] = [kp('calf_' + s), kp('foot_' + s)]; }
  const anahtar = p => `${Math.round(p.x * 3000)},${Math.round(p.y * 3000)},${Math.round(p.z * 3000)}`, nTop = new Map();
  for (let i = 0; i < pos.count; i++) { const n = V().fromBufferAttribute(nrm, i).normalize(); const k = anahtar(nok[i].p); nTop.set(k, (nTop.get(k) || V()).add(n)); }
  const nYum = nok.map(n => nTop.get(anahtar(n.p)).clone().normalize());
  const kolBoy = o.kolBoy ?? 1, cizmeBoy = o.cizme ? (o.cizmeBoy ?? .45) : -1;
  const bolge = new Uint8Array(pos.count), tt = new Float32Array(pos.count), ab = V();
  nok.forEach((n, i) => {
    const k = n.kemik;
    // yaka çizgisi: önde yakaY, ensede 5 cm yukarıda
    const yakaH = o.yakaY + .006 + .05 * (1 - Math.cos(Math.atan2(n.p.x, n.p.z + .02))) / 2;
    if (/^(pelvis|spine_0[123]|clavicle_[lr])$/.test(k)) { if (n.p.y < yakaH) bolge[i] = 1; }
    else if (k === 'neck_01' && n.p.y < yakaH && (Math.abs(Math.atan2(n.p.x, n.p.z + .02)) > .45 || Math.hypot(n.p.x, n.p.z + .02) > .055)) bolge[i] = 1;
    else if (/^(foot|ball)_/.test(k)) { if (o.cizme) bolge[i] = 4; }
    else if (seg[k]) {
      const [a, b] = seg[k]; ab.copy(b).sub(a); const t = Math.max(0, Math.min(1, n.p.clone().sub(a).dot(ab) / ab.lengthSq()));
      if (k.startsWith('upperarm')) { tt[i] = t * .5; if (tt[i] < kolBoy) bolge[i] = 2; }
      else if (k.startsWith('lowerarm')) { tt[i] = .5 + t * .5; if (t < .96 && tt[i] < kolBoy) bolge[i] = 2; }
      else if (k.startsWith('thigh')) { tt[i] = t * .5; if (o.pantolon) bolge[i] = 3; else if (n.p.y > o.bel - .08) bolge[i] = 1; else if (o.etekAlt != null && n.p.y > o.etekAlt + .12) bolge[i] = 9; }
      else { tt[i] = .5 + t * .5; if (t > 1 - cizmeBoy) bolge[i] = 4; else if (o.pantolon && t < .9) bolge[i] = 3; }
    }
  });
  const kabukP = i => {
    const n = nYum[i], p = nok[i].p, b = bolge[i], t = tt[i];
    let off = o.kalin;
    if (b === 2) off = o.kolKalin + o.yenGen * Math.pow(Math.max(0, (t - .45) / .55), 1.6);
    if (b === 3) off = .016 + o.pacaBol * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (o.cizme ? 1 - .5 * ss(.62, .78, t) : 1);
    if (b === 4) off = .009 + (p.y < .025 ? .004 : 0);
    if (b === 1 && p.y < o.bel + .05) off += .006;
    return p.clone().addScaledVector(n, off);
  };
  const uvOf = i => {
    const p = nok[i].p, b = bolge[i];
    if (b === 2) return [.012, 1 - tt[i] * .999];
    if (b === 3 || b === 4) return [(Math.atan2(p.x, p.z) / Math.PI + 1) / 2, p.y];
    const a = Math.atan2(p.x, p.z + .02) / (Math.PI * 2);
    return [.04 + .96 * (.5 + a), (p.y - .8) / .8];
  };
  const yeni = () => ({ P: [], N: [], UV: [], SI: [], SW: [], kaynak: [] });
  const parca = { 1: yeni(), 3: yeni(), 4: yeni() };
  const kalan = [], si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  for (let f = 0; f < idx.length; f += 3) {
    const a = idx[f], b = idx[f + 1], c = idx[f + 2], bs = [bolge[a], bolge[b], bolge[c]];
    if (!(bs[0] && bs[1] && bs[2])) { kalan.push(a, b, c); continue; }
    if (bs.includes(9)) continue; // gizli (etek altında)
    const hedef = bs.includes(4) ? parca[4] : bs.includes(1) || bs.includes(2) ? parca[1] : parca[3];
    const uvs = [a, b, c].map(uvOf);
    const us = uvs.map(u => u[0]); if (Math.max(...us) - Math.min(...us) > .5) uvs.forEach(u => { if (u[0] < .5) u[0] += hedef === parca[1] ? .96 : 1; });
    [a, b, c].forEach((i, j) => {
      const p = kabukP(i), n = nYum[i];
      hedef.P.push(p.x, p.y, p.z); hedef.N.push(n.x, n.y, n.z); hedef.UV.push(uvs[j][0], uvs[j][1]); hedef.kaynak.push(i);
      for (let k = 0; k < 4; k++) { hedef.SI.push(si.getComponent(i, k)); hedef.SW.push(sw.getComponent(i, k)); }
    });
  }
  geo.setIndex(kalan);
  // kumaş yüzeyini yumuşat: kas ve kemik çıkıntıları kumaşın altından görünmesin (kenarlar sabit, deriye gömülmez)
  for (const d of Object.values(parca)) yumusat(d, d === parca[4] ? 1 : 8, nok, nYum, anahtar);
  // boyun ağzı: kabuğun boyundaki kenar noktalarını yumuşak bir eğriye oturt (tırtıklı kenar kalmasın)
  const ust = parca[1], kenar = new Map();
  { const sayac = new Map(), ka = (i, j) => { const A = anahtar(V(ust.P[i * 3], ust.P[i * 3 + 1], ust.P[i * 3 + 2])), Bk = anahtar(V(ust.P[j * 3], ust.P[j * 3 + 1], ust.P[j * 3 + 2])); return A < Bk ? A + '|' + Bk : Bk + '|' + A; };
    for (let f = 0; f < ust.P.length / 3; f += 3) for (const [i, j] of [[f, f + 1], [f + 1, f + 2], [f + 2, f]]) { const k = ka(i, j); sayac.set(k, (sayac.get(k) || 0) + 1); }
    for (let i = 0; i < ust.P.length / 3; i++) {
      const y = ust.P[i * 3 + 1]; if (y < o.yakaY - .09 || Math.abs(ust.P[i * 3]) > .16) continue;
      kenar.set(i, true);
    }
    // yalnızca gerçek kenar üzerindekiler
    const kenarAnahtar = new Set(); for (const [k, c] of sayac) if (c === 1) k.split('|').forEach(x => kenarAnahtar.add(x));
    for (const i of [...kenar.keys()]) if (!kenarAnahtar.has(anahtar(V(ust.P[i * 3], ust.P[i * 3 + 1], ust.P[i * 3 + 2])))) kenar.delete(i);
  }
  const BIN = 48, egri = Array.from({ length: BIN }, () => ({ y: 0, r: 0, n: 0 }));
  const aci = (x, z) => Math.atan2(x, z + .02), bin = a => ((Math.floor((a / (Math.PI * 2) + .5) * BIN) % BIN) + BIN) % BIN;
  for (const i of kenar.keys()) { const x = ust.P[i * 3], y = ust.P[i * 3 + 1], z = ust.P[i * 3 + 2], e = egri[bin(aci(x, z))]; e.y += y; e.r += Math.hypot(x, z + .02); e.n++; }
  egri.forEach(e => { if (e.n) { e.y /= e.n; e.r /= e.n; } });
  for (let j = 0; j < BIN; j++) if (!egri[j].n) { for (let d = 1; d < BIN; d++) { const e = egri[(j + d) % BIN].n ? egri[(j + d) % BIN] : egri[(j - d + BIN) % BIN]; if (e.n) { egri[j] = { y: e.y, r: e.r, n: 0 }; break; } } }
  const yum = egri.map((_, j) => { let y = 0, r = 0, w = 0; for (let d = -3; d <= 3; d++) { const e = egri[(j + d + BIN) % BIN], k = 4 - Math.abs(d); y += e.y * k; r += e.r * k; w += k; } return { y: y / w, r: r / w }; });

  const egriAt = a => { const f = (a / (Math.PI * 2) + .5) * BIN - .5, j0 = Math.floor(f), t = f - j0, A = yum[((j0 % BIN) + BIN) % BIN], Bq = yum[(((j0 + 1) % BIN) + BIN) % BIN]; return { y: lerp(A.y, Bq.y, t), r: lerp(A.r, Bq.r, t) }; };
  for (const i of kenar.keys()) { const x = ust.P[i * 3], z = ust.P[i * 3 + 2], a = aci(x, z), e = egriAt(a);
    ust.P[i * 3] = Math.sin(a) * e.r; ust.P[i * 3 + 1] = e.y; ust.P[i * 3 + 2] = Math.cos(a) * e.r - .02; }

  const yap = (d, mat) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(d.UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(d.SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(d.SW, 4));
    const m = new THREE.SkinnedMesh(g, mat); m.bind(govde.skeleton, govde.bindMatrix);
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; govde.parent.add(m); return m;
  };
  yap(ust, toon('#ffffff', { map: kumasDokusu(o) }));
  if (parca[3].P.length) yap(parca[3], toon('#ffffff', { map: duzDoku(o.pantolon, 'rgba(0,0,0,.18)') }));
  if (parca[4].P.length) yap(parca[4], toon(o.cizme));
  return { egriAt, ust };
}

function yumusat(d, tur, nok, nYum, anahtar) {
  const n = d.P.length / 3; if (!n) return;
  const id = new Map(), ki = new Int32Array(n); let u = 0;
  for (let i = 0; i < n; i++) { const k = anahtar(V(d.P[i * 3], d.P[i * 3 + 1], d.P[i * 3 + 2])); if (!id.has(k)) id.set(k, u++); ki[i] = id.get(k); }
  const P = new Float32Array(u * 3), kom = Array.from({ length: u }, () => new Set()), kenarSay = new Map(), src = new Int32Array(u);
  for (let i = 0; i < n; i++) { P.set([d.P[i * 3], d.P[i * 3 + 1], d.P[i * 3 + 2]], ki[i] * 3); src[ki[i]] = d.kaynak[i]; }
  for (let f = 0; f < n; f += 3) for (const [a, b] of [[f, f + 1], [f + 1, f + 2], [f + 2, f]]) { const A = ki[a], Bq = ki[b]; kom[A].add(Bq); kom[Bq].add(A);
    const k = A < Bq ? A + ',' + Bq : Bq + ',' + A; kenarSay.set(k, (kenarSay.get(k) || 0) + 1); }
  const sabit = new Uint8Array(u); for (const [k, c] of kenarSay) if (c === 1) k.split(',').forEach(x => sabit[+x] = 1);
  const Q = new Float32Array(u * 3);
  for (let t = 0; t < tur; t++) {
    for (let i = 0; i < u; i++) {
      if (sabit[i] || !kom[i].size) { Q.set(P.subarray(i * 3, i * 3 + 3), i * 3); continue; }
      let x = 0, y = 0, z = 0; for (const j of kom[i]) { x += P[j * 3]; y += P[j * 3 + 1]; z += P[j * 3 + 2]; } const m = kom[i].size;
      Q[i * 3] = lerp(P[i * 3], x / m, .6); Q[i * 3 + 1] = lerp(P[i * 3 + 1], y / m, .6); Q[i * 3 + 2] = lerp(P[i * 3 + 2], z / m, .6);
    }
    // deriye gömülmesin: dinlenme pozundaki deri noktasından normal boyunca en az 6 mm dışarıda
    for (let i = 0; i < u; i++) { const b = nok[src[i]].p, nn = nYum[src[i]]; const dd = (Q[i * 3] - b.x) * nn.x + (Q[i * 3 + 1] - b.y) * nn.y + (Q[i * 3 + 2] - b.z) * nn.z;
      if (dd < .006) { Q[i * 3] += nn.x * (.006 - dd); Q[i * 3 + 1] += nn.y * (.006 - dd); Q[i * 3 + 2] += nn.z * (.006 - dd); } }
    P.set(Q);
  }
  for (let i = 0; i < n; i++) { d.P[i * 3] = P[ki[i] * 3]; d.P[i * 3 + 1] = P[ki[i] * 3 + 1]; d.P[i * 3 + 2] = P[ki[i] * 3 + 2]; }
  // normalleri yeniden hesapla (yumuşak, konum paylaşımlı)
  const NN = new Float32Array(u * 3), a = V(), b = V(), c = V();
  for (let f = 0; f < n; f += 3) { a.fromArray(P, ki[f] * 3); b.fromArray(P, ki[f + 1] * 3); c.fromArray(P, ki[f + 2] * 3); const fn = V().crossVectors(b.clone().sub(a), c.clone().sub(a));
    for (const j of [f, f + 1, f + 2]) { NN[ki[j] * 3] += fn.x; NN[ki[j] * 3 + 1] += fn.y; NN[ki[j] * 3 + 2] += fn.z; } }
  for (let i = 0; i < n; i++) { const v = V(NN[ki[i] * 3], NN[ki[i] * 3 + 1], NN[ki[i] * 3 + 2]).normalize(); d.N[i * 3] = v.x; d.N[i * 3 + 1] = v.y; d.N[i * 3 + 2] = v.z; }
}

// ---------- yüzey ızgarası (yaka şeridini göğse oturtmak için) ----------
function yuzeyIzgara(ust, o) {
  const NA = 160, Y0 = o.bel - .1, Y1 = o.yakaY + .12, DY = .006, NY = Math.ceil((Y1 - Y0) / DY);
  const R = new Float32Array(NA * NY), K = new Int32Array(NA * NY).fill(-1);
  for (let i = 0; i < ust.P.length / 3; i++) {
    const x = ust.P[i * 3], y = ust.P[i * 3 + 1], z = ust.P[i * 3 + 2]; if (y < Y0 || y >= Y1 || ust.UV[i * 2] < .035) continue; // yenler hariç
    const a = Math.atan2(x, z + .02) / (Math.PI * 2) + .5, ia = Math.min(NA - 1, Math.floor(a * NA)), iy = Math.floor((y - Y0) / DY), r = Math.hypot(x, z + .02), c = iy * NA + ia;
    if (r > R[c]) { R[c] = r; K[c] = i; }
  }
  const at = (a, y) => { // a: -0.5..0.5 (sarılır)
    const fa = ((a + .5) % 1 + 1) % 1 * NA, iy = Math.max(0, Math.min(NY - 1, Math.round((y - Y0) / DY)));
    for (let d = 0; d < 12; d++) for (const s of [0, 1, -1]) for (const dy of [0, 1, -1]) {
      const ia = ((Math.round(fa) + s * d) % NA + NA) % NA, yy = Math.max(0, Math.min(NY - 1, iy + dy * Math.ceil(d / 2))), c = yy * NA + ia;
      if (K[c] >= 0) return { r: R[c], k: K[c] };
    }
    return { r: .12, k: 0 };
  };
  return at;
}

// ---------- 3B çapraz yaka (jiaoling) ----------
function yakaYap(govde, ust, egriAt, o, nok) {
  const at = yuzeyIzgara(ust, o), TAU = Math.PI * 2;
  // boyun yarıçapı (açı, yükseklik)
  const boyunNok = nok.filter(n => /^(neck_01|Head)$/.test(n.kemik) && n.p.y > o.yakaY - .06 && n.p.y < o.yakaY + .12);
  const boyunYar = (a, y) => { let r = 0, w = 0; for (const n of boyunNok) { if (Math.abs(n.p.y - y) > .012) continue; const aa = Math.atan2(n.p.x, n.p.z + .02) / TAU; let d = Math.abs(aa - a) % 1; d = Math.min(d, 1 - d); if (d > .04) continue; const k = 1 - d / .04; r += Math.hypot(n.p.x, n.p.z + .02) * k; w += k; } return w ? r / w : .06; };
  const nokta = (a, y, kalk) => { const s = at(a, y), r = s.r + kalk; return { p: V(Math.sin(a * TAU) * r, y, Math.cos(a * TAU) * r - .02), k: s.k }; };
  const boyunY = a => egriAt(a * TAU).y, boyunR = a => egriAt(a * TAU).r;
  const W = o.yakaGen ?? .042, bel = o.bel + .03;
  // yol: (a, y, tip) — tip 0: göğse yatan, 1: boyunda dik duran
  const yol = [];
  const ekle = (a, y, tip) => yol.push({ a, y, tip });
  // alttaki yaka: göğüs ortasından boynun sol (giyen kişinin sağı, x<0) yanına
  const ic = lerp(o.yakaY, bel, .5);
  for (let i = 0; i <= 10; i++) { const t = i / 10; ekle(lerp(.005, -.07, t), lerp(ic, boyunY(-.07) - .01, Math.pow(t, .9)), ss(.7, 1, t)); }
  // boynun arkasından dolaşan dik yaka
  for (let i = 1; i <= 24; i++) { const t = i / 24, a = lerp(-.07, -.93, t); ekle(a, boyunY(a) + .004 + Math.sin(t * Math.PI) * .006, 1); }
  // üstteki yaka: boynun sağından (x>0) çapraz inerek bele
  for (let i = 1; i <= 16; i++) { const t = i / 16; ekle(lerp(-.93, -1.085, Math.pow(t, 1.1)), lerp(boyunY(.07) - .01, bel, Math.pow(t, .95)), ss(.3, 0, t)); }
  const P = [], N = [], UV = [], I = [], SI = [], SW = [], si = govde.geometry.attributes.skinIndex, sw = govde.geometry.attributes.skinWeight;
  const merkez = []; let uz = 0;
  yol.forEach((q, i) => {
    let c, k;
    if (q.tip > 0) { const r = lerp(at(q.a, q.y).r, boyunR(q.a) + .004, q.tip), a = q.a * TAU; c = V(Math.sin(a) * (r + .006), q.y, Math.cos(a) * (r + .006) - .02); k = at(q.a, q.y - .01).k;
      // huni: alt kenar kabuk kenarında, üst kenar boyna yakın
      const ey = boyunY(q.a), er = boyunR(q.a) + .007, gen = ss(.105, .15, er), ty = ey + lerp(.03, .006, gen), tr = Math.min(er, Math.max(boyunYar(q.a, ty) + .009, er - lerp(.022, .03, gen)));
      q.huni = [V(Math.sin(a) * (er + gen * .004), ey - lerp(.008, .016, gen), Math.cos(a) * (er + gen * .004) - .02), V(Math.sin(a) * tr, ty, Math.cos(a) * tr - .02)]; }
    else { const n = nokta(q.a, q.y, .006); c = n.p; k = n.k; }
    if (i) uz += c.distanceTo(merkez[i - 1].c); merkez.push({ c, k, tip: q.tip, a: q.a, uz, huni: q.huni });
  });
  const kat = [[0, .0], [1, .0]], dis = .007;
  merkez.forEach((m, i) => {
    const on = merkez[Math.max(0, i - 1)].c, son = merkez[Math.min(merkez.length - 1, i + 1)].c, T = son.clone().sub(on).normalize();
    const rad = V(Math.sin(m.a * TAU), 0, Math.cos(m.a * TAU));
    let Bv = V().crossVectors(T, rad).normalize(); if (Bv.y < 0 && m.tip > .5) Bv.negate();
    if (m.tip > 0) Bv.lerp(V(0, 1, 0).addScaledVector(rad, -.3).normalize(), m.tip).normalize();
    const kenarlar = [];
    for (const s of (m.tip > .5 ? [-.4, .5] : [-.35, .65])) { // şerit boyun kenarını örter: biraz aşağı, çoğu yukarı/dışa
      let p = m.c.clone().addScaledVector(Bv, s * W);
      if (m.tip < 1) { const a = Math.atan2(p.x, p.z + .02) / TAU, r = at(a, p.y).r + .006; const pr = V(Math.sin(a * TAU) * r, p.y, Math.cos(a * TAU) * r - .02); p.lerp(pr, 1 - m.tip); }
      kenarlar.push(p);
    }
    if (m.huni) { kenarlar[0].lerp(m.huni[0], m.tip); kenarlar[1].lerp(m.huni[1], m.tip); }
    const nr = rad.clone();
    for (const [j, p] of kenarlar.entries()) {
      for (const lift of [0, dis]) { const q = p.clone().addScaledVector(nr, lift); P.push(q.x, q.y, q.z); N.push(nr.x, nr.y, nr.z); UV.push(m.uz * 4, j); }
    }
  });
  // SI/SW sırası: her merkez için 4 tepe (kenar0 alt, kenar0 üst, kenar1 alt, kenar1 üst)
  const SI2 = [], SW2 = [];
  for (let m = 0; m < merkez.length; m++) { const kk = ust.kaynak[merkez[m].k]; for (let v = 0; v < 4; v++) for (let k = 0; k < 4; k++) { SI2.push(si.getComponent(kk, k)); SW2.push(sw.getComponent(kk, k)); } }
  for (let i = 0; i < merkez.length - 1; i++) {
    const a = i * 4, b = a + 4;
    I.push(a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); // üst yüz
    I.push(a, a + 1, b, a + 1, b + 1, b); I.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3); // yan duvarlar
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI2, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW2, 4));
  g.setIndex(I); g.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = o.yaka; c.fillRect(0, 0, 8, 64); if (o.yakaKenar) { c.fillStyle = o.yakaKenar; c.fillRect(0, 0, 8, 7); c.fillRect(0, 57, 8, 7); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.SkinnedMesh(g, toon('#ffffff', { map: tex, side: THREE.DoubleSide })); m.bind(govde.skeleton, govde.bindMatrix);
  m.frustumCulled = false; m.castShadow = true; govde.parent.add(m);
}

// ---------- etek (kalça ve bacaklarla bükülür), kuşak ----------
function etekVeKusak(govde, nok, o, kok) {
  const sk = govde.skeleton, idx = n => sk.bones.indexOf(sk.getBoneByName(n));
  const kesit = (y, tol, f) => { let mx = 0, z0 = 1, z1 = -1; for (const n of nok) { if (Math.abs(n.p.y - y) > tol || !f(n)) continue; mx = Math.max(mx, Math.abs(n.p.x)); z0 = Math.min(z0, n.p.z); z1 = Math.max(z1, n.p.z); } return { rx: mx, rz: (z1 - z0) / 2, zc: (z0 + z1) / 2 }; };
  const kalcaK = n => /^(pelvis|spine_01|thigh_[lr])$/.test(n.kemik);
  const ust = kesit(o.bel, .03, kalcaK);
  if (o.etekAlt != null) {
    const N = 36, SEG = 80, y0 = o.bel + .03, y1 = o.etekAlt, P = [], UV = [], I = [], SI = [], SW = [];
    const pel = idx('pelvis'), tl = idx('thigh_l'), tr = idx('thigh_r'), cl = idx('calf_l'), cr = idx('calf_r');
    const dizY = sk.getBoneByName('calf_l').getWorldPosition(V()).y;
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = lerp(y0, y1, t);
      const k = kesit(Math.max(y, .55), .03, n => kalcaK(n) || /^(calf)/.test(n.kemik));
      const rx = Math.max(ust.rx + o.kalin + .02, k.rx + .03) + o.etekAcil * Math.pow(t, 1.3), rz = Math.max(ust.rz + o.kalin + .02, k.rz + .03) + o.etekAcil * .8 * Math.pow(t, 1.3);
      for (let j = 0; j <= SEG; j++) {
        const a = Math.PI + j / SEG * Math.PI * 2, dal = 1 + (o.kivrim * Math.min(1, t * 2.5)) * (Math.sin(a * 11) * .6 + Math.sin(a * 6 + 2) * .4);
        const x = Math.sin(a) * rx * dal, z = ust.zc + Math.cos(a) * rz * dal;
        P.push(x, y, z); UV.push(j / SEG, 1 - t);
        // ağırlık: kalçadan aşağı inildikçe bacağa; yan/ön-arka orta çizgide iki bacak arasında paylaşılır
        const yan = Math.max(-1, Math.min(1, x / (rx * .55))), sol = (1 + yan) / 2, sag = 1 - sol;
        const bacak = ss(o.bel + .03, o.bel - .18, y) * (o.etekBacak ?? .8), diz = ss(dizY + .05, dizY - .15, y) * .35 * bacak;
        SI.push(pel, tl, tr, sol > .5 ? cl : cr); SW.push(1 - bacak, (bacak - diz) * sol, (bacak - diz) * sag, diz);
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    g.setIndex(I); g.computeVertexNormals();
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    c.fillStyle = o.etekRenk || o.renk; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) { const x = (i * 173) % 1024; c.strokeStyle = o.kivrimRenk; c.lineWidth = 2 + i % 3; c.beginPath(); c.moveTo(x, 40); c.lineTo(x + (i % 7 - 3) * 3, 512); c.stroke(); }
    if (o.etekBant) { c.fillStyle = o.etekBant; c.fillRect(0, 512 - 44, 1024, 44); c.fillStyle = o.yakaKenar || 'rgba(0,0,0,.2)'; c.fillRect(0, 512 - 48, 1024, 5); }
    if (!o.etekKapali) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(560, 0); c.lineTo(575, 512); c.stroke();
      if (o.yaka) { c.fillStyle = o.yaka; c.fillRect(566, 0, 26, 512); if (o.yakaKenar) { c.fillStyle = o.yakaKenar; c.fillRect(566, 0, 4, 512); c.fillRect(588, 0, 4, 512); } } }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const etek = new THREE.SkinnedMesh(g, toon('#ffffff', { map: tex, side: THREE.DoubleSide })); etek.bind(sk, govde.bindMatrix);
    etek.frustumCulled = false; etek.castShadow = etek.receiveShadow = true; govde.parent.add(etek);
  }
  const bagla = (m, kemik) => { m.castShadow = true; kok.add(m); m.updateMatrixWorld(true); sk.getBoneByName(kemik).attach(m); return m; };
  // kuşak + düğüm + sarkan uçlar
  if (o.kusak) {
    const ku = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.03, o.kusakGen ?? .11, 48, 1, true), toon(o.kusak, { side: THREE.DoubleSide }));
    ku.scale.set(ust.rx + o.kalin + .03, 1, ust.rz + o.kalin + .03); ku.position.set(0, o.bel + .02, ust.zc); bagla(ku, 'spine_01');
    const dugum = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), toon(o.toka || o.kusak)); dugum.scale.set(1.3, 1, .6);
    dugum.position.set(.05, o.bel + .02, ust.zc + ust.rz + o.kalin + .035); bagla(dugum, 'spine_01');
    for (const s of [-1, 1]) { const uc = new THREE.Mesh(new THREE.BoxGeometry(.035, .2, .012), toon(o.kusak)); uc.position.set(.05 + s * .022, o.bel - .09, ust.zc + ust.rz + o.kalin + .035); uc.rotation.z = s * .12; bagla(uc, 'pelvis'); }
  }
  return { ust, bagla };
}

// ---------- pelerin, zırh, şapka ----------
function aksesuar(govde, nok, o, kok, bagla) {
  const sk = govde.skeleton;
  if (o.pelerin) { // omuzlardan sırta dökülen, kalça/bacaklarla bükülen pelerin
    const p = o.pelerin, N = 30, SEG = 40, P = [], UV = [], I = [], SI = [], SW = [];
    const s3 = sk.bones.indexOf(sk.getBoneByName('spine_03')), s1 = sk.bones.indexOf(sk.getBoneByName('spine_01')), pel = sk.bones.indexOf(sk.getBoneByName('pelvis'));
    const omuzY = o.yakaY - .02, altY = p.alt ?? .35;
    const sirt = y => { let zmin = 1, xmax = 0; for (const n of nok) if (Math.abs(n.p.y - y) < .02 && /^(spine|pelvis|clavicle|thigh)/.test(n.kemik)) { zmin = Math.min(zmin, n.p.z); xmax = Math.max(xmax, Math.abs(n.p.x)); } return { z: zmin, x: xmax }; };
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = lerp(omuzY, altY, t), s = sirt(Math.max(y, .6)), gen = Math.max(.17, s.x + .05) + t * .12;
      for (let j = 0; j <= SEG; j++) {
        const u = j / SEG * 2 - 1, ac = u * Math.PI * .5 * (1 - t * .1);
        const kivrim = Math.sin(u * 9 + 1) * .012 * ss(0, .3, t);
        P.push(Math.sin(ac) * gen, y, s.z - .025 - Math.cos(ac) * .06 * (1 + t) + Math.abs(Math.sin(ac)) * .08 - .05 * t + kivrim); UV.push(j / SEG, 1 - t);
        const wb = ss(1.25, 1.0, y);
        SI.push(s3, s1, pel, 0); SW.push(1 - wb, wb * .5, wb * .5, 0);
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.SkinnedMesh(g, toon('#ffffff', { map: duzDoku(p.renk, 'rgba(0,0,0,.2)', p.bant), side: THREE.DoubleSide })); m.bind(sk, govde.bindMatrix);
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; govde.parent.add(m);
  }
  if (o.sapka) { // baş kemiğine bağlı
    const h = o.sapka, bas = sk.getBoneByName('Head').getWorldPosition(V()), ust = Math.max(...nok.filter(n => n.kemik === 'Head').map(n => n.p.y));
    let m;
    if (h.tip === 'hasir') { m = new THREE.Mesh(new THREE.ConeGeometry(.3, .14, 36, 1, true), toon(h.renk, { side: THREE.DoubleSide })); m.position.set(0, ust - .01, bas.z + .01); }
    else if (h.tip === 'tac') { m = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, .05, 16), toon(h.renk)); t.position.y = .025; m.add(t);
      const ig = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .11, 6), toon(h.ikinci || '#d8c38a')); ig.rotation.z = Math.PI / 2; ig.position.y = .03; m.add(ig);
      m.position.set(0, ust - .012, bas.z - .025); }
    else if (h.tip === 'bant') { const yb = ust - .075; let rx = 0, z0 = 1, z1 = -1; for (const n of nok) if (n.kemik === 'Head' && Math.abs(n.p.y - yb) < .006) { rx = Math.max(rx, Math.abs(n.p.x)); z0 = Math.min(z0, n.p.z); z1 = Math.max(z1, n.p.z); }
      m = new THREE.Mesh(new THREE.TorusGeometry(1, .009, 6, 48), toon(h.renk)); m.rotation.x = Math.PI / 2 + .12; m.scale.set(rx + .012, (z1 - z0) / 2 + .012, 1.4); m.position.set(0, yb, (z0 + z1) / 2); }
    if (m) { m.traverse(c => { if (c.isMesh) c.castShadow = true; }); bagla(m, 'Head'); }
  }
}

// pul zırh: üst kabuğun göğüs/sırt ve omuz kısmından türetilen ikinci katman
function zirhYap(govde, ust, o) {
  const z = o.zirh, P = [], N = [], UV = [], SI = [], SW = [];
  for (let f = 0; f < ust.P.length / 3; f += 3) {
    let gov = true, omuz = true;
    for (let j = 0; j < 3; j++) { const i = f + j, y = ust.P[i * 3 + 1], u = ust.UV[i * 2], v = ust.UV[i * 2 + 1];
      if (u < .04) { gov = false; if (v < 1 - .2) omuz = false; } else { omuz = false; if (y < o.bel + .04 || y > o.yakaY - .035) gov = false; } }
    if (!gov && !omuz) continue;
    for (let j = 0; j < 3; j++) { const i = f + j, off = omuz ? .022 : .014;
      P.push(ust.P[i * 3] + ust.N[i * 3] * off, ust.P[i * 3 + 1] + ust.N[i * 3 + 1] * off, ust.P[i * 3 + 2] + ust.N[i * 3 + 2] * off); N.push(ust.N[i * 3], ust.N[i * 3 + 1], ust.N[i * 3 + 2]);
      UV.push(omuz ? ust.UV[i * 2 + 1] * 6 : ust.UV[i * 2] * 3, omuz ? 1 - ust.UV[i * 2 + 1] : ust.UV[i * 2 + 1] * 1.6);
      for (let k = 0; k < 4; k++) { SI.push(ust.SI[i * 4 + k]); SW.push(ust.SW[i * 4 + k]); } }
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = z.renk; c.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 9; k++) { const x = k * 32 + (r % 2) * 16 - 16, y = r * 32;
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + 2, y + 2, 28, 26); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 30, 30);
    c.fillStyle = z.kenar || '#9a7a3a'; c.beginPath(); c.arc(x + 16, y + 6, 2.2, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
  const m = new THREE.SkinnedMesh(g, toon('#ffffff', { map: t, side: THREE.DoubleSide })); m.bind(govde.skeleton, govde.bindMatrix);
  m.frustumCulled = false; m.castShadow = true; govde.parent.add(m);
}

// ---------- biçim hedefleri: çene, dudak (yuvarla/gülümse) ----------
function yuzMorflari(sk, bd) {
  const geo = sk.geometry, pos = geo.attributes.position, n = pos.count;
  const cene = new Float32Array(n * 3), yuv = new Float32Array(n * 3), gul = new Float32Array(n * 3);
  const dudakY = bd.dudakY, pivot = V(0, bd.pivotY, -.01), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), .16), v = V();
  let dudakZ = 0;
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i); if (Math.abs(v.x) < .012 && Math.abs(v.y - dudakY) < .008) dudakZ = Math.max(dudakZ, v.z); }
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.y < bd.ceneY - .1 || v.y > bd.gozY - .02 || v.z < -.04) continue;
    const ax = Math.abs(v.x);
    if (v.y <= dudakY) {
      const w = ss(dudakY, dudakY - .007, v.y) * (1 - ss(bd.ceneY - .017, bd.ceneY - .07, v.y) * (v.z < .06 ? 1 : 0)) * (1 - ss(.06, .088, ax)) * ss(-.04, .0, v.z);
      if (w > 0) { const r = v.clone().sub(pivot).applyQuaternion(q).add(pivot).sub(v).multiplyScalar(w); cene.set([r.x, r.y, r.z], i * 3); }
    }
    // dudak bölgesi ağırlığı
    const dw = (1 - ss(.026, .036, ax)) * (1 - ss(.008, .02, Math.abs(v.y - dudakY))) * ss(dudakZ - .03, dudakZ - .012, v.z);
    if (dw > 0) {
      yuv.set([-v.x * .38 * dw, 0, .005 * dw * (1 - ax / .036)], i * 3);
      const kose = ss(.008, .024, ax);
      gul.set([Math.sign(v.x) * .003 * dw * kose, .0035 * dw * kose, -.002 * dw * kose], i * 3);
    }
  }
  geo.morphAttributes.position = [cene, yuv, gul].map(a => new THREE.Float32BufferAttribute(a, 3)); geo.morphTargetsRelative = true;
  sk.updateMorphTargets();
  return dudakZ;
}
// en küçük kareler: y = a + b x + c x²
function egriUydur(xs, ys) {
  let S = [0, 0, 0, 0, 0], T = [0, 0, 0];
  xs.forEach((x, i) => { const y = ys[i]; for (let k = 0; k < 5; k++) S[k] += x ** k; for (let k = 0; k < 3; k++) T[k] += y * x ** k; });
  const M = [[S[0], S[1], S[2]], [S[1], S[2], S[3]], [S[2], S[3], S[4]]], det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(M), c = [0, 1, 2].map(j => det(M.map((r, i) => r.map((v, k) => k === j ? T[i] : v))) / D);
  return x => c[0] + c[1] * x + c[2] * x * x;
}
function kasIsle(m, kalinlik) {
  // modeldeki tırtıklı kaş ağı yerine: aynı yerde, içte kalın dışa doğru incelen düzgün şerit
  const eski = m.geometry, ep = eski.attributes.position, v = V(), bins = new Map();
  for (let i = 0; i < ep.count; i++) { v.fromBufferAttribute(ep, i); const k = Math.round(v.x / .003); const e = bins.get(k) || { y: 0, n: 0, z: -9, x: 0 }; e.y += v.y; e.x += v.x; e.n++; e.z = Math.max(e.z, v.z); bins.set(k, e); }
  const P = [], I = [], SI = [], SW = [], si0 = [0, 1, 2, 3].map(k => eski.attributes.skinIndex.getComponent(0, k)), sw0 = [0, 1, 2, 3].map(k => eski.attributes.skinWeight.getComponent(0, k));
  for (const s of [1, -1]) {
    const nok = [...bins.entries()].filter(([k]) => Math.sign(k) === s && Math.abs(k) > 2).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).map(([, e]) => V(e.x / e.n, e.y / e.n, e.z));
    const uy = egriUydur(nok.map(p => Math.abs(p.x)), nok.map(p => p.y)), uz = egriUydur(nok.map(p => Math.abs(p.x)), nok.map(p => p.z));
    const x0 = Math.abs(nok[0].x), x1 = Math.abs(nok[nok.length - 1].x), yum = [];
    for (let i = 0; i <= 14; i++) { const x = lerp(x0, x1, i / 14); yum.push(V(s * x, uy(x), uz(x))); }
    const t0 = P.length / 3;
    yum.forEach((p, i) => { const t = i / (yum.length - 1), w = lerp(.0085, .0032, Math.pow(t, 1.1)) * kalinlik / .6 * (i === 0 ? .8 : 1);
      const ust = p.y + w * .55 + (t > .7 ? -(t - .7) * .006 : 0), alt = p.y - w * .45;
      P.push(p.x, ust, p.z + .0012, p.x, alt, p.z + .0012);
      for (let j = 0; j < 2; j++) { SI.push(...si0); SW.push(...sw0); } });
    for (let i = 0; i < yum.length - 1; i++) { const a = t0 + i * 2; if (s > 0) I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); geo.setIndex(I); geo.computeVertexNormals();
  m.geometry = geo; m.material.side = THREE.DoubleSide;
  const pos = geo.attributes.position;
  const kalk = new Float32Array(pos.count * 3), cat = new Float32Array(pos.count * 3), uz = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); const ic = 1 - ss(.012, .045, Math.abs(v.x));
    kalk.set([0, .0055 + ic * .002, 0], i * 3);
    cat.set([-Math.sign(v.x) * ic * .003, -.0055 * ic + .0015 * (1 - ic), .002 * ic], i * 3);
    uz.set([0, .004 * ic - .002 * (1 - ic), 0], i * 3); // üzgün: içler yukarı, dışlar aşağı
  }
  geo.morphAttributes.position = [kalk, cat, uz].map(a => new THREE.Float32BufferAttribute(a, 3)); geo.morphTargetsRelative = true;
  m.updateMorphTargets();
}

// ---------- gözler: ayrı küreler (bakış) + göz kapakları (kırpma) ----------
function gozKur(gozler, bas, kok, ten, bd) {
  const geo = gozler.geometry, pos = geo.attributes.position, idx = geo.index.array, sonuc = [];
  for (const s of [1, -1]) {
    const tut = [], v = V(), kut = new THREE.Box3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (Math.sign(v.x) === s) kut.expandByPoint(v); }
    const mrk = kut.getCenter(V()), yar = kut.getSize(V());
    for (let f = 0; f < idx.length; f += 3) if (Math.sign(pos.getX(idx[f])) === s) tut.push(idx[f], idx[f + 1], idx[f + 2]);
    const g = new THREE.BufferGeometry(); const p2 = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { p2[i * 3] = pos.getX(i) - mrk.x; p2[i * 3 + 1] = pos.getY(i) - mrk.y; p2[i * 3 + 2] = pos.getZ(i) - (mrk.z - yar.z * .0); }
    g.setAttribute('position', new THREE.BufferAttribute(p2, 3)); g.setAttribute('normal', geo.attributes.normal); g.setAttribute('uv', geo.attributes.uv); g.setIndex(tut);
    const top = new THREE.Mesh(g, gozler.material); top.position.copy(mrk);
    // kürenin dönme merkezi gözün arkasında: ön yüzey kayar gibi döner
    const pivot = new THREE.Group(); pivot.position.copy(mrk); top.position.set(0, 0, 0);
    pivot.add(top); kok.add(pivot); pivot.updateMatrixWorld(true); bas.attach(pivot);
    // göz kapağı: göz küresinden biraz büyük ön yarım küre kabuğu, yukarıdan aşağı kapanır
    // kapak yarıçapı: gözün merkezden en uzak noktası + pay (göz küresi tam küre olmayabilir)
    let rmax = 0; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); if (Math.sign(v.x) === s) rmax = Math.max(rmax, v.distanceTo(mrk)); }
    const r = rmax + .0022, kapaklar = [];
    for (let k = 0; k <= 8; k++) { const th = lerp(.3, .98, k / 8) * Math.PI;
      const g = new THREE.SphereGeometry(r, 20, 12, 0, Math.PI, 0, th), p = g.attributes.position, c = new Float32Array(p.count * 3);
      // kapak kenarında koyu kirpik çizgisi
      for (let i = 0; i < p.count; i++) { const a = Math.acos(Math.max(-1, Math.min(1, p.getY(i) / r))), kir = a > th - .2 ? 1 : 0;
        const col = kir ? [.12, .08, .07] : [1, 1, 1]; c.set(col, i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); kapaklar.push(g); }
    const kap = new THREE.Mesh(kapaklar[0], tenMat(ten.kapak, { vertexColors: true })); const kg = new THREE.Group(); kg.position.set(mrk.x, mrk.y + .0005, mrk.z - .002); kg.add(kap); kok.add(kg); kg.updateMatrixWorld(true); bas.attach(kg);
    sonuc.push({ pivot, kap, kapaklar, acik: 2 });
  }
  gozler.visible = false;
  return sonuc;
}

// ---------- saç ----------
function sacMalzeme(renk, salin) {
  const m = toon(renk);
  m.onBeforeCompile = sh => {
    sh.uniforms.uZaman = ortak.zaman; sh.uniforms.uRuzgar = ortak.ruzgar; sh.uniforms.uSalin = { value: salin };
    sh.vertexShader = 'uniform float uZaman, uRuzgar, uSalin;\n' + sh.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
      { float h = clamp((1.55 - transformed.y) / .45, 0., 1.); h = h * h * uSalin * uRuzgar;
        transformed.x += (sin(uZaman * 1.7 + transformed.y * 4.) * .012 + sin(uZaman * 2.9) * .004) * h;
        transformed.z += (sin(uZaman * 1.3 + 1.) * .008 - .006) * h; }`);
  };
  return m;
}

// ---------- karakter ----------
export async function karakterKur(tanim) {
  const bd = BEDEN[tanim.beden || 'erkek'], o = tanim;
  const gl = await gltfYukle(bd.gltf);
  // her karakter kendi kopyası: geometri de kopyalanmalı (ağa işleme yapılıyor)
  const { clone } = await import('three/addons/utils/SkeletonUtils.js');
  const sahne = clone(gl.scene); sahne.updateMatrixWorld(true);
  let govde, gozler, kaslar;
  sahne.traverse(m => { if (m.isSkinnedMesh) { m.geometry = m.geometry.clone(); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    if (/^Super[Hh]ero/.test(m.name) || m.geometry.attributes.position.count > 5000) govde = m; else if (m.name === 'Eyes') gozler = m; else if (m.name === 'Eyebrows') kaslar = m; } });
  bedenIsle(govde, bd, o);
  const nok = noktalar(govde);
  // UV karşılığı (deriye çizim için): 3B noktaya en yakın tepe noktasının UV'si
  const uv = govde.geometry.attributes.uv;
  // en yakın ön yüz noktası (x,y'ye göre; z en büyük olan tercih edilir)
  const uvAt = p => { let best = 0, bd2 = 9; for (let i = 0; i < nok.length; i++) { const q = nok[i].p; if (q.z < .02 || nok[i].kemik !== 'Head') continue; const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2 - q.z * 1e-5; if (d < bd2) { bd2 = d; best = i; } } return [uv.getX(best), uv.getY(best)]; };
  const ten = { ...(o.ten || {}) };
  const td = await tenDokusu(bd, ten, nok, uvAt);
  govde.material = tenMat(ten.renk || '#ffffff', { map: td.tex });
  ten.kapak = td.renk.multiply(new THREE.Color(ten.renk || '#ffffff')).multiplyScalar(.82);
  gozler.material = toon('#ffffff', { map: await gozDokusu() });
  const kasO = o.kas || {};
  kaslar.material = toon(kasO.renk || '#2a1e18');

  for (const sc of o.sac || []) {
    const hg = await gltfYukle('sac/' + sc.model + '.gltf');
    const kopya = clone(hg.scene), liste = []; kopya.traverse(m => { if (m.isSkinnedMesh) liste.push(m); });
    liste.forEach(m => {
      const bones = m.skeleton.bones.map(b => govde.skeleton.getBoneByName(b.name));
      m.bind(new THREE.Skeleton(bones, m.skeleton.boneInverses), m.bindMatrix);
      m.material = sacMalzeme(sc.renk, sc.salin ?? (/Long/.test(sc.model) ? 1 : 0)); m.frustumCulled = false; m.castShadow = false;
      if (sc.olcek) m.scale.setScalar(sc.olcek);
      govde.parent.add(m);
    });
  }
  const P = { root: new THREE.Group(), sk: govde, tanim: o };
  P.root.add(sahne);
  const kiy = o.kiyafet, k = { ...kiy, yakaY: bd.yakaY + (kiy.yakaDY || 0), bel: bd.bel + (kiy.belDY || 0), pacaBol: kiy.pacaBol ?? .02, kalin: kiy.kalin ?? .014, kolKalin: kiy.kolKalin ?? .014, yenGen: kiy.yenGen ?? .04,
    kivrimRenk: kiy.kivrimRenk || 'rgba(0,0,0,.22)', kivrim: kiy.kivrim ?? .035 };
  const { egriAt, ust } = kumasKabugu(govde, nok, k);
  if (k.yaka) yakaYap(govde, ust, egriAt, k, nok);
  if (k.zirh) zirhYap(govde, ust, k);
  const { bagla } = etekVeKusak(govde, nok, k, sahne);
  aksesuar(govde, nok, k, sahne, bagla);
  // saç süsleri (tepe topuzu, at kuyruğu)
  const basK = govde.skeleton.getBoneByName('Head'), basUst = Math.max(...nok.filter(n => n.kemik === 'Head').map(n => n.p.y));
  for (const sc of o.sacEk || []) {
    if (sc.tip === 'topuz') { const t = new THREE.Mesh(new THREE.SphereGeometry(.045, 18, 12), toon(sc.renk)); t.scale.set(1, .85, 1); t.position.set(0, basUst + .005, -.04); bagla(t, 'Head');
      const hal = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .02, 16), toon(sc.halka || '#c9a13b')); hal.position.set(0, basUst - .02, -.04); bagla(hal, 'Head'); }
    if (sc.tip === 'kuyruk') { const egri = new THREE.CatmullRomCurve3([V(0, basUst - .05, -.1), V(0, basUst - .12, -.14), V(0, basUst - .3, -.15), V(0, basUst - .5, -.13)]);
      const tg = new THREE.TubeGeometry(egri, 24, .028, 10); const pz = tg.attributes.position; for (let i = 0; i < pz.count; i++) { const t = 1 - (pz.getY(i) - (basUst - .5)) / .45; }
      const m = new THREE.Mesh(tg, toon(sc.renk)); m.castShadow = true; bagla(m, 'Head'); P.kuyruk = m; }
  }

  // yüz
  const dudakZ = yuzMorflari(govde, bd); kasIsle(kaslar, kasO.kalinlik ?? .62);
  const gozlerK = gozKur(gozler, basK, sahne, ten, bd);
  // ağız içi: koyu boşluk, üst diş sırası, dil
  const acv = document.createElement('canvas'); acv.width = 128; acv.height = 64; const ac = acv.getContext('2d');
  ac.fillStyle = '#2a0b0c'; ac.fillRect(0, 0, 128, 64); ac.fillStyle = '#efe9e0'; ac.fillRect(18, 0, 92, 15); ac.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 30; x < 110; x += 13) ac.fillRect(x, 0, 1.5, 14);
  ac.fillStyle = '#7a2b2e'; ac.beginPath(); ac.ellipse(64, 64, 44, 20, 0, 0, Math.PI * 2); ac.fill();
  const atex = new THREE.CanvasTexture(acv); atex.colorSpace = THREE.SRGBColorSpace;
  const agizGeo = new THREE.CircleGeometry(1, 28);
  const agiz = new THREE.Mesh(agizGeo, new THREE.MeshBasicMaterial({ map: atex, polygonOffset: true, polygonOffsetFactor: -4 }));
  const agizG = new THREE.Group(); agizG.position.set(0, bd.dudakY - .0025, dudakZ + .0015); agizG.add(agiz);
  sahne.add(agizG); agizG.updateMatrixWorld(true); basK.attach(agizG);
  if (o.bas) basK.scale.setScalar(o.bas);
  if (o.boy) P.root.scale.setScalar(o.boy);

  // ---------- poz ----------
  P.kemik = n => govde.skeleton.getBoneByName(n);
  const dinlen = new Map(), dunya = new Map();
  for (const b of govde.skeleton.bones) { dinlen.set(b, b.quaternion.clone()); dunya.set(b, b.getWorldQuaternion(new THREE.Quaternion())); }
  const tmp = new THREE.Quaternion(), e = new THREE.Euler();
  const don = (ad, x = 0, y = 0, z = 0) => {
    const b = govde.skeleton.getBoneByName(ad); const W = dunya.get(b);
    tmp.setFromEuler(e.set(x, y, z, 'XYZ'));
    b.quaternion.copy(dinlen.get(b)).multiply(W.clone().invert().multiply(tmp).multiply(W));
  };
  const parmaklar = ['index', 'middle', 'ring', 'pinky'], durus = o.durus || {};
  // --- kol IK hazırlığı (model uzayında: kök dönüşü/ölçeği hariç) ---
  const kokQ = new THREE.Quaternion(), tq = new THREE.Quaternion(), tq2 = new THREE.Quaternion(), m3 = new THREE.Matrix4(), m4 = new THREE.Matrix4();
  const IK = {};
  for (const s of ['l', 'r']) {
    const u = P.kemik('upperarm_' + s), l = P.kemik('lowerarm_' + s), h = P.kemik('hand_' + s);
    const pu = u.getWorldPosition(V()), pl = l.getWorldPosition(V()), ph = h.getWorldPosition(V());
    IK[s] = { u, l, L1: pu.distanceTo(pl), L2: pl.distanceTo(ph), d0: pl.clone().sub(pu).normalize(), b0: (() => { const d = pl.clone().sub(pu).normalize(); return V(0, 0, 1).addScaledVector(d, -d.z).normalize(); })() };
  }
  const g3 = P.kemik('spine_03');
  // tüm hesap "kök hizalı dünya" çerçevesinde: dünya konumları kökün dönüşüyle geri çevrilir (ölçek yok)
  const kokTers = () => P.root.getWorldQuaternion(kokQ).invert();
  const cer = w => w.applyQuaternion(kokTers());
  const gogusten = (ofs, yon = false) => {
    const rel = kokTers().multiply(g3.getWorldQuaternion(tq)).multiply(dunya.get(g3).clone().invert());
    const v = V(...ofs).applyQuaternion(rel); if (yon) return v;
    return cer(g3.getWorldPosition(V())).add(v); };
  const ikCoz = (s, k) => {
    const A = IK[s], sg = s === 'l' ? 1 : -1;
    const S = cer(A.u.getWorldPosition(V())), T = gogusten(k.el), pole = gogusten(k.dirsekYon || [sg * 1, -.55, -.55], true).normalize();
    const D = T.clone().sub(S), d = Math.min(Math.max(D.length(), .05), (A.L1 + A.L2) * .999), Dn = D.normalize();
    const a = (A.L1 * A.L1 - A.L2 * A.L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, A.L1 * A.L1 - a * a));
    const pp = pole.clone().addScaledVector(Dn, -pole.dot(Dn)).normalize(), E = S.clone().addScaledVector(Dn, a).addScaledVector(pp, hh);
    const d1 = E.clone().sub(S).normalize(), Tn = S.clone().addScaledVector(Dn, d), b1 = Tn.clone().sub(E); b1.addScaledVector(d1, -b1.dot(d1));
    if (b1.lengthSq() < 1e-8) b1.copy(pp).negate(); b1.normalize();
    const c0 = V().crossVectors(A.d0, A.b0), c1 = V().crossVectors(d1, b1);
    m3.makeBasis(A.d0, A.b0, c0); m4.makeBasis(d1, b1, c1); m4.multiply(m3.transpose());
    const R = new THREE.Quaternion().setFromRotationMatrix(m4);
    const yeniW = P.root.getWorldQuaternion(new THREE.Quaternion()).multiply(R).multiply(dunya.get(A.u));
    const ebeW = A.u.parent.getWorldQuaternion(tq2);
    A.u.quaternion.copy(ebeW.invert().multiply(yeniW));
    A.u.updateMatrixWorld(true);
    const ic = Math.acos(Math.max(-1, Math.min(1, (A.L1 * A.L1 + A.L2 * A.L2 - d * d) / (2 * A.L1 * A.L2))));
    don('lowerarm_' + s, 0, -sg * (Math.PI - ic), 0);
  };
  P.poz = (p = {}) => {
    for (const [b, q] of dinlen) b.quaternion.copy(q);
    don('pelvis', 0, p.kalcaDon ?? 0, 0);
    don('spine_01', (durus.egil ?? 0) * .3, 0, 0);
    don('spine_02', (p.egil ?? 0) + (durus.egil ?? 0) * .4, p.govdeDon ?? 0, p.yanaEgil ?? 0);
    don('spine_03', (durus.egil ?? 0) * .3, 0, 0);
    don('neck_01', (durus.boyun ?? 0), 0, 0);
    don('Head', (p.basX ?? 0) - (durus.boyun ?? 0) * .5, p.basY ?? 0, p.basZ ?? 0);
    const ikVar = (p.l && p.l.el) || (p.r && p.r.el); if (ikVar) P.root.updateMatrixWorld(true);
    for (const s of ['l', 'r']) {
      const k = p[s] || {}, sg = s === 'l' ? 1 : -1;
      if (k.el) ikCoz(s, k);
      else { don('upperarm_' + s, -(k.ileri ?? 0), sg * (k.ic ?? 0), -sg * (k.asagi ?? 1.22)); don('lowerarm_' + s, 0, -sg * (k.dirsek ?? .25), 0); }
      don('hand_' + s, k.bukX ?? 0, sg * (k.bukY ?? 0), -sg * (k.bilek ?? 0));
      const c = k.yumruk ?? .35, tut = k.tut ?? 0;
      parmaklar.forEach((f, fi) => { const cc = f === 'index' && k.isaret ? 0 : c; for (let j = 1; j <= 3; j++) don(`${f}_0${j}_${s}`, 0, 0, -sg * (cc + tut * (fi * .05)) * (j === 1 ? 1.1 : j === 2 ? 1.35 : 1.0)); });
      don('thumb_01_' + s, 0, -sg * (c * .4 + tut * .35), 0); don('thumb_02_' + s, 0, 0, -sg * (c * .6 + tut * .3)); don('thumb_03_' + s, 0, 0, -sg * (c * .5 + tut * .4));
      const b = p.bacak?.[s] || {};
      don('thigh_' + s, -(b.ileri ?? 0), 0, sg * (b.yan ?? 0)); don('calf_' + s, b.diz ?? 0, 0, 0); don('foot_' + s, b.ayak ?? 0, 0, 0);
    }
  };
  // anlık kemik dönüşleri (pozlar arası küresel karışım için)
  const kemikList = govde.skeleton.bones;
  P.anlik = () => kemikList.map(b => b.quaternion.clone());
  P.karistir = (A, Bq, k) => kemikList.forEach((b, i) => b.quaternion.slerpQuaternions(A[i], Bq[i], k));
  // ifade: agiz (0-1 çene), visem {yuv, gen}, gul, kasA (+çatık / -kalkık), kasU (üzgün), kirp (0 açık - 1 kapalı), bak {x,y}
  P.ifade = (f = {}) => {
    const a = Math.min(1, f.agiz || 0), yv = f.yuv || 0, gl2 = f.gul || 0;
    const inf = govde.morphTargetInfluences; inf[0] = a; inf[1] = yv; inf[2] = gl2;
    agiz.scale.set(.019 * (1 - a * .2 - yv * .45 + gl2 * .2), .0006 + a * .0095 + yv * a * .002, 1); agiz.position.y = -a * .004;
    agiz.visible = a > .03;
    kaslar.morphTargetInfluences[0] = Math.max(0, -(f.kasA || 0)) * 1.6 + Math.max(0, (f.kasY || 0) * 30);
    kaslar.morphTargetInfluences[1] = Math.max(0, f.kasA || 0) * 2.2;
    kaslar.morphTargetInfluences[2] = Math.max(0, f.kasU || 0) * 1.5;
    const kirp = Math.min(1, Math.max(0, (f.kirp || 0) + (durus.kapak || 0) + Math.max(0, f.kasA || 0) * .25));
    const bk = f.bak || {};
    for (const g of gozlerK) { const i = Math.round(kirp * 8); if (g.acik !== i) { g.kap.geometry = g.kapaklar[i]; g.acik = i; }
      g.pivot.rotation.set(-(bk.y || 0) * .22, (bk.x || 0) * .3, 0); }
  };
  P.sahne = sahne;
  P.poz({}); P.ifade({});
  // karakterler gölge DÜŞÜRÜR ama almaz: yüzde/kıyafette lekeli gölge (acne) olmaz, toon tonlaması temiz kalır
  P.root.traverse(m => { if (m.isMesh) m.receiveShadow = false; });
  return P;
}

// ---------- yardımcılar: göz kırpma zamanlaması, visem izi ----------
// kırpma(t, tohum): 0 açık .. 1 kapalı; ortalama 3,5 sn'de bir, 0,15 sn süren kırpma
export function kirpma(t, tohum = 0) {
  let s = tohum * 7.31 + 1.3, z = 0;
  for (let i = 0; i < 400; i++) { const r = Math.abs(Math.sin(s * 12.9898 + i * 78.233) * 43758.5453) % 1; z += 2 + r * 3.2; const d = t - z; if (d < -0.2) break; if (d >= 0 && d < .16) return Math.sin(d / .16 * Math.PI); }
  return 0;
}
// ElevenLabs karakter hizalamasından visem izi: her an için {agiz, yuv, gen}
const SESLI = { a: [1, 0], e: [.6, 0], 'ı': [.4, 0], i: [.35, 0], o: [.7, .8], 'ö': [.55, .7], u: [.4, 1], 'ü': [.35, .9] };
export function visemIzi(hiza, zarf) {
  // [etiket] içindeki harfler konuşulmaz: atla
  const ch = [], b = [], s = []; let ic = 0;
  hiza.characters.forEach((c, i) => { if (c === '[') ic = 1; if (!ic) { ch.push(c); b.push(hiza.character_start_times_seconds[i]); s.push(hiza.character_end_times_seconds[i]); } if (c === ']') ic = 0; });
  return (t, kazanc = 1) => {
    let i = 0; while (i < ch.length && s[i] < t) i++;
    if (i >= ch.length || t < b[0]) return { agiz: 0, yuv: 0 };
    const c = ch[i].toLocaleLowerCase('tr');
    let ac = .18, yv = 0;
    if (SESLI[c]) { ac = SESLI[c][0]; yv = SESLI[c][1]; }
    else if ('mbp'.includes(c)) ac = 0; else if ('fv'.includes(c)) ac = .08; else if (/[\s.,!?…]/.test(c)) ac = 0;
    // yumuşatma: komşu harfe doğru geçiş
    const ilk = b[i], son = s[i], k = Math.min(1, Math.max(0, (t - ilk) / Math.max(.02, son - ilk)));
    const env = zarf ? Math.min(1, zarf * 1.6) : 1;
    return { agiz: ac * Math.sin(Math.PI * Math.min(1, .3 + k * .7)) * kazanc * (zarf != null ? .5 + .5 * env : 1), yuv: yv };
  };
}
