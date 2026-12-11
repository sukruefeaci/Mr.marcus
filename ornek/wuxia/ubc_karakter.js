// Quaternius "Universal Base Characters" (CC0) modellerini wuxia karakterine çevirir:
// gövde ağından türetilen, iskelete bağlı kumaş kabuğu (cübbe/yen/pantolon), aynı iskelete bağlanan saç-sakal, kemikle poz,
// ağa eklenen çene/kaş biçim hedefleri (morph) ile ağız senkronu ve ifade.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const B = '/ornek/wuxia/modeller/ubc/';
const grad = (() => {
  const d = new Uint8Array([118, 118, 118, 255, 196, 196, 196, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const loader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
const V = (...a) => new THREE.Vector3(...a);

function dokuYukle(ad) {
  const t = texLoader.load(B + ad); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t;
}

// ---------- gövde noktaları (dinlenme pozunda, karakter uzayında) ----------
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

// ---------- kumaş kabuğu ----------
// Gövde ağının kıyafet altında kalan üçgenleri kopyalanır, yumuşatılmış normaller boyunca dışa itilir ve
// aynı iskelete bağlanır: kıyafet gövdeyle birlikte bükülür. Alttaki deri üçgenleri silinir (taşma olmaz).
const UPX = u => u * 1024;
function kumasDokusu(o) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
  const yA = .8, yB = 1.6, vy = y => (1 - (y - yA) / (yB - yA)) * 1024, ux = a => UPX(.04 + .96 * (.5 + a)); // a: ön ortadan açısal kesir
  g.fillStyle = o.giysi; g.fillRect(0, 0, 1024, 1024);
  // kumaş kırışıkları (yumuşak, gövdenin alt yarısında)
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = 40 + (i * 131) % 984, y0 = vy(1.2 + (i % 5) * .04);
    g.strokeStyle = o.kivrimRenk; g.lineWidth = 2 + (i % 3); g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 14, (y0 + 1024) / 2, x + ((i * 37) % 26 - 13), 1024); g.stroke(); }
  // yen şeridi (u<0.03): üstten bileğe, bilekte kenar bandı
  g.fillStyle = o.giysi; g.fillRect(0, 0, 32, 1024);
  g.fillStyle = o.yenBant; g.fillRect(0, 1024 * .9, 32, 1024 * .1);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 1024 * .9, 32, 4);
  // iç giysi üçgeni + çapraz yaka (sol üstte, sağa iner)
  const bel = o.bel, boyun = 1.5, ust = 1.6, gn = UPX(.045);
  if (o.icGiysi) { g.fillStyle = o.icGiysi; g.beginPath(); g.moveTo(ux(-.065), vy(ust)); g.lineTo(ux(.065), vy(ust)); g.lineTo(ux(0), vy(lerp(boyun, bel, .42))); g.fill(); }
  g.fillStyle = o.yaka;
  g.beginPath(); g.moveTo(ux(.06), vy(ust)); g.lineTo(ux(.06) + gn, vy(ust)); g.lineTo(ux(-.07) + gn * .35, vy(bel)); g.lineTo(ux(-.07) - gn * .65, vy(bel)); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(ux(-.06), vy(ust)); g.lineTo(ux(-.06) - gn, vy(ust)); g.lineTo(ux(0) - gn * .1, vy(lerp(boyun, bel, .55))); g.lineTo(ux(0) + gn * .45, vy(lerp(boyun, bel, .47))); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(ux(.06), vy(ust)); g.lineTo(ux(-.07) - gn * .65, vy(bel)); g.stroke();
  if (o.yakaKenar) { g.strokeStyle = o.yakaKenar; g.lineWidth = 5; g.beginPath(); g.moveTo(ux(.06) + gn, vy(ust)); g.lineTo(ux(-.07) + gn * .35, vy(bel)); g.stroke(); }
  // boyun kenarı: yaka renginde şerit
  for (const [a0, a1] of [[-.11, .11], [.4, .5], [-.5, -.4]]) { g.fillStyle = o.yaka; g.fillRect(ux(a0), 0, ux(a1) - ux(a0), vy(1.475));
    if (o.yakaKenar) { g.fillStyle = o.yakaKenar; g.fillRect(ux(a0), vy(1.475), ux(a1) - ux(a0), 4); } }
  if (o.nakis) { g.strokeStyle = o.nakis; g.lineWidth = 5;
    for (const s of [-1, 1]) { const cx = ux(s * .17), cy = vy(1.34); g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(cx, cy, 18, Math.PI, Math.PI * 2.6); g.stroke();
      g.beginPath(); g.moveTo(cx - 40, cy + 44); g.bezierCurveTo(cx - 10, cy + 30, cx + 10, cy + 62, cx + 42, cy + 46); g.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
  return t;
}

function kumasKabugu(govde, nok, o) {
  const geo = govde.geometry, pos = geo.attributes.position, nrm = geo.attributes.normal, idx = geo.index.array;
  const sk = govde.skeleton, kp = n => sk.getBoneByName(n).getWorldPosition(V());
  const seg = {};
  for (const s of ['l', 'r']) { seg['upperarm_' + s] = [kp('upperarm_' + s), kp('lowerarm_' + s)]; seg['lowerarm_' + s] = [kp('lowerarm_' + s), kp('hand_' + s)];
    seg['thigh_' + s] = [kp('thigh_' + s), kp('calf_' + s)]; seg['calf_' + s] = [kp('calf_' + s), kp('foot_' + s)]; }
  const NM = new THREE.Matrix3().getNormalMatrix(govde.matrixWorld), ters = govde.matrixWorld.clone().invert(), tersN = new THREE.Matrix3().getNormalMatrix(ters);
  // konuma göre yumuşatılmış normaller (UV dikişlerinde çatlak olmasın)
  const anahtar = p => `${Math.round(p.x * 3000)},${Math.round(p.y * 3000)},${Math.round(p.z * 3000)}`, nTop = new Map(), nV = [];
  for (let i = 0; i < pos.count; i++) { const n = V().fromBufferAttribute(nrm, i).applyMatrix3(NM).normalize(); nV.push(n);
    const k = anahtar(nok[i].p); nTop.set(k, (nTop.get(k) || V()).add(n)); }
  const nYum = nok.map(n => nTop.get(anahtar(n.p)).clone().normalize());
  // bölgeler: 1 gövde, 2 kol, 3 bacak (pantolon)
  const bolge = new Uint8Array(pos.count), tt = new Float32Array(pos.count), ab = V();
  nok.forEach((n, i) => {
    const k = n.kemik;
    if (/^(pelvis|spine_0[123]|clavicle_[lr])$/.test(k)) bolge[i] = 1;
    else if (k === 'neck_01' && n.p.y < o.yakaY + .005 && Math.hypot(n.p.x, n.p.z + .02) > .055) bolge[i] = 1;
    else if (seg[k]) {
      const [a, b] = seg[k]; ab.copy(b).sub(a); let t = Math.max(0, Math.min(1, n.p.clone().sub(a).dot(ab) / ab.lengthSq()));
      if (k.startsWith('upperarm')) { tt[i] = t * .5; bolge[i] = 2; }
      else if (k.startsWith('lowerarm')) { tt[i] = .5 + t * .5; if (t < .96) bolge[i] = 2; }
      else if (o.pantolon) { if (k.startsWith('thigh')) { tt[i] = t * .5; bolge[i] = n.p.y > .9 && !o.pantolon ? 1 : 3; } else { tt[i] = .5 + t * .5; if (t < .9) bolge[i] = 3; } }
      else if (k.startsWith('thigh') && n.p.y > .92) bolge[i] = 1;
    }
  });
  // kabuk noktası
  const kabukP = i => {
    const n = nYum[i], p = nok[i].p, b = bolge[i], t = tt[i];
    let off = o.kalin;
    if (b === 2) off = o.kolKalin + o.yenGen * Math.pow(Math.max(0, (t - .45) / .55), 1.6);
    if (b === 3) off = .016 + o.pacaBol * Math.sin(Math.PI * Math.min(1, t * 1.05));
    if (b === 1 && p.y < o.bel + .05) off += .006;
    return p.clone().addScaledVector(n, off);
  };
  const uvOf = i => {
    const p = nok[i].p, b = bolge[i];
    if (b === 2) return [.012, 1 - tt[i] * .999];
    const a = Math.atan2(p.x, p.z + .02) / (Math.PI * 2);
    return [.04 + .96 * (.5 + a), (p.y - .8) / .8];
  };
  const kumas = { P: [], N: [], UV: [], SI: [], SW: [] }, pant = { P: [], N: [], UV: [], SI: [], SW: [] };
  const kalan = [], si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  for (let f = 0; f < idx.length; f += 3) {
    const a = idx[f], b = idx[f + 1], c = idx[f + 2];
    if (!(bolge[a] && bolge[b] && bolge[c])) { kalan.push(a, b, c); continue; }
    const hedef = (bolge[a] === 3 || bolge[b] === 3 || bolge[c] === 3) && !(bolge[a] === 1 || bolge[b] === 1 || bolge[c] === 1) ? pant : kumas;
    const uvs = [a, b, c].map(uvOf);
    const us = uvs.map(u => u[0]); if (Math.max(...us) - Math.min(...us) > .5) uvs.forEach(u => { if (u[0] < .5) u[0] += .96; });
    [a, b, c].forEach((i, j) => {
      const p = kabukP(i).applyMatrix4(ters), n = nYum[i].clone().applyMatrix3(tersN).normalize();
      hedef.P.push(p.x, p.y, p.z); hedef.N.push(n.x, n.y, n.z); hedef.UV.push(uvs[j][0], uvs[j][1]);
      for (let k = 0; k < 4; k++) { hedef.SI.push(si.getComponent(i, k)); hedef.SW.push(sw.getComponent(i, k)); }
    });
  }
  geo.setIndex(kalan);
  const yap = (d, mat) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(d.UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(d.SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(d.SW, 4));
    const m = new THREE.SkinnedMesh(g, mat); m.bind(govde.skeleton, govde.bindMatrix);
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; govde.parent.add(m); return m;
  };
  yap(kumas, toon('#ffffff', { map: kumasDokusu(o) }));
  if (pant.P.length) yap(pant, toon(o.pantolon));
}

// kalçadan dökülen etek (pelvis kemiğine bağlı), kuşak ve yaka bandı
function etekVeKusak(nok, o, sk, kok) {
  const kesit = (y, tol, f) => { let mx = 0, z0 = 1, z1 = -1; for (const n of nok) { if (Math.abs(n.p.y - y) > tol || !f(n)) continue; mx = Math.max(mx, Math.abs(n.p.x)); z0 = Math.min(z0, n.p.z); z1 = Math.max(z1, n.p.z); } return { rx: mx, rz: (z1 - z0) / 2, zc: (z0 + z1) / 2 }; };
  const kalcaK = n => /^(pelvis|spine_01|thigh_[lr])$/.test(n.kemik);
  const ust = kesit(o.bel, .03, kalcaK), N = 36, SEG = 80, y0 = o.bel + .03, y1 = o.etekAlt;
  const P = [], UV = [], I = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = lerp(y0, y1, t);
    const k = kesit(Math.max(y, .55), .03, n => kalcaK(n) || /^(calf)/.test(n.kemik));
    const rx = Math.max(ust.rx + o.kalin + .02, k.rx + .03) + o.etekAcil * Math.pow(t, 1.3), rz = Math.max(ust.rz + o.kalin + .02, k.rz + .03) + o.etekAcil * .8 * Math.pow(t, 1.3);
    for (let j = 0; j <= SEG; j++) {
      const a = Math.PI + j / SEG * Math.PI * 2, dal = 1 + (o.kivrim * Math.min(1, t * 2.5)) * (Math.sin(a * 11) * .6 + Math.sin(a * 6 + 2) * .4);
      P.push(Math.sin(a) * rx * dal, y, ust.zc + Math.cos(a) * rz * dal); UV.push(j / SEG, 1 - t);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = o.giysi; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) { const x = (i * 173) % 1024; c.strokeStyle = o.kivrimRenk; c.lineWidth = 2 + i % 3; c.beginPath(); c.moveTo(x, 40); c.lineTo(x + (i % 7 - 3) * 3, 512); c.stroke(); }
  if (o.etekBant) { c.fillStyle = o.etekBant; c.fillRect(0, 512 - 44, 1024, 44); c.fillStyle = o.yakaKenar || 'rgba(0,0,0,.2)'; c.fillRect(0, 512 - 48, 1024, 5); }
  // önde açılan yırtmaç çizgisi
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(560, 0); c.lineTo(575, 512); c.stroke();
  if (o.yaka) { c.fillStyle = o.yaka; c.fillRect(566, 0, 26, 512); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const etek = new THREE.Mesh(g, toon('#ffffff', { map: tex, side: THREE.DoubleSide })); etek.castShadow = etek.receiveShadow = true;
  kok.add(etek); etek.updateMatrixWorld(true); sk.getBoneByName('pelvis').attach(etek);
  // kuşak
  const ku = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .11, 48, 1, true), toon(o.kusak, { side: THREE.DoubleSide }));
  ku.scale.set(ust.rx + o.kalin + .03, 1, ust.rz + o.kalin + .03); ku.position.set(0, o.bel + .02, ust.zc); ku.castShadow = true;
  kok.add(ku); ku.updateMatrixWorld(true); sk.getBoneByName('spine_01').attach(ku);
  const dugum = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), toon(o.toka || o.kusak)); dugum.scale.set(1.3, 1, .6);
  dugum.position.set(.05, o.bel + .02, ust.zc + ust.rz + o.kalin + .035); kok.add(dugum); dugum.updateMatrixWorld(true); sk.getBoneByName('spine_01').attach(dugum);
  for (const s of [-1, 1]) { const uc = new THREE.Mesh(new THREE.BoxGeometry(.035, .2, .012), toon(o.kusak)); uc.position.set(.05 + s * .022, o.bel - .09, ust.zc + ust.rz + o.kalin + .035); uc.rotation.z = s * .12;
    kok.add(uc); uc.updateMatrixWorld(true); sk.getBoneByName('pelvis').attach(uc); }
}

