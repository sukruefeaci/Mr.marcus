// Gerçekçi oranlı, kodla yontulmuş karakterler.
// Kafa: deforme edilmiş küre (burun, kaş kemiği, göz çukuru, çene) + her karede yeniden boyanan yüz dokusu.
// Beden: torna (lathe) profilli cübbe, kıvrımlı etek, geniş yenler, parmaklı eller, tel tel saç/sakal.
import * as THREE from 'three';

const grad = (() => {
  const d = new Uint8Array([110, 110, 110, 255, 192, 192, 192, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const lerp = (a, b, t) => a + (b - a) * t;
const g2 = (x, s) => Math.exp(-(x * x) / (s * s));
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}

// ---------- kafa geometrisi ----------
function kafaGeo(o) {
  const geo = new THREE.SphereGeometry(1, 96, 72);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    // yüz dokusu: önden düzlemsel izdüşüm
    if (z > -0.1) uv.setXY(i, (x + 1) / 2, (y + 1) / 2); else uv.setXY(i, 0.02, 0.98);
    const on = Math.max(0, z);
    // çene daralması ve çene ucu
    if (y < 0) x *= 1 - (o.ceneDar ?? 0.3) * Math.pow(-y, 1.6);
    z += on * 0.07 * g2(y + 0.82, 0.16) * g2(x, 0.4);
    // kaş kemiği, göz çukurları, elmacık
    z += on * 0.045 * g2(y - 0.2, 0.09) * (Math.abs(x) < 0.62 ? 1 : 0.3);
    z -= on * 0.06 * g2(Math.abs(x) - 0.35, 0.15) * g2(y - 0.04, 0.11);
    x += Math.sign(x) * on * 0.03 * g2(y + 0.12, 0.15) * g2(Math.abs(x) - 0.6, 0.15);
    // burun: kemer + uç + kanatlar
    z += on * 0.13 * g2(x, 0.075) * (y < 0.1 && y > -0.36 ? g2(y + 0.12, 0.26) : 0);
    z += on * 0.12 * g2(x, 0.11) * g2(y + 0.3, 0.085);
    z += on * 0.04 * g2(Math.abs(x) - 0.12, 0.06) * g2(y + 0.33, 0.06);
    // dudaklar, ağız çevresi
    z += on * 0.045 * g2(x, 0.24) * g2(y + 0.55, 0.1);
    // kafa arkası
    if (z < 0) z *= 1.1;
    p.setXYZ(i, x * 0.8, y, z * 0.9);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- yüz boyama ----------
const C = 1024, X = x => (x * 0.8 + 1) / 2 * C / 1 * 1 / 1, Y = y => (1 - y) / 2 * C;
// not: doku izdüşümü deformasyondan önceki x ile yapılır; X() buna göre (x*0.8 değil) hesaplanmalı
const PX = x => (x + 1) / 2 * C;

function goz(g, cx, cy, w, o, e, renk, yon) {
  const ac = Math.max(0.05, e.goz ?? 1);
  const h1 = w * 0.36 * ac, h2 = w * 0.17 * Math.min(1, ac);
  const ic = cx - yon * w / 2, dis = cx + yon * w / 2;
  const ust = () => { g.moveTo(ic, cy); g.bezierCurveTo(ic + yon * w * .2, cy - h1 * 1.25, dis - yon * w * .3, cy - h1 * 1.15, dis, cy - h1 * .15); };
  if (ac < 0.2) { // kapalı göz
    g.strokeStyle = '#2a1610'; g.lineWidth = w * .06; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ic, cy); g.quadraticCurveTo(cx, cy + w * .1, dis, cy - w * .02); g.stroke(); return;
  }
  g.save(); g.beginPath(); ust();
  g.bezierCurveTo(dis - yon * w * .25, cy + h2 * 1.1, ic + yon * w * .25, cy + h2 * 1.2, ic, cy); g.closePath();
  g.fillStyle = '#f1ebe3'; g.fill(); g.clip();
  // göz akı gölgesi
  const sg = g.createLinearGradient(0, cy - h1, 0, cy + h2); sg.addColorStop(0, 'rgba(120,80,70,.45)'); sg.addColorStop(.5, 'rgba(0,0,0,0)');
  g.fillStyle = sg; g.fillRect(cx - w, cy - w, w * 2, w * 2);
  const r = w * 0.3, ix = cx + (e.bakX || 0) * w * .16, iy = cy - h1 * .1 + (e.bakY || 0) * w * .06;
  const ir = g.createRadialGradient(ix, iy, r * .2, ix, iy, r);
  ir.addColorStop(0, renk[0]); ir.addColorStop(.75, renk[1]); ir.addColorStop(1, '#120a06');
  g.fillStyle = ir; g.beginPath(); g.arc(ix, iy, r, 0, 7); g.fill();
  g.fillStyle = '#070404'; g.beginPath(); g.arc(ix, iy, r * .42, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(ix - yon * r * .35, iy - r * .38, r * .2, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(ix + yon * r * .3, iy + r * .35, r * .09, 0, 7); g.fill();
  g.restore();
  // üst kapak çizgisi + kirpik
  g.strokeStyle = '#1a0f0b'; g.lineCap = 'round'; g.lineWidth = w * (o.kadin ? .085 : .07);
  g.beginPath(); ust(); g.stroke();
  g.lineWidth = w * .035;
  for (let k = 0; k < 4; k++) { const t = .55 + k * .14; const px = lerp(ic, dis, t), py = cy - h1 * (1.1 - t * .8);
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + yon * w * .1, py - w * .07 - k * w * .012); g.stroke(); }
  // alt kapak, kapak kıvrımı
  g.strokeStyle = 'rgba(110,60,45,.55)'; g.lineWidth = w * .025;
  g.beginPath(); g.moveTo(ic + yon * w * .15, cy + h2 * .9); g.quadraticCurveTo(cx, cy + h2 * 1.45, dis - yon * w * .05, cy + h2 * .2); g.stroke();
  g.strokeStyle = 'rgba(120,70,55,.5)'; g.lineWidth = w * .03;
  g.beginPath(); g.moveTo(ic + yon * w * .1, cy - h1 * 1.1); g.quadraticCurveTo(cx, cy - h1 * 1.7 - w * .06, dis, cy - h1 * .75); g.stroke();
}

function kas(g, cx, cy, w, e, renk, yon, kalin) {
  const a = e.kasA || 0, dy = -(e.kasY || 0) * C * 0.5;
  // iç uç: kasA>0 → çatık (iç uç aşağı); kasA<0 → endişeli (iç uç yukarı)
  const ic = [cx - yon * w * .5, cy + dy + a * w * .5], tepe = [cx + yon * w * .05, cy + dy - w * .14 - a * w * .1], dis = [cx + yon * w * .55, cy + dy + w * .02];
  g.strokeStyle = renk; g.lineCap = 'round';
  for (let k = 0; k < 18; k++) {
    const t = k / 17, bx = (1 - t) * (1 - t) * ic[0] + 2 * (1 - t) * t * tepe[0] + t * t * dis[0], by = (1 - t) * (1 - t) * ic[1] + 2 * (1 - t) * t * tepe[1] + t * t * dis[1];
    g.lineWidth = w * kalin * (1 - t * .55);
    g.beginPath(); g.moveTo(bx - yon * w * .02, by + w * .03); g.lineTo(bx + yon * w * .05, by - w * .03); g.stroke();
  }
}

function yuzCiz(g, o, e) {
  g.fillStyle = o.ten; g.fillRect(0, 0, C, C);
  // yanak kızarıklığı, şakak gölgesi, çene gölgesi
  const leke = (x, y, r, c) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const s of [-1, 1]) { leke(PX(s * .45), Y(-.25), 120, o.allik); leke(PX(s * .78), Y(.1), 160, 'rgba(120,60,40,.18)'); leke(PX(s * .36), Y(.0), 110, 'rgba(110,55,40,.16)'); }
  leke(PX(0), Y(-.9), 190, 'rgba(110,60,45,.16)');
  if (o.sakalGolge) leke(PX(0), Y(-.7), 260, o.sakalGolge);
  // burun
  g.strokeStyle = 'rgba(120,62,45,.55)'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(PX(-.07), Y(.08)); g.quadraticCurveTo(PX(-.1), Y(-.15), PX(-.13), Y(-.3)); g.stroke();
  g.fillStyle = 'rgba(90,40,30,.7)';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(PX(s * .07), Y(-.36), 16, 7, s * .3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(110,55,40,.5)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(PX(-.16), Y(-.3)); g.quadraticCurveTo(PX(-.18), Y(-.38), PX(-.1), Y(-.4)); g.stroke();
  g.beginPath(); g.moveTo(PX(.16), Y(-.3)); g.quadraticCurveTo(PX(.18), Y(-.38), PX(.1), Y(-.4)); g.stroke();
  leke(PX(.02), Y(-.22), 30, 'rgba(255,240,225,.5)');
  // yaşlılık çizgileri
  if (o.kirisik) {
    g.strokeStyle = 'rgba(105,55,40,.45)'; g.lineWidth = 5;
    for (const yy of [.52, .62, .72]) { g.beginPath(); g.moveTo(PX(-.38), Y(yy)); g.quadraticCurveTo(PX(0), Y(yy + .04), PX(.38), Y(yy)); g.stroke(); }
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(PX(s * .2), Y(-.3)); g.quadraticCurveTo(PX(s * .32), Y(-.48), PX(s * .3), Y(-.62)); g.stroke();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(PX(s * .58), Y(.06 - k * .05)); g.lineTo(PX(s * .7), Y(.1 - k * .08)); g.stroke(); }
      g.beginPath(); g.moveTo(PX(s * .26), Y(-.12)); g.quadraticCurveTo(PX(s * .38), Y(-.16), PX(s * .48), Y(-.12)); g.stroke();
    }
  }
  // gözler, kaşlar
  const W = 150;
  goz(g, PX(-.36), Y(.04), W, o, e, o.iris, -1);
  goz(g, PX(.36), Y(.04), W, o, e, o.iris, 1);
  kas(g, PX(-.36), Y(.25), W * 1.05, e, o.kasRenk, -1, o.kasKalin ?? .09);
  kas(g, PX(.36), Y(.25), W * 1.05, e, o.kasRenk, 1, o.kasKalin ?? .09);
  if (o.yara) { g.strokeStyle = 'rgba(140,60,50,.85)'; g.lineWidth = 9; g.beginPath(); g.moveTo(PX(-.48), Y(.36)); g.lineTo(PX(-.28), Y(-.16)); g.stroke();
    g.strokeStyle = 'rgba(240,200,180,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(PX(-.47), Y(.35)); g.lineTo(PX(-.29), Y(-.14)); g.stroke(); }
  // ağız
  const a = Math.min(1, e.agiz || 0), gl = e.gulum || 0, mw = 150 * (1 - a * .2 + gl * .25), my = Y(-.55);
  if (a < 0.08) {
    g.fillStyle = o.dudak; g.beginPath();
    g.moveTo(PX(0) - mw / 2, my - gl * 10); g.quadraticCurveTo(PX(0) - mw * .2, my - 16, PX(0), my - 9); g.quadraticCurveTo(PX(0) + mw * .2, my - 16, PX(0) + mw / 2, my - gl * 10);
    g.quadraticCurveTo(PX(0), my + 26, PX(0) - mw / 2, my - gl * 10); g.fill();
    g.strokeStyle = '#4a1a16'; g.lineWidth = 6; g.beginPath(); g.moveTo(PX(0) - mw / 2, my - gl * 10); g.quadraticCurveTo(PX(0), my + 4 - gl * 6, PX(0) + mw / 2, my - gl * 10); g.stroke();
    leke(PX(0), my + 12, 22, 'rgba(255,230,220,.35)');
  } else {
    const h = 14 + a * 62;
    g.fillStyle = o.dudak; g.beginPath(); g.ellipse(PX(0), my + h * .25, mw / 2 + 8, h / 2 + 14, 0, 0, 7); g.fill();
    g.fillStyle = '#2e0c0d'; g.beginPath(); g.ellipse(PX(0), my + h * .25, mw / 2 - 4, h / 2, 0, 0, 7); g.fill();
    g.save(); g.clip(); g.fillStyle = '#efe7dc'; g.fillRect(PX(0) - mw / 2, my + h * .25 - h / 2 - 2, mw, Math.min(16, h * .3));
    g.fillStyle = '#a5454a'; g.beginPath(); g.ellipse(PX(0), my + h * .25 + h / 2, mw * .3, h * .3, 0, 0, 7); g.fill(); g.restore();
  }
  g.strokeStyle = 'rgba(110,55,40,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(PX(-.04), Y(-.7)); g.quadraticCurveTo(PX(0), Y(-.74), PX(.04), Y(-.7)); g.stroke();
}

// ---------- saç teli ----------
function tel(noktalar, r0, r1, mat, parent, seg = 18) {
  const egri = new THREE.CatmullRomCurve3(noktalar.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(egri, seg, 1, 7, false);
  const p = geo.attributes.position, tmp = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const ring = Math.floor(i / 8), t = ring / seg; egri.getPointAt(Math.min(1, t), c);
    tmp.fromBufferAttribute(p, i).sub(c); const r = lerp(r0, r1, Math.pow(t, 1.3)) / 1;
    tmp.multiplyScalar(r).add(c); p.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, mat, 0, 0, 0, parent); m.castShadow = true; return m;
}

// ---------- cübbe (torna profili) ----------
function cubbe(profil, renk, cizim, kivrim = 0.035, zOran = 0.74) {
  // profili yüksekliğe göre eşit aralıkla yeniden örnekle → v ≈ yükseklik
  const ys = profil.map(p => p[1]), y0 = ys[0], y1 = ys[ys.length - 1], N = 48, pts = [];
  for (let i = 0; i <= N; i++) { const y = lerp(y0, y1, i / N); let k = 0; while (k < profil.length - 2 && profil[k + 1][1] < y) k++;
    const a = profil[k], b = profil[k + 1], t = (y - a[1]) / (b[1] - a[1] || 1); pts.push(new THREE.Vector2(lerp(a[0], b[0], t), y)); }
  const geo = new THREE.LatheGeometry(pts, 64, Math.PI, Math.PI * 2);
  const p = geo.attributes.position, bel = profil.find(q => q[2] === 'bel')?.[1] ?? y0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    const alt = y < bel ? Math.min(1, (bel - y) / 0.5) : 0.15;
    const k = 1 + kivrim * alt * (Math.sin(a * 9) * .7 + Math.sin(a * 5 + 1) * .3);
    p.setXYZ(i, x * k, y, z * k * zOran);
  }
  geo.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024;
  const g = cv.getContext('2d'); g.fillStyle = renk; g.fillRect(0, 0, 1024, 1024);
  const vy = y => (1 - (y - y0) / (y1 - y0)) * 1024; // yükseklik → doku y
  cizim(g, vy);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return new THREE.Mesh(geo, toon('#ffffff', { map: tex, side: THREE.DoubleSide }));
}

// u: 0.5 = ön orta (Lathe başlangıcı π). 1024 genişlik → ön orta x=512; ±0.1 u ≈ yan.
function yaka(g, vy, boyun, bel, renk, genis, ic) {
  // sol üstü sağa bağlanan çapraz yaka (önce iç giysi üçgeni)
  if (ic) { g.fillStyle = ic; g.beginPath(); g.moveTo(512 - 60, vy(boyun)); g.lineTo(512 + 60, vy(boyun)); g.lineTo(512, vy(lerp(boyun, bel, .4))); g.fill(); }
  g.fillStyle = renk;
  g.beginPath(); g.moveTo(512 + 70, vy(boyun)); g.lineTo(512 + 70 + genis, vy(boyun)); g.lineTo(512 - 70 + genis * .2, vy(bel)); g.lineTo(512 - 70 - genis * .8, vy(bel)); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(512 - 70, vy(boyun)); g.lineTo(512 - 70 - genis, vy(boyun)); g.lineTo(512 - 10, vy(lerp(boyun, bel, .55))); g.lineTo(512 + 10, vy(lerp(boyun, bel, .45))); g.closePath(); g.fill();
}
function kivrimCizgi(g, vy, y0, y1, n, renk) {
  g.strokeStyle = renk; g.lineWidth = 3;
  for (let i = 0; i < n; i++) { const x = Math.random() * 1024; g.beginPath(); g.moveTo(x, vy(y0)); g.lineTo(x + (Math.random() - .5) * 30, vy(y1)); g.stroke(); }
}

// ---------- el ----------
function el(parent, ten, yon) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.SphereGeometry(1, 16, 12), ten, 0, -.045, 0, g).scale.set(.042, .052, .021);
  const parmak = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set((i - 1.5) * .019, -.093, 0); f.rotation.x = .25 + i * .05; g.add(f);
    mesh(new THREE.CapsuleGeometry(.0085, .04 - Math.abs(i - 1.4) * .006, 4, 8), ten, 0, -.025, 0, f);
    parmak.push(f);
  }
  const bas = new THREE.Group(); bas.position.set(yon * -.036, -.04, .012); bas.rotation.z = yon * .7; g.add(bas);
  mesh(new THREE.CapsuleGeometry(.01, .035, 4, 8), ten, 0, -.025, 0, bas);
  g.userData.parmak = parmak; g.userData.bas = bas;
  g.yumruk = (k) => { parmak.forEach(f => f.rotation.x = .25 + k * 1.5); bas.rotation.x = k * .8; };
  return g;
}

