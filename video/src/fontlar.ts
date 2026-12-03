import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fontlar repoda (public/fontlar) duruyor: render sırasında internete gerek yok.
// Hepsi SIL Open Font License — YouTube'da serbestçe kullanılabilir.
const yukle = (family: string, dosya: string, weight: string) =>
  loadFont({family, url: staticFile(`fontlar/${dosya}`), weight});

yukle('Oswald', 'Oswald-500.ttf', '500');
yukle('Oswald', 'Oswald-600.ttf', '600');
yukle('Inter', 'Inter-400.ttf', '400');
yukle('Inter', 'Inter-600.ttf', '600');
yukle('Inter', 'Inter-700.ttf', '700');
yukle('JetBrains Mono', 'JetBrainsMono-300.ttf', '300');
yukle('JetBrains Mono', 'JetBrainsMono-400.ttf', '400');

export const Fontlar = {
  baslik: 'Oswald',
  sans: 'Inter',
  mono: '"JetBrains Mono"',
};
