// Paralel yatay bölüm render'ı:  node motor/render.mjs <bolum> [--isci 4] [--fps 30] [--w 1920 --h 1080] [--bas 0 --son <sn>]
// Her işçi ayrı bir Chromium açar, ardışık bir kare aralığını çizer ve JPEG'leri doğrudan ffmpeg'e akıtır (parça mp4).
// Sonunda parçalar birleştirilir, ASS altyazılar yakılır ve karıştırılmış ses eklenir.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright', { paths: ['/usr/lib/node_modules', '/usr/local/lib/node_modules', process.cwd()] }));

const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), WX = path.join(KOK, 'ornek/wuxia');
const arg = process.argv.slice(2), bolum = arg[0], al = (k, v) => { const i = arg.indexOf('--' + k); return i >= 0 ? arg[i + 1] : v; };
const ISCI = +al('isci', 4), FPS = +al('fps', 30), W = +al('w', 1920), H = +al('h', 1080), EK = al('ek', '&kenar=mrt&msaa=0&golge=2048');
const IS = path.join(WX, 'cikti', 'is_' + bolum); fs.mkdirSync(IS, { recursive: true });
const CIKIS = path.join(WX, 'cikti', bolum + '.mp4');

async function sayfaAc() {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await br.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('[hata]', e.message));
  await p.route('http://yerel/**', r => { const f = path.join(KOK, decodeURIComponent(new URL(r.request().url()).pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404 });
    r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); });
  await p.goto(`http://yerel/ornek/wuxia/oynat.html?b=${bolum}&w=${W}&h=${H}${EK}`);
  await p.waitForFunction(() => window.hazir, null, { timeout: 300000 });
  return { br, p };
}

const t0 = Date.now();
// 1) bölüm bilgisi (süre, altyazı, ses listesi)
const { br: br0, p: p0 } = await sayfaAc();
const bilgi = await p0.evaluate(() => window.disari()); await br0.close();
const bas = +al('bas', 0), son = Math.min(+al('son', bilgi.sure), bilgi.sure);
const K0 = Math.round(bas * FPS), K1 = Math.round(son * FPS), TOPLAM = K1 - K0;
fs.writeFileSync(path.join(IS, 'altyazi.ass'), bilgi.ass);
fs.writeFileSync(path.join(IS, 'disari.json'), JSON.stringify({ ...bilgi, ass: undefined }));
console.log(`${bolum}: ${(son - bas).toFixed(1)} sn, ${TOPLAM} kare, ${ISCI} işçi`);

// 2) ses karışımı (render sürerken arka planda)
const sesIs = new Promise((ok, red) => { const c = spawn('python3', [path.join(WX, 'motor/karistir.py'), path.join(IS, 'disari.json'), path.join(WX, 'bolumler', bolum), path.join(IS, 'ses.wav')], { stdio: 'inherit' });
  c.on('exit', k => k === 0 ? ok() : red(new Error('karıştırıcı ' + k))); });

// 3) paralel kare render'ı — her işçiye ardışık blok; blok parçaları 10 sn'lik dilimler (kesintiye dayanıklı)
const DILIM = FPS * 10, dilimler = [];
for (let k = K0; k < K1; k += DILIM) dilimler.push([k, Math.min(K1, k + DILIM)]);
let biten = 0, sira = 0;
const dilimAd = i => path.join(IS, `p${String(i).padStart(5, '0')}.mp4`);
async function isci(no) {
  const { br, p } = await sayfaAc();
  while (sira < dilimler.length) {
    const i = sira++, [a, b] = dilimler[i], dosya = dilimAd(i);
    if (fs.existsSync(dosya) && fs.existsSync(dosya + '.tamam')) { biten += b - a; continue; }
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), dosya], { stdio: ['pipe', 'inherit', 'inherit'] });
    const bitti = new Promise(ok => ff.on('exit', ok));
    for (let k = a; k < b; k++) {
      const u = await p.evaluate(t => { window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .92); }, k / FPS);
      if (!ff.stdin.write(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'))) await new Promise(ok => ff.stdin.once('drain', ok));
      biten++;
      if (biten % 60 === 0) { const sn = (Date.now() - t0) / 1000, hiz = biten / sn; console.log(`  ${biten}/${TOPLAM} kare  ${hiz.toFixed(2)} kare/sn  kalan ~${((TOPLAM - biten) / hiz / 60).toFixed(1)} dk`); }
    }
    ff.stdin.end(); await bitti; fs.writeFileSync(dosya + '.tamam', '');
  }
  await br.close();
}
await Promise.all(Array.from({ length: ISCI }, (_, i) => isci(i)));
await sesIs;

// 4) birleştir + altyazı yak + ses
fs.writeFileSync(path.join(IS, 'liste.txt'), dilimler.map((_, i) => `file '${dilimAd(i)}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(IS, 'liste.txt'), '-ss', String(bas), '-i', path.join(IS, 'ses.wav'),
  '-vf', `ass=${path.join(IS, 'altyazi.ass')}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-tune', 'animation', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', CIKIS], { stdio: 'inherit' });
console.log(`bitti: ${CIKIS}  (${((Date.now() - t0) / 60000).toFixed(1)} dk, ${(TOPLAM / ((Date.now() - t0) / 1000)).toFixed(2)} kare/sn)`);