// ---------- karakter ----------
export function karakter(o) {
  const ten = toon(o.ten);
  const P = { root: new THREE.Group() };
  P.kalca = new THREE.Group(); P.kalca.position.y = .95; P.root.add(P.kalca);

  // bacaklar / pantolon
  for (const sx of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(sx * .1, 0, 0); P.kalca.add(b);
    mesh(new THREE.CylinderGeometry(.1, .095, .5, 14), toon(o.pantolon), 0, -.22, 0, b);
    mesh(new THREE.CylinderGeometry(.095, .11, .42, 14), toon(o.pantolon), 0, -.62, 0, b);
    mesh(new THREE.CylinderGeometry(.06, .065, .22, 12), toon(o.cizme), 0, -.83, 0, b);
    const ay = mesh(new THREE.SphereGeometry(1, 16, 10), toon(o.cizme), 0, -.92, .05, b); ay.scale.set(.06, .045, .13);
  }
  P.govde = new THREE.Group(); P.govde.position.y = 0; P.kalca.add(P.govde);
  const ust = cubbe(o.profil, o.giysi, (g, vy) => {
    kivrimCizgi(g, vy, o.profil[0][1], .1, 40, o.kivrimRenk);
    yaka(g, vy, .52, .08, o.yaka, 46, o.icGiysi);
    if (o.nakis) { g.strokeStyle = o.nakis; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.arc(512 + s * 170, vy(.34), 50, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(512 + s * 170, vy(.34), 28, Math.PI, Math.PI * 2.6); g.stroke(); } }
    // kuşak
    g.fillStyle = o.kusak; g.fillRect(0, vy(.13), 1024, vy(-.02) - vy(.13));
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, vy(.13), 1024, 6); g.fillRect(0, vy(-.02) - 6, 1024, 6);
    if (o.etekBant) { g.fillStyle = o.etekBant; g.fillRect(0, vy(o.profil[0][1] + .1), 1024, vy(o.profil[0][1]) - vy(o.profil[0][1] + .1)); }
  }, o.kivrim ?? .035);
  ust.castShadow = ust.receiveShadow = true; P.govde.add(ust);
  if (o.toka) { const t = mesh(new THREE.CylinderGeometry(.035, .035, .02, 20), toon(o.toka), 0, .055, .2, P.govde); t.rotation.x = Math.PI / 2; }
  // boyun + kafa
  mesh(new THREE.CylinderGeometry(.046, .055, .11, 14), ten, 0, .555, -.005, P.govde);
  P.bas = new THREE.Group(); P.bas.position.y = .585; P.govde.add(P.bas);
  const S = .118, kafaG = new THREE.Group(); kafaG.position.set(0, .1, .01); kafaG.scale.setScalar(S); P.bas.add(kafaG);
  const cv = document.createElement('canvas'); cv.width = cv.height = C; const cg = cv.getContext('2d');
  const yuzTex = new THREE.CanvasTexture(cv); yuzTex.colorSpace = THREE.SRGBColorSpace; yuzTex.anisotropy = 8;
  const kafa = mesh(kafaGeo(o), toon('#ffffff', { map: yuzTex }), 0, 0, 0, kafaG);
  for (const s of [-1, 1]) { const k = mesh(new THREE.SphereGeometry(1, 14, 10), ten, s * .79, -.02, -.05, kafaG); k.scale.set(.1, .22, .14); k.rotation.y = s * .4; }
  P.ifade = (e) => { yuzCiz(cg, o, e); yuzTex.needsUpdate = true; };
  P.ifade({});
  o.sac(kafaG, P);

  // kollar: omuz → dirsek → el
  const kol = (sx) => {
    const omz = new THREE.Group(); omz.position.set(sx * .2, .46, -.01); P.govde.add(omz);
    const om = mesh(new THREE.SphereGeometry(.066, 14, 10), toon(o.giysi), 0, -.02, 0, omz); om.scale.set(1, .9, 1);
    mesh(new THREE.CylinderGeometry(.064, .06, .29, 14), toon(o.yen), 0, -.145, 0, omz);
    const dir = new THREE.Group(); dir.position.y = -.29; omz.add(dir);
    mesh(new THREE.SphereGeometry(.06, 12, 10), toon(o.yen), 0, 0, 0, dir);
    mesh(new THREE.CylinderGeometry(.058, o.genisYen ?? .1, .25, 16, 1, true), toon(o.yen, { side: THREE.DoubleSide }), 0, -.125, 0, dir);
    if (o.yenBant) mesh(new THREE.TorusGeometry(o.genisYen ?? .1, .012, 6, 20), toon(o.yenBant), 0, -.25, 0, dir).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.03, .034, .14, 10), ten, 0, -.2, 0, dir);
    const bilek = new THREE.Group(); bilek.position.y = -.27; dir.add(bilek);
    const e = el(bilek, ten, sx);
    return { omz, dir, bilek, el: e };
  };
  P.kl = kol(-1); P.kr = kol(1);
  P.kl.omz.rotation.z = -.1; P.kr.omz.rotation.z = .1;
  return P;
}