// ---------- biçim hedefleri ----------
function ceneMorph(sk, nok) { /* nok: dünya uzayında noktalar */
  const geo = sk.geometry, pos = geo.attributes.position;
  // dudak hizası: ön orta en çıkık noktaların altı
  const dudakY = 1.611, pivot = V(0, 1.645, -.01), aci = .16;
  const d = new Float32Array(pos.count * 3), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), aci), v = V();
  const geri = new THREE.Matrix3().setFromMatrix4(sk.matrixWorld).invert();
  let dudakZ = 0;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(sk.matrixWorld);
    if (Math.abs(v.x) < .012 && Math.abs(v.y - dudakY) < .008) dudakZ = Math.max(dudakZ, v.z);
    if (v.y > dudakY || v.y < 1.47 || v.z < -.04) continue;
    const w = ss(dudakY, dudakY - .007, v.y) * (1 - ss(1.555, 1.5, v.y) * (v.z < .06 ? 1 : 0)) * (1 - ss(.06, .088, Math.abs(v.x))) * ss(-.04, .0, v.z);
    if (w <= 0) continue;
    const r = v.clone().sub(pivot).applyQuaternion(q).add(pivot).sub(v).multiplyScalar(w).applyMatrix3(geri);
    d.set([r.x, r.y, r.z], i * 3);
  }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]; geo.morphTargetsRelative = true;
  sk.updateMorphTargets();
  return dudakZ;
}
function kasMorph(m) {
  const geo = m.geometry, pos = geo.attributes.position, v = V();
  const kalk = new Float32Array(pos.count * 3), cat = new Float32Array(pos.count * 3);
  const geri = new THREE.Matrix3().setFromMatrix4(m.matrixWorld).invert(), d = V();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const ic = 1 - ss(.012, .045, Math.abs(v.x));
    d.set(0, .0055 + ic * .002, 0).applyMatrix3(geri); kalk.set([d.x, d.y, d.z], i * 3);
    d.set(-Math.sign(v.x) * ic * .003, -.0055 * ic + .0015 * (1 - ic), .002 * ic).applyMatrix3(geri); cat.set([d.x, d.y, d.z], i * 3);
  }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(kalk, 3), new THREE.Float32BufferAttribute(cat, 3)]; geo.morphTargetsRelative = true;
  m.updateMorphTargets();
}

