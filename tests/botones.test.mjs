/* v1.5.93: fila jardín de recuerdos/Borrar, NO a la mitad (David).
   Jardín ancho (1fr) con corazón+texto en una línea, Borrar estrecho
   (auto, su texto + padding). Medido Quicksand 700 15px:
   «Al jardín de recuerdos» 159.8px, «Borrar» 48.1px.
   A 390px: útil 350, gap 16, Borrar 88, jardín 246 (>209 que pide). */
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../www/css/app.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8');
const block = css.slice(css.indexOf('v1.5.93'));
if (!/\.archive-actions\{grid-template-columns:minmax\(0,1fr\) auto;align-items:stretch\}/.test(block)) throw new Error('archive-actions no es 1fr auto (jardín ancho, Borrar estrecho)');
if (/grid-template-columns:1fr 1fr/.test(block)) throw new Error('sigue a la mitad 1fr 1fr');
if (!/\.archive-actions \.btn\{[^}]*white-space:nowrap/.test(block)) throw new Error('texto debe ir en una línea (nowrap)');
if (!/\.archive-actions \.btn\{[^}]*min-width:0/.test(block)) throw new Error('falta min-width:0');
if (!/\.archive-actions \.btn\.danger\{padding:12px 20px\}/.test(block)) throw new Error('Borrar sin padding estrecho');
if (/\.archive-actions \.btn\{[^}]*font-size/.test(block)) throw new Error('no reducir texto');
// Medida: a 390px el jardín (246) supera lo que pide su contenido (209)
const util = 390 - 40, gap = 16, borrar = 48.1 + 40, jardin = util - gap - borrar;
const pide = 159.8 + 17.25 + 8 + 24;
if (jardin <= pide) throw new Error(`jardín ${jardin} no cabe contenido ${pide}`);
const uses = (js.match(/actions archive-actions/g) || []).length;
if (uses !== 2) throw new Error('archive-actions debe estar en planta y esqueje: ' + uses);
console.log('botones.test.mjs OK');
