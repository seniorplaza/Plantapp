/* Mantener pulsado (bindHold): toque corto y soltar a mitad no activan;
   mantener hasta completar activa una sola vez. Incluye los dos reseteos. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const appJs = readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8');

/* Los dos reseteos usan el patrón hold de la app, sin onclick directo */
for (const attr of ['data-day-zero', 'data-reset-all']) {
  const btn = appJs.match(new RegExp('<button[^>]*' + attr + '[^>]*>.*?</button>'));
  assert.ok(btn, attr + ' existe');
  assert.match(btn[0], /hold-btn/, attr + ' es hold-btn');
  assert.match(btn[0], /hold-fill/, attr + ' tiene relleno visible');
  assert.match(btn[0], /hold-label/, attr + ' tiene etiqueta');
}
assert.equal((appJs.match(/Mantén pulsado el botón hasta completar\./g) || []).length, 2,
  'ambas tarjetas indican mantener pulsado');
assert.match(appJs, /bindHold\(dayZero, async/, 'día cero se activa manteniendo');
assert.match(appJs, /bindHold\(resetAll, async/, 'reset total se activa manteniendo');
assert.doesNotMatch(appJs, /(dayZero|resetAll)\.onclick/, 'sin onclick directo en los reseteos');

/* Extrae bindHold real de app.js y lo ejercita con un botón falso */
const src = appJs.slice(appJs.indexOf('function bindHold'), appJs.indexOf('/* Arrastrar para reordenar'));
const toasts = [];
const bindHold = new Function('wateringBusy', 'toast', 'navigator',
  src + '; return bindHold;')(false, t => toasts.push(t), {});

function fakeBtn() {
  const handlers = {};
  const fill = { style: {}, offsetWidth: 100 };
  const label = { innerHTML: 'Reset', textContent: 'Reset' };
  const classes = new Set();
  return {
    disabled: false, handlers,
    classList: {
      add: c => classes.add(c), remove: c => classes.delete(c),
      contains: c => classes.has(c)
    },
    querySelector: sel => sel === '.hold-fill' ? fill : label,
    addEventListener: (ev, fn) => { handlers[ev] = fn; },
    fire: ev => handlers[ev] && handlers[ev]({ preventDefault() {}, stopPropagation() {}, key: '' })
  };
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* Toque corto: no activa, solo pista */
let fired = 0;
let btn = fakeBtn();
bindHold(btn, () => fired++, 'Mantén pulsado…');
btn.fire('pointerdown');
await wait(100);
btn.fire('pointerup');
btn.fire('click');
await wait(1000);
assert.equal(fired, 0, 'toque corto no activa');
assert.ok(toasts.includes('Mantén pulsado hasta completar.'), 'toque corto muestra la pista');

/* Soltar a mitad: no activa */
fired = 0;
btn = fakeBtn();
bindHold(btn, () => fired++, 'Mantén pulsado…');
btn.fire('pointerdown');
await wait(450);
btn.fire('pointerup');
await wait(700);
assert.equal(fired, 0, 'soltar a mitad no activa');

/* Mantener completo: activa una vez; el click posterior no repite */
fired = 0;
btn = fakeBtn();
bindHold(btn, () => fired++, 'Mantén pulsado…');
btn.fire('pointerdown');
await wait(1000);
assert.equal(fired, 1, 'mantener completo activa');
btn.fire('pointerup');
btn.fire('click');
await wait(100);
assert.equal(fired, 1, 'el click tras mantener no repite');

console.log('hold.test.mjs OK');