// ---------- karakter ----------
export async function karakterYukle(o) {
  const gl = await loader.loadAsync(B + 'Superhero_Male_FullBody.gltf');
  const sahne = gl.scene; sahne.updateMatrixWorld(true);
  let govde, gozler, kaslar;
  sahne.traverse(m => { if (m.isSkinnedMesh) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    if (m.name.startsWith('SuperHero')) govde = m; else if (m.name === 'Eyes') gozler = m; else if (m.name === 'Eyebrows') kaslar = m; } });
  govde.material = toon(o.tenTon, { map: dokuYukle(o.tenDoku) });
  gozler.material = toon('#ffffff', { map: dokuYukle('T_Eye_Brown.png') });
  kaslar.material = toon(o.kasRenk);
  const nok = noktalar(govde);

  // saç / sakal: aynı iskelete bağla
  for (const [ad, renk] of o.saclar) {
    const hg = await loader.loadAsync(B + 'sac/' + ad + '.gltf');
    const liste = []; hg.scene.traverse(m => { if (m.isSkinnedMesh) liste.push(m); });
    liste.forEach(m => {
      const bones = m.skeleton.bones.map(b => govde.skeleton.getBoneByName(b.name));
      m.bind(new THREE.Skeleton(bones, m.skeleton.boneInverses), m.bindMatrix);
      m.material = toon(renk); m.frustumCulled = false; m.castShadow = true;
      govde.parent.add(m); });
  }
  const P = { root: new THREE.Group(), sk: govde };
  P.root.add(sahne);

  // kıyafet: yüz morfundan önce kabuk (gövde indeksini değiştirir), sonra etek/kuşak/yaka ve çizmeler
  const k = { ...o.govde, pantolon: o.pantolon, pacaBol: o.pacaBol ?? .02, yenBant: o.yenBant };
  kumasKabugu(govde, nok, k);
  etekVeKusak(nok, k, govde.skeleton, sahne);
  for (const s of ['l', 'r']) {
    const ay = govde.skeleton.getBoneByName('foot_' + s), top = govde.skeleton.getBoneByName('ball_' + s);
    const a = ay.getWorldPosition(V()), b = top.getWorldPosition(V());
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .17, 4, 14), toon(o.cizme)); c.castShadow = true;
    c.position.set(a.x, .05, (a.z + b.z) / 2 + .015); c.rotation.x = Math.PI / 2; c.scale.set(1.08, 1, .9);
    sahne.add(c); c.updateMatrixWorld(true); ay.attach(c);
    const kon = new THREE.Mesh(new THREE.CylinderGeometry(.064, .056, .22, 16), toon(o.cizme)); kon.position.set(a.x, .14, a.z - .01); kon.castShadow = true;
    sahne.add(kon); kon.updateMatrixWorld(true); govde.skeleton.getBoneByName('calf_' + s).attach(kon);
  }

  // yüz
  const dudakZ = ceneMorph(govde, nok); kasMorph(kaslar);
  const agiz = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#2a0b0c', polygonOffset: true, polygonOffsetFactor: -4 }));
  const agizG = new THREE.Group(); agizG.position.set(0, 1.6085, dudakZ + .0015); agizG.add(agiz);
  sahne.add(agizG); agizG.updateMatrixWorld(true); govde.skeleton.getBoneByName('Head').attach(agizG);
  const agizOlcek = V(.019, .001, 1);

  // ---------- poz ----------
  const dinlen = new Map(), dunya = new Map();
  for (const b of govde.skeleton.bones) { dinlen.set(b, b.quaternion.clone()); dunya.set(b, b.getWorldQuaternion(new THREE.Quaternion())); }
  const tmp = new THREE.Quaternion(), e = new THREE.Euler();
  // D: dinlenme pozundaki karakter eksenlerinde dönüş (önce z, sonra y, sonra x)
  const don = (ad, x = 0, y = 0, z = 0) => {
    const b = govde.skeleton.getBoneByName(ad); const W = dunya.get(b);
    tmp.setFromEuler(e.set(x, y, z, 'XYZ'));
    b.quaternion.copy(dinlen.get(b)).multiply(W.clone().invert().multiply(tmp).multiply(W));
  };
  const parmaklar = ['index', 'middle', 'ring', 'pinky'];
  P.poz = (p) => {
    for (const [b, q] of dinlen) b.quaternion.copy(q);
    for (const s of ['l', 'r']) {
      const k = p[s] || {}, sg = s === 'l' ? 1 : -1;
      don('upperarm_' + s, -(k.ileri ?? 0), sg * (k.ic ?? 0), -sg * (k.asagi ?? 1.22));
      don('lowerarm_' + s, 0, -sg * (k.dirsek ?? .25), 0);
      don('hand_' + s, 0, 0, -sg * (k.bilek ?? 0));
      const c = k.yumruk ?? .35;
      for (const f of parmaklar) for (let j = 1; j <= 3; j++) don(`${f}_0${j}_${s}`, 0, 0, -sg * c * (j === 1 ? 1.1 : 1.3));
      don('thumb_01_' + s, 0, -sg * c * .4, 0); don('thumb_02_' + s, 0, 0, -sg * c * .6);
    }
    don('spine_02', p.egil ?? 0, p.govdeDon ?? 0, 0);
    don('Head', p.basX ?? 0, p.basY ?? 0, p.basZ ?? 0);
  };
  P.ifade = (f) => {
    const a = Math.min(1, f.agiz || 0);
    govde.morphTargetInfluences[0] = a;
    agiz.scale.set(agizOlcek.x * (1 - a * .25), .0006 + a * .0095, 1); agiz.position.y = -a * .004;
    kaslar.morphTargetInfluences[0] = Math.max(0, -(f.kasA || 0)) * 1.6 + Math.max(0, (f.kasY || 0) * 30);
    kaslar.morphTargetInfluences[1] = Math.max(0, f.kasA || 0) * 2.2;
  };
  P.kemik = n => govde.skeleton.getBoneByName(n);
  P.sahne = sahne;
  P.poz({}); P.ifade({});
  return P;
}

