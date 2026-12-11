// MEKÂN: tarikat avlusu (kırmızı sütunlar, kâğıt pencereli salonlar, sancaklar, kaya dağlar).
// avluKur(scene) sahneye ekler; guncelle(t) sancak/alev/kalabalık hareketini yapar.
import * as THREE from 'three';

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

export function avluKur(scene, { kalabalik: kalabalikVar = true } = {}) {

  const gokTex = canvasTex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2f7fd9'); gr.addColorStop(.55, '#6eaef0'); gr.addColorStop(1, '#cfe6fb');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  // gök kubbesi (arka plan dokusu yerine nesne: tek geçişli kontur/normal çıktısıyla uyumlu)
  const gok = new THREE.Mesh(new THREE.SphereGeometry(370, 32, 16), new THREE.MeshBasicMaterial({ map: gokTex, side: THREE.BackSide, depthWrite: false }));
  gok.renderOrder = -1; gok.frustumCulled = false; scene.add(gok);
  scene.add(new THREE.HemisphereLight('#dbeaff', '#b9a68e', 1.3));
  const gunes = new THREE.DirectionalLight('#fff3df', 2.6);
  gunes.position.set(-18, 30, 14); gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  Object.assign(gunes.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
  gunes.shadow.bias = -0.0005; gunes.shadow.normalBias = .035;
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
  // seyirci öğrenciler
  const kalabalik = [];
  const ten = toon('#e8b590');
  const renkler = ['#5a6478', '#7d8597', '#2e3a4f', '#8c2a2a', '#3d5c4f', '#6b6f7a'];
  if (kalabalikVar) for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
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

  

  function guncelle(t) {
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
  }
  return { guncelle, gunes, TAP_Z };
}
