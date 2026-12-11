// Kırık Mühür — 10 saniyelik örnek bölüm.
// Kenar çizgili, düz tonlu (cel-shading) 3D tarikat avlusu; her şey kodla üretilir.
import * as THREE from 'three';

const W = 1080, H = 1920;
const ENV = await (await fetch('ses/zarf.json')).json();   // ağız senkronu için ses zarfı (30 fps)
const OFS = { usta: 0.45, kahraman_ic: 3.55, kahraman: 6.85 }; // replik başlangıçları (sn)

// ---------- yardımcılar ----------
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

const grad = (() => {
  const d = new Uint8Array([105, 105, 105, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const flat = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}

// ---------- doku çizimleri ----------
const texTas = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#d9d4cc'; g.fillRect(0, 0, w, h);
  const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 205 + Math.floor(rnd() * 22);
    g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    if (rnd() < .3) { g.strokeStyle = 'rgba(120,110,100,.35)'; g.lineWidth = 2; g.beginPath();
      g.moveTo(i * s + rnd() * s, j * s + rnd() * s); g.lineTo(i * s + rnd() * s, j * s + rnd() * s); g.stroke(); }
  }
  g.strokeStyle = '#8f877e'; g.lineWidth = 5;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
}, [26, 26]);

const texKaya = canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = '#b9b9bf'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 46) {
    let x = -rnd() * 80;
    while (x < w) { const bw = 70 + rnd() * 90, v = 168 + rnd() * 30;
      g.fillStyle = `rgb(${v},${v},${v + 6})`; g.fillRect(x + 3, y + 3, bw - 6, 40);
      g.strokeStyle = '#7d7d88'; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, bw - 4, 42); x += bw; }
  }
}, [2, 2]);

const texKagit = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f3eee4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#4a2c23'; g.lineWidth = 7;
  const c = 5;
  for (let i = 0; i <= c; i++) { const p = i * w / c; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  g.lineWidth = 16; g.strokeRect(0, 0, w, h);
}, [1, 1]);

const texCati = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3d4a5c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#26303d'; g.lineWidth = 6;
  for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, [6, 2]);

function sancakTex() {
  return canvasTex(256, 1024, (g, w, h) => {
    g.fillStyle = '#b3141f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e9b949'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    // özgün amblem: kırık mühür (çatlaklı halka + alev)
    g.lineWidth = 14; g.beginPath(); g.arc(w / 2, 260, 78, 0.3, Math.PI * 2 - 0.3); g.stroke();
    g.beginPath(); g.moveTo(w / 2 + 70, 240); g.lineTo(w / 2 + 30, 268); g.lineTo(w / 2 + 62, 290); g.lineTo(w / 2 + 40, 320); g.stroke();
    g.fillStyle = '#e9b949'; g.beginPath(); g.moveTo(w / 2, 200); g.quadraticCurveTo(w / 2 + 40, 270, w / 2, 310);
    g.quadraticCurveTo(w / 2 - 40, 270, w / 2, 200); g.fill();
    g.fillRect(w / 2 - 8, 420, 16, 440);
    for (let i = 0; i < 4; i++) g.fillRect(w / 2 - 50, 470 + i * 110, 100, 14);
  });
}

// ---------- sahne ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const gokTex = canvasTex(8, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#2f7fd9'); gr.addColorStop(.55, '#6eaef0'); gr.addColorStop(1, '#cfe6fb');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
scene.background = gokTex;

const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);

scene.add(new THREE.HemisphereLight('#dbeaff', '#b9a68e', 1.3));
const gunes = new THREE.DirectionalLight('#fff3df', 2.6);
gunes.position.set(-18, 30, 14); gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
gunes.shadow.bias = -0.0008;
scene.add(gunes);

// zemin
const zemin = mesh(new THREE.PlaneGeometry(180, 180), toon('#ffffff', { map: texTas }));
zemin.rotation.x = -Math.PI / 2; zemin.castShadow = false; scene.add(zemin);

// kaya dağlar
function kayaDag(x, z, r, h) {
  const geo = new THREE.CylinderGeometry(r * 0.55, r, h, 7, 5);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = 1 + (rnd() - .5) * 0.22;
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y + (y > h / 2 - .1 ? (rnd() - .5) * h * .08 : 0));
  }
  geo.computeVertexNormals();
  const m = mesh(geo, toon('#ffffff', { map: texKaya, flatShading: true }), x, h / 2 - 2, z);
  m.castShadow = false; scene.add(m);
  // tepede yeşillik
  const t = mesh(new THREE.SphereGeometry(r * .5, 8, 5), toon('#5f9b4c', { flatShading: true }), x, h - 2 + r * .05, z);
  t.scale.y = .35; t.castShadow = false; scene.add(t);
}
[[-38, -95, 16, 85], [-12, -118, 22, 110], [22, -100, 15, 78], [48, -80, 18, 95], [-60, -60, 14, 70],
 [-40, 95, 18, 90], [-8, 120, 22, 115], [28, 100, 16, 82], [62, 70, 15, 72], [-70, 30, 14, 62], [75, -20, 16, 68]]
  .forEach(a => kayaDag(...a));

