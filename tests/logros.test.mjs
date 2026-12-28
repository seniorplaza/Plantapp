import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../www/js/logic.js');

/* v1.5.91: celebración a pantalla completa al ganar un logro.
   Se prueba el vigilante y la cola que usa app.js sobre medals(). */
const HOY = '2026-12-28';
const planta = (id, extra = {}) => ({ id, name: id, freq: 7, seasonal: false,
  lastWatered: HOY, simDays: 0, history: [], events: [], tasks: {}, ...extra });
const medalsOf = (plants, cuttings = [], base = null) => L.medals(plants, HOY, cuttings, base);

/* 1. Acción que gana un logro: celebra una sola vez */
const una = [planta('p1')];
const tracker = L.achievementTracker(medalsOf(una));
assert.deepEqual(tracker.check(medalsOf(una)), [], 'sin cambio no celebra');
una[0].history.push({ date: HOY }); /* regar */
const ganados = tracker.check(medalsOf(una));
assert.deepEqual(ganados.map(m => m.id), ['primer-riego'], 'el primer riego celebra Primera gota');
assert.deepEqual(tracker.check(medalsOf(una)), [], 'guardar otra vez no repite la celebración');

/* 2. Recargar/abrir con logros ya conseguidos: no salta */
const alAbrir = L.achievementTracker(medalsOf(una));
assert.deepEqual(alAbrir.check(medalsOf(una)), [], 'al abrir no celebra lo ya conseguido');

/* 3. Deshacer lo retira en silencio y volver a hacerlo celebra de nuevo */
una[0].history = [];
assert.deepEqual(tracker.check(medalsOf(una)), [], 'deshacer no celebra');
una[0].history.push({ date: HOY });
assert.deepEqual(tracker.check(medalsOf(una)).map(m => m.id), ['primer-riego'],
  'volver a regar tras deshacer celebra otra vez');

/* 4. Varios a la vez: cola uno tras otro, sin duplicados */
const muchas = [planta('a'), planta('b'), planta('c'), planta('d')];
const t2 = L.achievementTracker(medalsOf(muchas));
muchas.push(planta('e', { history: [{ date: HOY }],
  events: [{ date: HOY, type: 'abono', text: 'Abonar hecho' }] }));
const varios = t2.check(medalsOf(muchas));
assert.deepEqual(varios.map(m => m.id), ['primer-riego', 'cinco-plantas', 'primer-abono'],
  'una acción puede ganar varios logros');
const cola = L.achievementQueue();
cola.enqueue(varios);
cola.enqueue(varios); /* encolar dos veces no duplica */
assert.equal(cola.next().id, 'primer-riego', 'primero de la cola');
cola.enqueue([varios[0]]); /* el que se muestra no se reencola */
assert.deepEqual(cola.pendingIds(), ['cinco-plantas', 'primer-abono'], 'quedan dos en cola');
assert.equal(cola.next().id, 'cinco-plantas', 'segundo de la cola');
assert.equal(cola.next().id, 'primer-abono', 'tercero de la cola');
assert.equal(cola.next(), null, 'cola vacía al terminar');

/* 5. Importar copia / reset: puesta al día en silencio */
const importadas = [planta('x', { history: [{ date: HOY }] }), planta('y'), planta('z'),
  planta('w'), planta('v')];
const t3 = L.achievementTracker(medalsOf([]));
assert.deepEqual(t3.check(medalsOf(importadas), false), [], 'importar no celebra');
assert.deepEqual(t3.check(medalsOf(importadas)), [], 'y queda al día tras importar');

/* 6. Día cero no dispara; re-ganar tras día cero sí */
const conLogros = [...Array(6)].map((_, i) => planta('l' + i, {
  history: [{ date: '2026-12-20' }],
  events: [{ date: '2026-12-20', type: 'abono', text: 'Abonar hecho' }] }));
const t4 = L.achievementTracker(medalsOf(conLogros, [{ id: 'e1' }]));
L.resetPlantsDayZero(conLogros, HOY);
const base = L.achievementsBaseline(conLogros, HOY, [{ id: 'e1' }]);
assert.deepEqual(t4.check(medalsOf(conLogros, [{ id: 'e1' }], base), false), [],
  'día cero no celebra nada');
assert.deepEqual(t4.check(medalsOf(conLogros, [{ id: 'e1' }], base)), [],
  'la base a cero no dispara al guardar después');
conLogros[0].history.push({ date: HOY }); /* primer riego tras día cero */
assert.deepEqual(t4.check(medalsOf(conLogros, [{ id: 'e1' }], base)).map(m => m.id),
  ['primer-riego'], 're-ganar tras día cero sí celebra');

/* 7. Reset total en silencio y primera planta nueva celebra */
const t5 = L.achievementTracker(medalsOf(conLogros, [], base));
assert.deepEqual(t5.check(medalsOf([]), false), [], 'reset total no celebra');
const trasReset = [planta('nueva', { history: [{ date: HOY }] })];
assert.deepEqual(t5.check(medalsOf(trasReset)).map(m => m.id), ['primer-riego'],
  'tras el reset, ganar de nuevo celebra');

console.log('logros.test.mjs OK');