// ---------- hazır karakterler ----------
export function kaanYap() {
  const sacMat = toon('#16131a');
  return karakter({
    ten: '#e8b590', allik: 'rgba(225,120,100,.22)', iris: ['#7a4a26', '#3b2213'], kasRenk: '#1b130f', dudak: '#b0645a',
    ceneDar: .3, giysi: '#eceef0', yen: '#eceef0', yaka: '#1f5f6e', icGiysi: '#f4e9dc', kusak: '#3e2a22', kivrimRenk: 'rgba(150,160,175,.55)',
    pantolon: '#3f4350', cizme: '#1b1b20', yenBant: '#1f5f6e', genisYen: .072,
    profil: [[.2, -.1], [.19, 0], [.165, .1, 'bel'], [.19, .26], [.21, .38], [.2, .46], [.15, .52], [.065, .56]],
    sac: (k, P) => {
      // kafa derisi örtüsü
      const kap = mesh(new THREE.SphereGeometry(1.05, 48, 32, 0, Math.PI * 2, 0, Math.PI * .55), sacMat, 0, .04, -.04, k);
      kap.scale.set(.84, 1.02, .97); kap.rotation.x = -.28;
      mesh(new THREE.SphereGeometry(1.045, 40, 28, Math.PI, Math.PI, 0, Math.PI * .8), sacMat, 0, .02, -.03, k).scale.set(.84, 1.02, .98);
      // perçemler: alnı çerçeveleyen tutamlar
      const t = [];
      for (const [x0, x1, y1, z1] of [[-.15, -.62, -.05, .55], [.1, .6, -.1, .55], [-.35, -.78, -.55, .3], [.38, .78, -.6, .3], [-.02, -.25, .35, .85], [.05, .28, .3, .85]])
        t.push(tel([[x0 * .6, 1.0, .35], [x0, .85, .75], [(x0 + x1) / 2, .55, .92], [x1, y1, z1]], .1, .02, sacMat, k));
      // yan uzun tutamlar
      for (const s of [-1, 1]) tel([[s * .55, .7, .55], [s * .78, .2, .45], [s * .74, -.5, .35], [s * .66, -1.3, .25]], .11, .03, sacMat, k);
      // arka saç
      for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.2; tel([[Math.sin(a) * .7, .8, -Math.cos(a) * .6], [Math.sin(a) * .9, .1, -Math.cos(a) * .85], [Math.sin(a) * .7, -.6, -Math.cos(a) * .75]], .2, .06, sacMat, k); }
      // atkuyruğu: sallanan zincir
      const bag = mesh(new THREE.TorusGeometry(.12, .045, 8, 16), toon('#1f5f6e'), 0, .62, -.95, k); bag.rotation.x = .9;
      P.kuyruk = []; let par = new THREE.Group(); par.position.set(0, .62, -1.0); k.add(par);
      for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.y = i ? -.55 : 0; par.add(seg);
        for (let j = 0; j < 5; j++) { const a = j / 5 * 6.28; tel([[Math.cos(a) * .05, 0, Math.sin(a) * .05], [Math.cos(a) * .08, -.3, Math.sin(a) * .08], [Math.cos(a) * .06 * (1 - i * .15), -.6, Math.sin(a) * .06]], .11 - i * .015, .09 - i * .016, sacMat, seg, 8); }
        P.kuyruk.push(seg); par = seg; }
      P.kuyruk[0].rotation.x = -.6;
    },
  });
}