// bulutlar
function bulut(x, y, z, s) {
  const g = new THREE.Group(); const m = toon('#ffffff');
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(1, 14, 10), m, (i - 2.5) * 1.3 * s, (rnd() - .3) * s * .8, rnd() * s, g);
    b.scale.setScalar(s * (1 + rnd() * .7)); b.castShadow = false; }
  g.position.set(x, y, z); scene.add(g); return g;
}
const bulutlar = [bulut(-30, 70, -150, 6), bulut(35, 85, -160, 7), bulut(-5, 95, -170, 5), bulut(25, 62, 150, 7), bulut(-30, 80, 160, 6), bulut(5, 100, 170, 5)];

// basit bina parçaları
const kirmizi = toon('#c0222c'), kirmiziKoyu = toon('#8e1820'), altin = toon('#e2b143'), beyazTas = toon('#efebe4'),
  catiMat = toon('#ffffff', { map: texCati }), ahsap = toon('#5a3427');

function cati(w, d, h, parent, y) {
  // çift katlı kalkık saçaklı çatı: kesik piramitler
  const g = new THREE.Group();
  const alt = mesh(new THREE.CylinderGeometry(.5, .72, 1, 4, 1), catiMat, 0, 0, 0, g);
  alt.rotation.y = Math.PI / 4; alt.scale.set(w * 1.05, h * .55, d * 1.25);
  const ust = mesh(new THREE.CylinderGeometry(.18, .5, 1, 4, 1), catiMat, 0, h * .5, 0, g);
  ust.rotation.y = Math.PI / 4; ust.scale.set(w * .95, h * .55, d * 1.05);
  mesh(new THREE.BoxGeometry(w * .62, h * .12, .3), toon('#26303d'), 0, h * .8, 0, g);
  // saçak bandı
  mesh(new THREE.BoxGeometry(w * 1.02, .35, d * .92), kirmizi, 0, -h * .3, 0, g);
  mesh(new THREE.BoxGeometry(w * 1.03, .12, d * .93), altin, 0, -h * .3 + .2, 0, g);
  g.position.y = y; parent.add(g); return g;
}

function salon(w, d, hgt, opts = {}) {
  const g = new THREE.Group();
  // duvar: kâğıt pencere dokusu
  const kag = texKagit.clone(); kag.needsUpdate = true; kag.repeat.set(Math.round(w / 2.2), Math.round(hgt / 2.4));
  mesh(new THREE.BoxGeometry(w, hgt, d), [toon('#f3eee4'), toon('#f3eee4'), beyazTas, beyazTas, toon('#fff', { map: kag }), toon('#f3eee4')], 0, hgt / 2, 0, g);
  // sütunlar
  const n = opts.sutun ?? Math.max(3, Math.round(w / 3.2));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + .3 + i * (w - .6) / (n - 1);
    mesh(new THREE.CylinderGeometry(.28, .3, hgt + .2, 12), kirmizi, x, hgt / 2, d / 2 + .9, g);
    mesh(new THREE.CylinderGeometry(.42, .42, .25, 12), beyazTas, x, .12, d / 2 + .9, g);
  }
  // korkuluk (balkon) varsa
  if (opts.korkuluk) {
    const y = opts.korkuluk;
    mesh(new THREE.BoxGeometry(w + .4, .3, 1.6), ahsap, 0, y, d / 2 + .8, g);
    mesh(new THREE.BoxGeometry(w + .4, .12, .12), kirmizi, 0, y + .9, d / 2 + 1.55, g);
    for (let x = -w / 2; x <= w / 2; x += .6) mesh(new THREE.BoxGeometry(.08, .9, .08), kirmizi, x, y + .45, d / 2 + 1.55, g);
  }
  cati(w + 2.6, d + 3.2, 3.4, g, hgt + 1.2);
  // fenerler
  for (let i = 0; i < (opts.fener ?? 2); i++) {
    const x = (i / Math.max(1, (opts.fener ?? 2) - 1) - .5) * w * .7;
    const f = mesh(new THREE.SphereGeometry(.32, 14, 10), flat('#ff5a3c'), x, hgt - .2, d / 2 + 1.5, g); f.scale.y = 1.3;
  }
  return g;
}

