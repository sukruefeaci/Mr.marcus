// Sahneyi başsız Chromium'da açar, her kareyi renderAt(t) ile çizip JPEG kaydeder.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), '/usr/lib/node_modules', '/usr/local/lib/node_modules', process.env.NODE_PATH || ''] }));
const KOK = path.resolve('../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf' };
const [,, mode = 'test', ...ts] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
p.on('console', m => console.log('[sayfa]', m.text())); p.on('pageerror', e => console.log('[hata]', e.message));
await p.route('http://yerel/**', r => {
  const f = path.join(KOK, decodeURIComponent(new URL(r.request().url()).pathname));
  if (!f.startsWith(KOK) || !fs.existsSync(f)) return r.fulfill({ status: 404 });
  r.fulfill({ body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || (f.endsWith('.png') ? 'image/png' : f.endsWith('.gltf') ? 'model/gltf+json' : 'application/octet-stream') });
});
await p.goto('http://yerel/ornek/wuxia/index.html');
await p.waitForFunction(() => window.hazir === true, null, { timeout: 120000 });
const times = mode === 'test' ? ts.map(Number) : Array.from({ length: 300 }, (_, i) => i / 30);
const dir = mode === 'test' ? 'test' : 'kareler'; fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now();
for (let i = 0; i < times.length; i++) {
  await p.evaluate(t => window.renderAt(t), times[i]);
  await p.screenshot({ path: mode === 'test' ? `${dir}/t_${times[i]}.jpg` : `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (i % 30 === 0) console.log(i, ((Date.now() - t0) / (i + 1) / 1000).toFixed(2), 's/kare');
}
await b.close();