export function ustaYap() {
  const sac = toon('#b8b8c0'), sakal = toon('#e4e4ea');
  return karakter({
    ten: '#dca883', allik: 'rgba(200,100,80,.16)', iris: ['#5d3a1e', '#2a180c'], kasRenk: '#c9c9cf', kasKalin: .12, dudak: '#9a5550',
    kirisik: true, yara: true, ceneDar: .22, sakalGolge: 'rgba(150,150,155,.25)',
    giysi: '#1c1922', yen: '#1c1922', yaka: '#8a1822', icGiysi: '#c9a13b', kusak: '#d1a33a', toka: '#1d8a70', nakis: '#c9a13b',
    kivrimRenk: 'rgba(80,70,95,.7)', pantolon: '#1c1922', cizme: '#111114', yenBant: '#c9a13b', genisYen: .095, etekBant: '#8a1822', kivrim: .05,
    profil: [[.36, -.93], [.3, -.55], [.23, -.12], [.205, 0], [.18, .1, 'bel'], [.22, .26], [.245, .38], [.23, .46], [.16, .52], [.07, .56]],
    sac: (k) => {
      const kap = mesh(new THREE.SphereGeometry(1.04, 48, 32, 0, Math.PI * 2, 0, Math.PI * .52), sac, 0, .05, -.04, k);
      kap.scale.set(.84, 1.02, .97); kap.rotation.x = -.38;
      mesh(new THREE.SphereGeometry(1.045, 40, 28, Math.PI, Math.PI, 0, Math.PI * .8), sac, 0, .02, -.03, k).scale.set(.84, 1.02, .98);
      for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; tel([[Math.sin(a) * .5, .95, -Math.cos(a) * .2 + .3], [Math.sin(a) * .7, 1.0, -Math.cos(a) * .55], [Math.sin(a) * .4, 1.1, -.7]], .12, .1, sac, k); }
      mesh(new THREE.SphereGeometry(.28, 16, 12), sac, 0, 1.18, -.4, k);
      const tac = mesh(new THREE.CylinderGeometry(.16, .2, .25, 16), toon('#d1a33a'), 0, 1.38, -.4, k);
      mesh(new THREE.BoxGeometry(.9, .07, .1), toon('#d1a33a'), 0, 1.3, -.4, k);
      // sakal: tel tel, çeneden göğse
      for (let i = 0; i < 13; i++) { const x = (i / 12 - .5) * 1.0;
        tel([[x * .75, -.62 + Math.abs(x) * .25, .7 - Math.abs(x) * .3], [x * .6, -1.05, .72 - Math.abs(x) * .2], [x * .35, -1.6 - (1 - Math.abs(x)) * .45, .55]], .1, .025, sakal, k); }
      // bıyık
      for (const s of [-1, 1]) tel([[s * .04, -.43, .97], [s * .25, -.48, .9], [s * .38, -.68, .78], [s * .42, -1.0, .66]], .055, .015, sakal, k);
      // favori
      for (const s of [-1, 1]) tel([[s * .76, .3, .1], [s * .78, -.2, .25], [s * .6, -.65, .45]], .14, .08, sac, k);
    },
  });
}
