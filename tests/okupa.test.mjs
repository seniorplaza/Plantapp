import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'www/juego-okupa.html'), 'utf8');
new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]); /* sintaxis */
const CASOS = eval(html.slice(html.indexOf('const CASOS='), html.indexOf('const coste='))
  .replace('const CASOS=', '').replace(/;\s*$/, ''));

assert.equal(CASOS.length, 21, 'casos 1 a 21');
CASOS.forEach((c, i) => {
  assert.equal(c.id, i + 1);
  assert.equal(c.clues.length, 4, 'caso ' + c.id + ': 4 pistas');
  assert.equal(c.wit.length, 4, 'caso ' + c.id + ': 4 testigos');
  if (c.id !== 7) assert.equal(c.wit.filter(w => w[2]).length, 1, 'caso ' + c.id + ': una miente');
  assert.equal(c.sos.length, 4, 'caso ' + c.id + ': 4 sospechosos');
  assert.equal(c.sos.filter(s => s[3]).length, 1, 'caso ' + c.id + ': un culpable');
  assert.equal(c.baits.length, 3, 'caso ' + c.id + ': 3 cebos, el primero correcto');
  c.clues.concat(c.sos).forEach(x => {
    const f = x[0].includes('.') ? x[0] : 'okupa-' + x[0] + '.webp';
    assert.ok(existsSync(join(root, 'www/img', f)), 'caso ' + c.id + ' imagen ' + f);
    assert.ok(existsSync(join(root, 'www/img', f.replace(/\.webp$/, '.txt'))), 'caso ' + c.id + ' txt ' + f);
  });
  assert.ok(existsSync(join(root, 'www/img', c.img)), 'caso ' + c.id + ' víctima');
});
assert.ok(html.includes('Probar gratis'), 'todos jugables en esta versión');
assert.ok(html.includes('data-unlock'), 'desbloqueo con lupas');
assert.ok(html.includes('casoDeHoy'), 'un caso nuevo al día');

const app = readFileSync(join(root, 'www/js/app.js'), 'utf8');
assert.ok(app.includes("awardLupa(p, 'riego')"), 'regar da lupa');
assert.ok(app.includes("awardLupa(p, 'polvo')"), 'quitar polvo da lupa');
assert.ok(app.includes('revokeLupa(p)'), 'deshacer retira la lupa');
const index = readFileSync(join(root, 'www/index.html'), 'utf8');
assert.ok(index.includes('lupasTag'), 'tag de lupas en el banner');

console.log('okupa tests OK');