// ana tapınak (usta burada durur) — merdivenli platform üstünde
const TAP_Z = -15;
const tapinak = new THREE.Group(); tapinak.position.set(0, 0, TAP_Z); scene.add(tapinak);
mesh(new THREE.BoxGeometry(22, 2.2, 9), beyazTas, 0, 1.1, -1, tapinak);
mesh(new THREE.BoxGeometry(22.3, .2, 9.3), toon('#d8d2c8'), 0, 2.2, -1, tapinak);
for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(7, 2.2 - i * .275, .45), beyazTas, 0, (2.2 - i * .275) / 2, 3.5 + .225 + i * .45, tapinak);
// merdiven yan taş korkuluklar
for (const sx of [-1, 1]) {
  const k = mesh(new THREE.BoxGeometry(.5, .8, 4), beyazTas, sx * 3.75, 1.3, 5.2, tapinak); k.rotation.x = -.48;
  for (let i = 0; i < 2; i++) mesh(new THREE.BoxGeometry(10, .7, .4), beyazTas, sx * 8, 2.55, 3.4, tapinak);
}
const anaSalon = salon(15, 5, 6.5, { sutun: 6, fener: 3 }); anaSalon.position.set(0, 2.2, -2.5); tapinak.add(anaSalon);
// cephe amblemi
const amblem = mesh(new THREE.CircleGeometry(1.15, 32), toon('#ffffff', { map: canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b3141f'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#e9b949'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 82, .35, Math.PI * 2 - .35); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(205, 115); g.lineTo(165, 135); g.lineTo(195, 152); g.lineTo(172, 182); g.stroke();
  g.fillStyle = '#e9b949'; g.beginPath(); g.moveTo(128, 70); g.quadraticCurveTo(175, 140, 128, 175); g.quadraticCurveTo(81, 140, 128, 70); g.fill();
}) }), 0, 2.2 + 7.4, TAP_Z - 2.5 + 2.62);
amblem.castShadow = false;

// yan salonlar (iki katlı, balkonlu)
for (const sx of [-1, 1]) for (const [z, w] of [[-4, 14], [12, 12]]) {
  const s = salon(w, 5, 7.5, { korkuluk: 3.6, fener: 2 });
  s.position.set(sx * 17, 0, z); s.rotation.y = -sx * Math.PI / 2; scene.add(s);
}
// giriş kapısı (kahramanın arkasında, +z)
const kapi = new THREE.Group(); kapi.position.set(0, 0, 22); kapi.rotation.y = Math.PI; scene.add(kapi);
for (const sx of [-1, 1]) for (const ix of [2.4, 5.6]) mesh(new THREE.CylinderGeometry(.42, .45, 8, 14), kirmizi, sx * ix, 4, 0, kapi);
mesh(new THREE.BoxGeometry(14, .8, 1.2), kirmizi, 0, 7.2, 0, kapi);
mesh(new THREE.BoxGeometry(14.2, .16, 1.25), altin, 0, 6.7, 0, kapi);
cati(16, 4, 3, kapi, 8.6);
const kapiYazi = mesh(new THREE.PlaneGeometry(4.2, 1.3), toon('#fff', { map: canvasTex(512, 160, (g, w, h) => {
  g.fillStyle = '#26303d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9b949'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#e9b949'; g.font = 'bold 74px serif'; g.textAlign = 'center'; g.fillText('◈  MÜHÜR  ◈', w / 2, 108);
}) }), 0, 5.9, -.65, kapi);
kapiYazi.rotation.y = Math.PI;
// arka duvar
for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(9, 3.2, .8), beyazTas, sx * 11, 1.6, 22, scene);

// sancaklar (dalgalanan)
const sancaklar = [];
function sancak(x, z, h = 9) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(.09, .11, h, 8), ahsap, 0, h / 2, 0, g);
  mesh(new THREE.SphereGeometry(.2, 10, 8), altin, 0, h + .1, 0, g);
  mesh(new THREE.BoxGeometry(1.7, .1, .1), ahsap, .75, h - .3, 0, g);
  const geo = new THREE.PlaneGeometry(1.5, 5.2, 8, 16);
  const m = mesh(geo, toon('#fff', { map: sancakTex(), side: THREE.DoubleSide }), .8, h - .35 - 2.6, 0, g);
  m.userData.base = Float32Array.from(geo.attributes.position.array);
  sancaklar.push({ m, ph: rnd() * 6 }); return g;
}
[[-5.2, -9.5], [5.2, -9.5], [-11, 4], [11, 4], [-11, -6], [11, -6], [-4, 18], [4, 18]].forEach(([x, z]) => sancak(x, z));

// çam ağaçları (katmanlı bonsai tarzı + konik)
function cam(x, z, s = 1, tip = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  mesh(new THREE.CylinderGeometry(.18, .28, 3.2, 8), ahsap, 0, 1.6, 0, g);
  const yesil = toon(tip ? '#3f7d3c' : '#4c8f45');
  if (!tip) for (let i = 0; i < 4; i++) { const k = mesh(new THREE.CylinderGeometry(1.6 - i * .3, 1.9 - i * .32, .55, 12), yesil, (i % 2 ? .25 : -.2), 2.1 + i * .9, 0, g); }
  else for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(1.8 - i * .4, 2.4, 9), yesil, 0, 2.6 + i * 1.3, 0, g);
  return g;
}
[[-9, -12, 1.2], [9, -12, 1.2], [-13.5, 9, 1.1], [13.5, 9, 1.1], [-7.5, 20, 1], [7.5, 20, 1]].forEach(a => cam(...a));
for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, r = 28 + rnd() * 10; cam(Math.cos(a) * r, Math.sin(a) * r, 1.5 + rnd(), 1); }

