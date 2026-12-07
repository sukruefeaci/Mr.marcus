// Belirli saniyelerden önizleme kareleri üretir (tek paketleme, çok kare).
// Kullanım: node onizleme.mjs <KompozisyonId> <cikti-klasoru> <sn1> <sn2> ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, out, ...saniyeler] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable: process.env.REMOTION_CHROME ?? null});
for (const s of saniyeler) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
  const dosya = path.join(out, `${id}_${String(s).replace('.', '_')}.jpg`);
  await renderStill({serveUrl, composition, frame, browserExecutable: process.env.REMOTION_CHROME ?? null, output: dosya, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5});
  console.log(dosya);
}