export async function kaanYukle() {
  return karakterYukle({
    tenDoku: 'T_Superhero_Male_Ligh.png', tenTon: '#ffffff', kasRenk: '#1a1412',
    saclar: [['Hair_Long', '#2a2326']],
    govde: { yakaY: 1.5, bel: 1.0, etekAlt: .74, etekAcil: .05, kalin: .012, kolKalin: .014, yenGen: .045,
      giysi: '#eef0f2', yaka: '#1f5f6e', yakaKenar: '#e2c26a', icGiysi: '#f4e9dc', kusak: '#3e2a22', kivrimRenk: 'rgba(140,150,168,.35)', kivrim: .035 },
    yenBant: '#1f5f6e', pantolon: '#3f4350', pacaBol: .045, cizme: '#1b1b20',
  });
}
export async function ustaYukle() {
  return karakterYukle({
    tenDoku: 'T_Superhero_Male_Dark.png', tenTon: '#ffe6d6', kasRenk: '#d8d8de',
    saclar: [['Hair_Buns', '#b9b9c2'], ['Hair_Beard', '#e2e2e8']],
    govde: { yakaY: 1.5, bel: 1.02, etekAlt: .03, etekAcil: .2, kalin: .02, kolKalin: .02, yenGen: .09,
      giysi: '#1c1922', yaka: '#8a1822', yakaKenar: '#c9a13b', icGiysi: '#c9a13b', kusak: '#d1a33a', nakis: '#c9a13b', kivrimRenk: 'rgba(90,80,110,.55)', kivrim: .045, etekBant: '#8a1822', toka: '#1d8a70' },
    yenBant: '#c9a13b', cizme: '#111114',
  });
}