// mangallar (ateşli)
const alevler = [];
function mangal(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(.12, .2, 1.3, 8), toon('#2b2b30'), 0, .65, 0, g);
  mesh(new THREE.CylinderGeometry(.95, .4, .6, 16), toon('#2b2b30'), 0, 1.55, 0, g);
  mesh(new THREE.TorusGeometry(.95, .07, 6, 20), altin, 0, 1.85, 0, g).rotation.x = Math.PI / 2;
  const al = new THREE.Group(); al.position.y = 1.85; g.add(al);
  for (let i = 0; i < 6; i++) {
    const c = mesh(new THREE.ConeGeometry(.35 - i * .03, 1.4, 8), flat(i % 2 ? '#ffd34d' : '#ff8a1f'), (rnd() - .5) * .6, .6, (rnd() - .5) * .6, al);
    c.castShadow = false; c.userData.ph = rnd() * 6;
  }
  const isik = new THREE.PointLight('#ffae4a', 6, 9, 1.6); isik.position.y = 2.6; g.add(isik);
  alevler.push(al);
}
mangal(-6.5, -7.8); mangal(6.5, -7.8);

// silah rafı (sol)
const raf = new THREE.Group(); raf.position.set(-12, 0, 0); raf.rotation.y = Math.PI / 2; scene.add(raf);
mesh(new THREE.BoxGeometry(3.4, .14, .5), ahsap, 0, 2.4, 0, raf); mesh(new THREE.BoxGeometry(3.4, .14, .5), ahsap, 0, .5, 0, raf);
for (let i = 0; i < 6; i++) { const m = mesh(new THREE.CylinderGeometry(.035, .035, 2.6, 6), toon('#8a6a4a'), -1.4 + i * .56, 1.6, .1, raf); m.rotation.z = .12; }

// ---------- karakterler ----------
const ten = toon('#eab48d'), tenKoyu = toon('#d79c74');

function yuz(head, o) {
  // gözler, kaşlar, ağız — duygu bunlarla taşınır
  const f = {};
  const goz = (sx) => {
    const g = new THREE.Group(); g.position.set(sx * .085, .02, .175); head.add(g);
    const ak = mesh(new THREE.SphereGeometry(.042, 16, 12), flat('#fbfbf7'), 0, 0, 0, g); ak.scale.set(1.25, .8, .5);
    const ir = mesh(new THREE.SphereGeometry(.028, 14, 10), flat(o.goz || '#3a2418'), 0, 0, .014, g); ir.scale.set(1, 1.05, .5);
    const pu = mesh(new THREE.SphereGeometry(.013, 10, 8), flat('#0b0706'), 0, 0, .024, g);
    const pa = mesh(new THREE.SphereGeometry(.0055, 6, 6), flat('#ffffff'), .01, .012, .03, g);
    const ust = mesh(new THREE.BoxGeometry(.11, .012, .03), flat('#1b120e'), 0, .033, .012, g); // kirpik çizgisi
    [ak, ir, pu, pa, ust].forEach(m => m.castShadow = false);
    return { g, ir, pu, pa, ust };
  };
  f.gl = goz(-1); f.gr = goz(1);
  const kas = (sx) => { const k = mesh(new THREE.BoxGeometry(.1, .018, .03), flat(o.kas || '#1d1410'), sx * .088, .085, .178, head); k.castShadow = false; return k; };
  f.kl = kas(-1); f.kr = kas(1);
  const burun = mesh(new THREE.ConeGeometry(.026, .08, 8), tenKoyu, 0, -.035, .2, head); burun.rotation.x = Math.PI / 2 + .35;
  f.agiz = mesh(new THREE.SphereGeometry(.04, 14, 8), flat('#5a1c1c'), 0, -.105, .182, head);
  f.agiz.scale.set(1, .12, .4); f.agiz.castShadow = false;
  f.dudak = mesh(new THREE.BoxGeometry(.07, .008, .02), flat('#7a3530'), 0, -.1, .19, head); f.dudak.castShadow = false;
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(.035, 10, 8), ten, sx * .2, 0, 0, head).scale.set(.5, 1, .8);
  return f;
}

