// Las imágenes viajan en el repo como .txt en base64 (la vía de subida de
// Muse solo admite texto UTF-8). Este script las materializa como .webp/.png
// antes de compilar; la app también sabe leer los .txt directamente.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let count = 0;
for (const f of readdirSync(join(root, 'www/img'))) {
  if (!f.endsWith('.txt')) continue;
  const b64 = readFileSync(join(root, 'www/img', f), 'utf8').trim();
  writeFileSync(join(root, 'www/img', f === 'maceta.txt' ? 'maceta.png' : f.replace(/\.txt$/, '.webp')), Buffer.from(b64, 'base64'));
  count++;
}
const iconTxt = join(root, 'assets/icon.txt');
if (existsSync(iconTxt)) {
  writeFileSync(join(root, 'assets/icon.png'),
    Buffer.from(readFileSync(iconTxt, 'utf8').trim(), 'base64'));
  count++;
}
const fontsDir = join(root, 'www/fonts');
if (existsSync(fontsDir)) {
  for (const f of readdirSync(fontsDir)) {
    if (!f.endsWith('.txt')) continue;
    writeFileSync(join(fontsDir, f.replace(/\.txt$/, '')), Buffer.from(readFileSync(join(fontsDir, f), 'utf8').trim(), 'base64'));
    count++;
  }
}
console.log('assets decodificados:', count);
