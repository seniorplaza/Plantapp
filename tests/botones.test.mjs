/* v1.5.92: fila jardín de recuerdos/Borrar sin desborde.
   A 390px: main padding 20+20, gap 16 -> cada botón (390-40-16)/2=167px.
   Con white-space:normal el texto parte en dos líneas dentro. */
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../www/css/app.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8');
const block = css.slice(css.indexOf('v1.5.92'));
if (!/\.archive-actions\{grid-template-columns:1fr 1fr;align-items:stretch\}/.test(block)) throw new Error('archive-actions no reparte 1fr 1fr');
if (!/\.archive-actions \.btn\{[^}]*white-space:normal/.test(block)) throw new Error('btn sigue nowrap');
if (!/\.archive-actions \.btn\{[^}]*min-width:0/.test(block)) throw new Error('falta min-width:0');
if (/\.archive-actions \.btn\{[^}]*font-size/.test(block)) throw new Error('no reducir texto');
const uses = (js.match(/actions archive-actions/g) || []).length;
if (uses !== 2) throw new Error('archive-actions debe estar en planta y esqueje: ' + uses);
console.log('botones.test.mjs OK');