function karakter(o) {
  const root = new THREE.Group();
  const P = { root };
  P.kalca = new THREE.Group(); P.kalca.position.y = .98; root.add(P.kalca);
  // bacaklar
  for (const sx of [-1, 1]) {
    const b = mesh(new THREE.CylinderGeometry(.15, .11, .88, 12), toon(o.pantolon), sx * .12, -.47, 0, P.kalca);
    mesh(new THREE.CylinderGeometry(.1, .12, .3, 12), toon('#1c1c22'), sx * .12, -.86, .02, P.kalca);
    mesh(new THREE.BoxGeometry(.17, .09, .3), toon('#1c1c22'), sx * .12, -.94, .07, P.kalca);
  }
  if (o.etek) { // uzun cübbe eteği
    mesh(new THREE.CylinderGeometry(.27, .46, .95, 18, 1, true), toon(o.etek, { side: THREE.DoubleSide }), 0, -.45, 0, P.kalca);
  }
  P.govde = new THREE.Group(); P.govde.position.y = .02; P.kalca.add(P.govde);
  mesh(new THREE.CylinderGeometry(.27, .22, .62, 16), toon(o.ust), 0, .3, 0, P.govde);
  // yaka (V)
  const yaka = mesh(new THREE.CylinderGeometry(.24, .24, .5, 3, 1, true), toon(o.yaka, { side: THREE.DoubleSide }), 0, .38, .13, P.govde);
  yaka.scale.set(.5, 1, .12); yaka.rotation.z = Math.PI;
  if (o.ic) { const ic = mesh(new THREE.CylinderGeometry(.1, .01, .32, 3), toon(o.ic), 0, .46, .23, P.govde); ic.rotation.z = Math.PI; ic.scale.z = .2; }
  mesh(new THREE.CylinderGeometry(.235, .235, .12, 16), toon(o.kusak), 0, .04, 0, P.govde);
  if (o.toka) mesh(new THREE.CylinderGeometry(.05, .05, .05, 12), toon(o.toka), 0, .04, .235, P.govde).rotation.x = Math.PI / 2;
  if (o.omuz) for (const sx of [-1, 1]) { const om = mesh(new THREE.SphereGeometry(.17, 14, 10), toon(o.omuz), sx * .3, .55, 0, P.govde); om.scale.set(1.15, .7, 1); }
  // boyun + kafa
  mesh(new THREE.CylinderGeometry(.065, .075, .14, 10), ten, 0, .66, 0, P.govde);
  P.bas = new THREE.Group(); P.bas.position.y = .86; P.govde.add(P.bas);
  const kafa = mesh(new THREE.SphereGeometry(.2, 28, 22), ten, 0, 0, 0, P.bas); kafa.scale.set(.92, 1.1, .97);
  const cene = mesh(new THREE.SphereGeometry(.13, 16, 12), ten, 0, -.11, .05, P.bas); cene.scale.set(1, .8, .9);
  P.yuz = yuz(P.bas, o);
  o.sac(P.bas, P);
  // kollar
  const kol = (sx) => {
    const omz = new THREE.Group(); omz.position.set(sx * .31, .52, 0); P.govde.add(omz);
    mesh(new THREE.CylinderGeometry(.075, .065, .32, 10), toon(o.kol || o.ust), 0, -.16, 0, omz);
    const dir = new THREE.Group(); dir.position.y = -.32; omz.add(dir);
    mesh(new THREE.CylinderGeometry(.065, .1, .28, 10), toon(o.kol || o.ust), 0, -.13, 0, dir);
    if (o.bileklik) mesh(new THREE.CylinderGeometry(.068, .068, .07, 10), toon(o.bileklik), 0, -.23, 0, dir);
    const el = mesh(new THREE.SphereGeometry(.058, 12, 10), ten, 0, -.32, .01, dir); el.scale.set(.85, 1.2, .7);
    const bas = mesh(new THREE.CylinderGeometry(.02, .02, .08, 6), ten, sx * -.04, -.3, .04, dir); bas.rotation.z = sx * .6;
    return { omz, dir, el };
  };
  P.kl = kol(-1); P.kr = kol(1);
  P.kl.omz.rotation.z = -.12; P.kr.omz.rotation.z = .12;
  return P;
}

// KAHRAMAN — Kaan: genç, siyah atkuyruklu, beyaz tunik + petrol yeşili yaka
const kaan = karakter({
  ust: '#eef0f2', yaka: '#1f6f78', ic: '#f6d3b5', kusak: '#4a3326', pantolon: '#4b4f5c', kol: '#eef0f2', bileklik: '#1f6f78',
  goz: '#3b2416',
  sac: (bas, P) => {
    const s = toon('#17141a');
    const kap = mesh(new THREE.SphereGeometry(.215, 26, 18, 0, Math.PI * 2, 0, Math.PI * .56), s, 0, .025, -.012, bas); kap.scale.set(.96, 1.12, 1.02);
    const arka = mesh(new THREE.SphereGeometry(.2, 20, 14), s, 0, .0, -.06, bas); arka.scale.set(.95, 1.05, .9);
    for (const [x, r, l] of [[-.12, .3, .2], [.13, -.28, .22], [-.04, .1, .14], [.05, -.12, .13]]) {
      const p = mesh(new THREE.BoxGeometry(.05, l, .03), s, x, .08 - l * .3, .17, bas); p.rotation.z = r;
    }
    for (const sx of [-1, 1]) { const y = mesh(new THREE.BoxGeometry(.04, .32, .04), s, sx * .17, -.1, .06, bas); y.rotation.z = sx * -.08; }
    const bag = mesh(new THREE.TorusGeometry(.045, .02, 8, 14), toon('#1f6f78'), 0, .17, -.15, bas); bag.rotation.x = -.6;
    // atkuyruğu: zincir halinde sallanır
    P.kuyruk = []; let par = new THREE.Group(); par.position.set(0, .18, -.17); bas.add(par);
    for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.y = i ? -.13 : 0; par.add(seg);
      mesh(new THREE.CylinderGeometry(.05 - i * .007, .045 - i * .007, .14, 8), s, 0, -.07, 0, seg); P.kuyruk.push(seg); par = seg; }
    P.kuyruk[0].rotation.x = -2.5;
  },
});
// kahramanın kılıcı (düz jian)
const kilic = new THREE.Group(); kaan.kr.dir.add(kilic); kilic.position.set(0, -.33, .02);
mesh(new THREE.CylinderGeometry(.022, .022, .22, 8), toon('#2a1c18'), 0, 0, 0, kilic);
mesh(new THREE.BoxGeometry(.2, .035, .06), altin, 0, -.12, 0, kilic);
const bicak = mesh(new THREE.BoxGeometry(.045, .95, .012), toon('#d8e2ea'), 0, -.6, 0, kilic);
const parilti = mesh(new THREE.SphereGeometry(.12, 10, 8), flat('#ffffff', { transparent: true, opacity: 0 }), 0, -.95, 0, kilic); parilti.castShadow = false;
kaan.root.position.set(0, 0, -1.5); kaan.root.rotation.y = Math.PI; scene.add(kaan.root);

