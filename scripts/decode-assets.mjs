// Las imágenes viajan en el repo como .txt en base64 (la vía de subida de
// Muse solo admite texto UTF-8). Este script las materializa como .webp
// antes de compilar; la app también sabe leer los .txt directamente.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let count = 0;
for (const f of readdirSync(join(root, 'www/img'))) {
  if (!f.endsWith('.txt')) continue;
  const b64 = readFileSync(join(root, 'www/img', f), 'utf8').trim();
  writeFileSync(join(root, 'www/img', f.replace(/\.txt$/, '.webp')), Buffer.from(b64, 'base64'));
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
/* Iconos grandes de notificación Android: Capacitor solo acepta un
   drawable por nombre (largeIcon), así que cada foto de planta/esqueje
   en sus fases se materializa reducida en res/drawable-nodpi como
   notif_<especie>_<fase>.webp. Android la pinta a la derecha. */
const notifDir = join(root, 'android/app/src/main/res/drawable-nodpi');
if (existsSync(join(root, 'android/app/src/main/res'))) {
  mkdirSync(notifDir, { recursive: true });
  const phaseRe = /-(sana|decaida|muerta|limpia|polvo|sinraiz|raiz|listo)\.webp$/;
  let notifCount = 0;
  for (const f of readdirSync(join(root, 'www/img'))) {
    if (!phaseRe.test(f)) continue;
    const src = join(root, 'www/img', f);
    const dst = join(notifDir, 'notif_' + f.replace(/-/g, '_'));
    try {
      execFileSync('python3', ['-c',
        'from PIL import Image;import sys;im=Image.open(sys.argv[1]).convert("RGB");im.thumbnail((256,256));im.save(sys.argv[2],"WEBP",quality=82)',
        src, dst], { stdio: 'ignore' });
    } catch (e) { copyFileSync(src, dst); }
    notifCount++;
  }
  console.log('iconos de notificación:', notifCount);
}
console.log('assets decodificados:', count);
