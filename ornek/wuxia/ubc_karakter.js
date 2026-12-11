// Quaternius "Universal Base Characters" (CC0) modellerini wuxia karakterine çevirir:
// gövdeye göre biçilen cübbe/yen/pantolon, aynı iskelete bağlanan saç-sakal, kemikle poz,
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

// gövde kemikleri etrafında eliptik kesitlerden cübbe; v≈yükseklik, u=0.5 ön orta
function govdeKiyafeti(nok, o) {
  const govdeK = /^(pelvis|spine_0[123]|clavicle_[lr]|neck_01)$/;
  const yA = o.alt, yB = 1.555, N = 46, SEG = 72;
  const kesit = [];
  for (let i = 0; i <= N; i++) {
    const y = lerp(yA, yB, i / N);
    let mx = 0, zmin = 1, zmax = -1, say = 0;
    for (const n of nok) {
      if (Math.abs(n.p.y - y) > .025) continue;
      const govde = govdeK.test(n.kemik) || (y < .98 && /^thigh_/.test(n.kemik));
      if (!govde) continue;
      mx = Math.max(mx, Math.abs(n.p.x)); zmin = Math.min(zmin, n.p.z); zmax = Math.max(zmax, n.p.z); say++;
    }
    kesit.push(say ? { y, rx: mx, zc: (zmin + zmax) / 2, rz: (zmax - zmin) / 2 } : null);
  }
  // boşlukları doldur, eteği genişlet, payı ekle, yumuşat
  const ilkDolu = kesit.findIndex(k => k);
  for (let i = 0; i <= N; i++) if (!kesit[i]) { let j = i; while (j >= 0 && !kesit[j]) j--; const k = j >= 0 ? kesit[j] : kesit[ilkDolu]; kesit[i] = { ...k, y: lerp(yA, yB, i / N) }; }
  const bel = o.bel ?? 1.05;
  for (const k of kesit) {
    const pay = k.y > 1.38 ? lerp(.018, .006, ss(1.38, 1.555, k.y)) : .022;
    k.rx += pay; k.rz += pay;
    if (k.y < bel) { const t = ss(bel, yA, k.y); k.rx = Math.max(k.rx, lerp(k.rx, o.etekR, t)); k.rz = Math.max(k.rz, lerp(k.rz, o.etekR * .85, t)); }
  }
  for (let r = 0; r < 3; r++) for (let i = 1; i < N; i++) for (const f of ['rx', 'rz', 'zc']) kesit[i][f] = (kesit[i - 1][f] + kesit[i][f] * 2 + kesit[i + 1][f]) / 4;
  // geometri
  const posA = [], uvA = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const k = kesit[i], alt = k.y < bel ? ss(bel, bel - .4, k.y) : 0;
    for (let j = 0; j <= SEG; j++) {
      const a = Math.PI + j / SEG * Math.PI * 2;
      const kv = 1 + (o.kivrim ?? .04) * alt * (Math.sin(a * 9) * .7 + Math.sin(a * 5 + 1) * .3);
      posA.push(Math.sin(a) * k.rx * kv, k.y, k.zc + Math.cos(a) * k.rz * kv); uvA.push(j / SEG, i / N);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvA, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  // doku
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
  const vy = y => (1 - (y - yA) / (yB - yA)) * 1024;
  g.fillStyle = o.giysi; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = o.kivrimRenk; g.lineWidth = 3;
  for (let i = 0; i < 46; i++) { const x = (i * 97) % 1024; g.beginPath(); g.moveTo(x, vy(bel - .05)); g.lineTo(x + ((i * 37) % 30 - 15), vy(yA)); g.stroke(); }
  // çapraz yaka: sol üstte, sağa doğru iner
  const boyun = 1.54, yakaAlt = bel + .02;
  if (o.icGiysi) { g.fillStyle = o.icGiysi; g.beginPath(); g.moveTo(512 - 70, vy(boyun)); g.lineTo(512 + 70, vy(boyun)); g.lineTo(512, vy(lerp(boyun, yakaAlt, .45))); g.fill(); }
  g.fillStyle = o.yaka; const gn = 44;
  g.beginPath(); g.moveTo(512 + 66, vy(boyun)); g.lineTo(512 + 66 + gn, vy(boyun)); g.lineTo(512 - 60 + gn * .3, vy(yakaAlt)); g.lineTo(512 - 60 - gn * .7, vy(yakaAlt)); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(512 - 66, vy(boyun)); g.lineTo(512 - 66 - gn, vy(boyun)); g.lineTo(512 - 6, vy(lerp(boyun, yakaAlt, .55))); g.lineTo(512 + 14, vy(lerp(boyun, yakaAlt, .44))); g.closePath(); g.fill();
  if (o.nakis) { g.strokeStyle = o.nakis; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.arc(512 + s * 175, vy(1.33), 48, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(512 + s * 175, vy(1.33), 26, Math.PI, Math.PI * 2.6); g.stroke(); } }
  g.fillStyle = o.kusak; g.fillRect(0, vy(bel + .06), 1024, vy(bel - .06) - vy(bel + .06));
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, vy(bel + .06), 1024, 5); g.fillRect(0, vy(bel - .06) - 5, 1024, 5);
  if (o.etekBant) { g.fillStyle = o.etekBant; g.fillRect(0, vy(yA + .08), 1024, vy(yA) - vy(yA + .08)); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(geo, toon('#ffffff', { map: tex, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  return { mesh: m, bel };
}

// kemik ekseni boyunca, o kemiğin noktalarına göre biçilen konik tüp (yen, paça)
function kemikTupu(nok, sk, ad, sonrakiAd, o, kok) {
  const b0 = sk.skeleton.getBoneByName(ad), b1 = sk.skeleton.getBoneByName(sonrakiAd);
  const A = b0.getWorldPosition(V()), Bp = b1.getWorldPosition(V()), eks = Bp.clone().sub(A), L = eks.length(); eks.normalize();
  const A2 = A.clone().addScaledVector(eks, -(o.geri ?? 0)), L2 = L + (o.geri ?? 0) + (o.ileri ?? 0);
  const N = 10, rr = new Array(N + 1).fill(0);
  for (const n of nok) {
    if (n.kemik !== ad && !(o.dahil || []).includes(n.kemik)) continue;
    const d = n.p.clone().sub(A2), t = d.dot(eks) / L2; if (t < -.05 || t > 1.05) continue;
    const r = d.sub(eks.clone().multiplyScalar(d.dot(eks))).length(); const i = Math.round(Math.min(1, Math.max(0, t)) * N);
    rr[i] = Math.max(rr[i], r);
  }
  for (let i = 0; i <= N; i++) if (!rr[i]) rr[i] = rr[i - 1] || rr[i + 1] || .05;
  const profil = rr.map((r, i) => { const t = i / N; return Math.max(r + (o.pay ?? .015), lerp(o.r0 ?? 0, o.r1 ?? 0, t)); });
  const geo = new THREE.CylinderGeometry(1, 1, 1, 18, N, true);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = .5 - y, k = Math.round(t * N); p.setXYZ(i, p.getX(i) * profil[k], -t * L2, p.getZ(i) * profil[k]); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, toon(o.renk, { side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true;
  // y ekseni → kemik ekseni (aşağı -y)
  m.quaternion.setFromUnitVectors(V(0, -1, 0), eks); m.position.copy(A2);
  kok.add(m); m.updateMatrixWorld(true); b0.attach(m);
  if (o.bant) { const t = new THREE.Mesh(new THREE.TorusGeometry(profil[N], .01, 6, 22), toon(o.bant)); t.rotation.x = Math.PI / 2; t.position.y = -L2; m.add(t); }
  return m;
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
  // 2. hedef: kıyafet altındaki gövdeyi içe çek (kalıcı), deri kumaşın dışına taşmasın
  const ince = new Float32Array(pos.count * 3), sk2 = sk.skeleton, kp = n => sk2.getBoneByName(n).getWorldPosition(V());
  const segler = {};
  for (const s of ['l', 'r']) { segler['upperarm_' + s] = [kp('upperarm_' + s), kp('lowerarm_' + s)]; segler['lowerarm_' + s] = [kp('lowerarm_' + s), kp('hand_' + s)];
    segler['thigh_' + s] = [kp('thigh_' + s), kp('calf_' + s)]; segler['calf_' + s] = [kp('calf_' + s), kp('foot_' + s)]; segler['clavicle_' + s] = [kp('clavicle_' + s), kp('upperarm_' + s)]; }
  const govdeK = /^(pelvis|spine_0[123])$/, yakin = V(), ab = V();
  nok.forEach((n, i) => {
    let r = null;
    if (govdeK.test(n.kemik) && n.p.y < 1.5) r = V(-n.p.x * .3, 0, -(n.p.z + .02) * .3);
    else if (segler[n.kemik]) { const [a, b] = segler[n.kemik]; ab.copy(b).sub(a); const t = Math.max(0, Math.min(1, n.p.clone().sub(a).dot(ab) / ab.lengthSq()));
      yakin.copy(a).addScaledVector(ab, t); r = yakin.clone().sub(n.p).multiplyScalar(n.kemik.startsWith('clavicle') ? .3 : .45); }
    if (r) { r.applyMatrix3(geri); ince.set([r.x, r.y, r.z], i * 3); }
  });
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3), new THREE.Float32BufferAttribute(ince, 3)]; geo.morphTargetsRelative = true;
  sk.updateMorphTargets(); sk.morphTargetInfluences[1] = 1;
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

  // kıyafet
  const g = govdeKiyafeti(nok, o.govde); sahne.add(g.mesh);
  const yenO = { renk: o.govde.giysi, pay: .02, bant: o.yenBant };
  for (const s of ['l', 'r']) {
    kemikTupu(nok, govde, 'upperarm_' + s, 'lowerarm_' + s, { ...yenO, pay: .01, geri: .05, ileri: .01, r1: .07 }, sahne);
    kemikTupu(nok, govde, 'lowerarm_' + s, 'hand_' + s, { ...yenO, r0: .07, r1: o.genisYen, ileri: -.015 }, sahne);
    if (o.pantolon) {
      kemikTupu(nok, govde, 'thigh_' + s, 'calf_' + s, { renk: o.pantolon, pay: .028, r1: .09, geri: .02 }, sahne);
      kemikTupu(nok, govde, 'calf_' + s, 'foot_' + s, { renk: o.pantolon, pay: .03, r0: .09, r1: .1, ileri: -.12 }, sahne);
    }
    // çizme
    const ay = govde.skeleton.getBoneByName('foot_' + s), top = govde.skeleton.getBoneByName('ball_' + s);
    const a = ay.getWorldPosition(V()), b = top.getWorldPosition(V());
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .16, 4, 12), toon(o.cizme)); c.castShadow = true;
    c.position.set(a.x, .055, (a.z + b.z) / 2 + .01); c.rotation.x = Math.PI / 2; c.scale.set(1.05, 1, .85);
    sahne.add(c); c.updateMatrixWorld(true); ay.attach(c);
    const kon = new THREE.Mesh(new THREE.CylinderGeometry(.068, .06, .2, 14), toon(o.cizme)); kon.position.set(a.x, .15, a.z - .005); kon.castShadow = true;
    sahne.add(kon); kon.updateMatrixWorld(true); govde.skeleton.getBoneByName('calf_' + s).attach(kon);
  }
  if (o.toka) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .02, 18), toon(o.toka)); t.rotation.x = Math.PI / 2;
    t.position.set(0, g.bel, .16); sahne.add(t); }

  // yüz
  const dudakZ = ceneMorph(govde, nok, o.ince !== false); kasMorph(kaslar);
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
    govde: { alt: .86, bel: 1.0, etekR: .19, giysi: '#eceef0', yaka: '#1f5f6e', icGiysi: '#f4e9dc', kusak: '#3e2a22', kivrimRenk: 'rgba(150,160,175,.5)', kivrim: .03 },
    yenBant: '#1f5f6e', genisYen: .075, pantolon: '#3f4350', cizme: '#1b1b20',
  });
}
export async function ustaYukle() {
  return karakterYukle({
    tenDoku: 'T_Superhero_Male_Dark.png', tenTon: '#ffe6d6', kasRenk: '#d8d8de',
    saclar: [['Hair_Buns', '#b9b9c2'], ['Hair_Beard', '#e2e2e8']],
    govde: { alt: .03, bel: 1.02, etekR: .36, giysi: '#1c1922', yaka: '#8a1822', icGiysi: '#c9a13b', kusak: '#d1a33a', nakis: '#c9a13b', kivrimRenk: 'rgba(80,70,95,.7)', kivrim: .05, etekBant: '#8a1822' },
    yenBant: '#c9a13b', genisYen: .1, cizme: '#111114', toka: '#1d8a70',
  });
}