// USTA — Kara Doğan: kır saçlı, topuzlu, keskin sakallı tarikat lideri
const usta = karakter({
  ust: '#1d1a26', yaka: '#7c1520', ic: '#c9a13b', kusak: '#d4a23a', toka: '#1f8a72', pantolon: '#1d1a26', etek: '#1d1a26',
  kol: '#1d1a26', omuz: '#2b2535', bileklik: '#7c1520', goz: '#2a1a10', kas: '#9a9aa2',
  sac: (bas) => {
    const s = toon('#a9a9b2');
    const kap = mesh(new THREE.SphereGeometry(.212, 26, 18, 0, Math.PI * 2, 0, Math.PI * .5), s, 0, .03, -.02, bas); kap.scale.set(.96, 1.1, 1.02);
    mesh(new THREE.SphereGeometry(.2, 18, 12), s, 0, -.01, -.07, bas).scale.set(.95, 1, .85);
    mesh(new THREE.SphereGeometry(.075, 14, 10), s, 0, .25, -.02, bas);
    mesh(new THREE.CylinderGeometry(.05, .06, .05, 10), altin, 0, .3, -.02, bas);
    mesh(new THREE.BoxGeometry(.28, .02, .02), altin, 0, .27, -.02, bas);
    const sakal = mesh(new THREE.ConeGeometry(.09, .26, 10), toon('#d2d2d8'), 0, -.24, .1, bas); sakal.rotation.x = Math.PI - .25;
    for (const sx of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(.012, .02, .14, 6), toon('#d2d2d8'), sx * .055, -.13, .19, bas); b.rotation.z = sx * 1.1; }
    for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(.12, 12, 10), toon('#c4c4cc'), sx * .12, -.12, .07, bas).scale.set(.45, .85, .55);
    // yara izi (sol göz)
    const iz = mesh(new THREE.BoxGeometry(.01, .13, .01), flat('#8a4a3a'), -.085, .03, .2, bas); iz.rotation.z = .3;
  },
});
usta.root.scale.setScalar(1.08);
usta.root.position.set(0, 2.2, TAP_Z + 3.3); scene.add(usta.root);

// seyirci öğrenciler
const kalabalik = [];
const renkler = ['#5a6478', '#7d8597', '#2e3a4f', '#8c2a2a', '#3d5c4f', '#6b6f7a'];
for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(); const c = renkler[Math.floor(rnd() * renkler.length)];
  mesh(new THREE.CylinderGeometry(.22, .33, 1.3, 10), toon(c), 0, .65, 0, g);
  mesh(new THREE.CylinderGeometry(.2, .22, .45, 10), toon(c), 0, 1.45, 0, g);
  mesh(new THREE.SphereGeometry(.15, 12, 10), ten, 0, 1.8, 0, g);
  mesh(new THREE.SphereGeometry(.16, 12, 8, 0, 6.3, 0, 1.6), toon('#17141a'), 0, 1.82, -.01, g);
  mesh(new THREE.SphereGeometry(.06, 8, 6), toon('#17141a'), 0, 1.98, -.04, g);
  g.position.set(sx * (8.2 + r * .9 + rnd() * .3), 0, -9 + i * 1.35 + rnd() * .3);
  g.rotation.y = -sx * Math.PI / 2 + (rnd() - .5) * .4; g.scale.setScalar(.95 + rnd() * .12);
  scene.add(g); kalabalik.push({ g, ph: rnd() * 6 });
}

// ---------- mürekkep konturu + gren (son işlem) ----------
const rtRenk = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNorm = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType) });
rtNorm.depthTexture.format = THREE.DepthFormat;
const normMat = new THREE.MeshNormalMaterial();
const post = new THREE.ShaderMaterial({
  uniforms: { tRenk: { value: rtRenk.texture }, tNorm: { value: rtNorm.texture }, tDer: { value: rtNorm.depthTexture },
    px: { value: new THREE.Vector2(1 / W, 1 / H) }, near: { value: .1 }, far: { value: 400 }, zaman: { value: 0 },
    soluk: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `
    uniform sampler2D tRenk, tNorm, tDer; uniform vec2 px; uniform float near, far, zaman, soluk; varying vec2 vUv;
    float w(vec2 u){ float d=texture2D(tDer,u).x; float z=(near*far)/(far-d*(far-near)); return 1.0/z; }
    vec3 n(vec2 u){ return texture2D(tNorm,u).xyz*2.-1.; }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 o=px*1.6;
      float wc=w(vUv), wl=w(vUv-vec2(o.x,0.)), wr=w(vUv+vec2(o.x,0.)), wd=w(vUv-vec2(0.,o.y)), wu=w(vUv+vec2(0.,o.y));
      float lap=(abs(wl+wr-2.*wc)+abs(wu+wd-2.*wc))/max(wc,1e-4);
      float ed=smoothstep(.035,.09,lap);
      vec3 nc=n(vUv);
      float en=max(max(length(nc-n(vUv-vec2(o.x,0.))),length(nc-n(vUv+vec2(o.x,0.)))),max(length(nc-n(vUv-vec2(0.,o.y))),length(nc-n(vUv+vec2(0.,o.y)))));
      en=smoothstep(.45,.75,en);
      float dist=1.0/wc; float fade=1.-smoothstep(60.,160.,dist)*.7;
      float e=max(ed,en)*fade;
      vec3 c=texture2D(tRenk,vUv).rgb;
      // hafif soluk, sicak sinematik renk
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.92); c=mix(c,c*vec3(1.03,1.0,.95),.5);
      vec3 ani=mix(vec3(l),vec3(.55,.62,.75)*l*1.3,.6); c=mix(c,ani,soluk);
      c=mix(c,vec3(.10,.08,.09),e*.92);
      vec2 v=vUv-.5; c*=1.-dot(v,v)*.55;
      c+= (h(vUv*vec2(1080.,1920.)+zaman)-.5)*.045;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
});
const postSahne = new THREE.Scene(); const postKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postSahne.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

// ---------- animasyon ----------
const $ = id => document.getElementById(id);
function zarf(ad, t) { const a = ENV[ad]; const i = Math.floor((t - OFS[ad]) * 30); return i >= 0 && i < a.length ? a[i] : 0; }

function ifade(P, e) {
  const f = P.yuz;
  f.kl.position.y = f.kr.position.y = .085 + (e.kasY || 0);
  f.kl.rotation.z = -(e.kasA || 0); f.kr.rotation.z = (e.kasA || 0);
  const gy = e.goz ?? 1;
  for (const g of [f.gl, f.gr]) { g.g.scale.y = gy; g.ir.position.x = g.pu.position.x = (e.bakX || 0) * .012; g.ir.position.y = g.pu.position.y = (e.bakY || 0) * .01; }
  f.agiz.scale.y = .12 + (e.agiz || 0) * .75; f.agiz.scale.x = 1 - (e.agiz || 0) * .25 + (e.gulum || 0) * .3;
  f.agiz.position.y = -.105 - (e.agiz || 0) * .012;
  f.dudak.visible = (e.agiz || 0) < .15;
  f.dudak.rotation.z = 0; f.dudak.scale.x = 1 + (e.gulum || 0) * .4;
}
function kirp(t, ph) { const k = (t + ph) % 3.1; return k < .12 ? .1 : 1; }

const kesitler = [ // [baş, son]
  [0, 3.4], [3.4, 6.7], [6.7, 9.2],
];

window.renderAt = (t) => {
  // genel ortam
  for (const s of sancaklar) {
    const p = s.m.geometry.attributes.position, b = s.m.userData.base;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const k = (x + .75) / 1.5;
      p.setZ(i, Math.sin(t * 3.2 + s.ph + x * 2.5 + y * .6) * .16 * k + Math.sin(t * 1.7 + y) * .05); }
    p.needsUpdate = true; s.m.geometry.computeVertexNormals();
  }
  for (const al of alevler) al.children.forEach((c, i) => { if (c.isMesh) { const k = 1 + .25 * Math.sin(t * 17 + c.userData.ph * 3) + .15 * Math.sin(t * 29 + i);
    c.scale.set(1, k, 1); c.position.y = .6 * k; } });
  bulutlar.forEach((b, i) => b.position.x += 0); // sabit tutulur (ölçek çok büyük)
  bulutlar.forEach((b, i) => b.rotation.y = Math.sin(t * .1 + i) * .02);
  for (const k of kalabalik) k.g.position.y = Math.max(0, Math.sin(t * 2 + k.ph)) * .02;

  // USTA: nefes, işaret hareketi, konuşma
  const um = zarf('usta', t);
  usta.govde.scale.y = 1 + Math.sin(t * 2.1) * .008;
  const isaret = ease((t - 1.1) / .5) - ease((t - 3.0) / .5);
  usta.kr.omz.rotation.x = -1.05 * isaret; usta.kr.omz.rotation.z = .12 + .15 * isaret; usta.kr.dir.rotation.x = -.25 * isaret;
  usta.kl.omz.rotation.z = -.55; usta.kl.dir.rotation.x = -1.6; usta.kl.omz.rotation.x = .25; // sol el belde
  usta.bas.rotation.x = -.12 + Math.sin(t * 6) * um * .03; usta.bas.rotation.y = .06;
  usta.root.rotation.y = 0;
  ifade(usta, { kasA: .28, kasY: -.008, goz: .78 * kirp(t, .4), agiz: um * .9, bakY: -1.2 });

  // KAAN
  const km = zarf('kahraman', t);
  kaan.govde.scale.y = 1 + Math.sin(t * 2.6) * .01;
  const kaldir = ease((t - 7.15) / .55);
  kaan.kr.omz.rotation.x = lerp(-.15, -1.55, kaldir); kaan.kr.omz.rotation.z = lerp(.18, .05, kaldir);
  kaan.kr.dir.rotation.x = lerp(-.25, 0, kaldir);
  kilic.rotation.x = lerp(.3, -.15, kaldir); kilic.rotation.z = 0;
  kaan.kl.omz.rotation.z = -.18; kaan.kl.dir.rotation.x = -.2;
  kaan.bas.rotation.x = lerp(.06, -.05, ease((t - 3.4) / 1));
  kaan.govde.rotation.y = .12 * kaldir;
  const sok = ease((t - 4.9) / .35); // "beni öldüren ses" — gözler büyür
  if (t < 6.7) ifade(kaan, { kasA: lerp(-.05, -.32, sok), kasY: lerp(0, .022, sok), goz: lerp(1, 1.28, sok) * kirp(t, 1.3), agiz: .08 * sok, bakY: 1, bakX: lerp(0, .3, sok) });
  else ifade(kaan, { kasA: .32, kasY: -.012, goz: .82 * kirp(t, 1.3), agiz: km * .85, bakY: .6 });
  kaan.kuyruk.forEach((s, i) => { if (i) s.rotation.x = .12 + Math.sin(t * 2.2 - i * .7) * .06 + kaldir * .08 * Math.sin(t * 9 - i); s.rotation.z = Math.sin(t * 1.6 - i * .5) * .05; });
  parilti.material.opacity = Math.max(0, 1 - Math.abs(t - 8.0) / .18);
  parilti.scale.setScalar(1 + 3 * parilti.material.opacity);

  // KAMERA — kesitler
  const el = (a, b) => [Math.sin(t * a) * b, Math.cos(t * a * 1.3) * b]; // el kamerası titremesi
  let soluk = 0;
  if (t < 3.4) { // 1) alttan çekim: güçlü usta
    const k = ease(t / 3.4); const [sx, sy] = el(1.7, .03);
    camera.fov = 46; camera.position.set(1.0 + sx, 2.3 + sy, TAP_Z + 9.6 - k * 1.2);
    camera.lookAt(0, 4.35 + k * .1, TAP_Z + 3.3);
  } else if (t < 6.7) { // 2) yakın plan: kahramanın iç sesi
    const k = ease((t - 3.4) / 3.3); const [sx, sy] = el(1.3, .006);
    camera.fov = 30; const d = lerp(1.35, 1.05, k);
    camera.position.set(.42 + sx, 1.66 + sy, -1.5 - d);
    camera.lookAt(.02, 1.66, -1.5);
  } else { // 3) omuz üstü geniş: kılıç kalkar, usta merdivenin tepesinde
    const k = ease((t - 6.7) / 2.5); const [sx, sy] = el(2.1, .02 + .03 * Math.max(0, 1 - Math.abs(t - 7.7) * 2));
    camera.fov = 42; camera.position.set(lerp(1.7, 1.25, k) + sx, 1.45 + sy, lerp(.4, -.2, k));
    camera.lookAt(-.25, 2.55, TAP_Z + 2);
  }
  camera.updateProjectionMatrix();

  // ÜST KATMANLAR
  const op = (a, b, c, d) => Math.min(clamp((t - a) / (b - a)), 1 - clamp((t - c) / (d - c)));
  $('title').style.opacity = op(-1, 0, 2.3, 2.7);
  $('marka').style.opacity = op(-1, 0, 2.3, 2.7);
  $('rozet').style.opacity = op(2.6, 3.0, 9.1, 9.25);
  const sub = $('sub');
  const satir = [
    [0.5, 3.3, 'Kılıcını yere bırak... çocuk.', 0],
    [3.55, 5.05, 'Bu sesi tanıyorum...', 1],
    [5.05, 6.65, 'Beni öldüren ses.', 1],
    [6.9, 9.1, 'Bu sefer... bırakmıyorum.', 0],
  ].find(s => t >= s[0] && t < s[1]);
  sub.textContent = satir ? satir[2] : ''; sub.className = 'ov' + (satir && satir[3] ? ' ic' : '');
  $('son').style.opacity = clamp((t - 9.2) / .25);
  $('flas').style.opacity = Math.max(0, .55 - Math.abs(t - 8.0) * 3) ;

  // ÇİZİM
  post.uniforms.zaman.value = t * 7.31; post.uniforms.soluk.value = soluk;
  post.uniforms.near.value = camera.near; post.uniforms.far.value = camera.far;
  renderer.setRenderTarget(rtRenk); renderer.render(scene, camera);
  const bg = scene.background; scene.background = null; scene.overrideMaterial = normMat;
  renderer.setClearColor(0x8080ff, 1);
  renderer.setRenderTarget(rtNorm); renderer.render(scene, camera);
  scene.overrideMaterial = null; scene.background = bg;
  renderer.setRenderTarget(null); renderer.render(postSahne, postKam);
  return true;
};
await document.fonts.ready;
window.hazir = true;
