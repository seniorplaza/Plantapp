import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../www/js/logic.js');

assert.equal(Object.keys(L.SPECIES).length, 7, '7 especies');
assert.equal(L.SPECIES.alocasia.freq, 7);
assert.equal(L.SPECIES['bonsai-ficus'].freq, 4);

/* Base sin ajuste estacional: comportamiento original */
const p = { freq: 7, lastWatered: '2026-12-21', simDays: 0, seasonal: false };
assert.equal(L.phase(p, '2026-12-21'), 'sana');
assert.equal(L.phase(p, '2026-12-27'), 'sana', 'día 6 sigue sana');
assert.equal(L.phase(p, '2026-12-28'), 'decaida', 'el día que toca, decaída');
assert.equal(L.dueIn(p, '2026-12-28'), 0);
assert.equal(L.dueDate(p, '2026-12-21'), '2026-12-28');
assert.equal(L.phase(p, '2027-01-10'), 'decaida', 'día 20 aún decaída');
assert.equal(L.phase(p, '2027-01-11'), 'muerta', 'día 21 = 3x frecuencia, muerta');
assert.equal(L.phase({ ...p, simDays: 7 }, '2026-12-21'), 'decaida', 'simular +7');
assert.equal(L.phase({ ...p, simDays: 21 }, '2026-12-21'), 'muerta', 'simular +21');
assert.equal(L.addDays('2026-12-31', 1), '2027-01-01', 'cambio de año');
assert.equal(L.diffDays('2026-12-21', '2026-12-28'), 7);

/* Estaciones */
assert.equal(L.seasonOf('2026-12-21').id, 'invierno');
assert.equal(L.seasonOf('2026-07-15').id, 'verano');
assert.equal(L.effectiveFreq({ freq: 7, seasonal: true }, '2026-12-21'), 9, 'invierno espacia');
assert.equal(L.effectiveFreq({ freq: 7, seasonal: true }, '2026-07-15'), 5, 'verano acerca');
assert.equal(L.effectiveFreq({ freq: 7, seasonal: false }, '2026-12-21'), 7);

/* Sed progresiva */
assert.equal(L.thirst(p, '2026-12-21'), 0);
assert.equal(L.thirst(p, '2026-12-28'), 100);
assert.ok(L.thirst(p, '2026-12-25') > 50 && L.thirst(p, '2026-12-25') < 100);

/* Tareas */
const withTasks = { tasks: {
  abono: { enabled: true, freq: 30, lastDone: '2026-11-21', since: '2026-11-21' },
  poda: { enabled: false, freq: 90, lastDone: null, since: '2026-11-21' },
  girar: { enabled: true, freq: 7, lastDone: '2026-12-20', since: '2026-11-21' }
} };
assert.equal(L.taskDueIn(withTasks.tasks.abono, '2026-12-21'), 0, 'abono toca hoy');
assert.equal(L.taskDueIn(withTasks.tasks.poda, '2026-12-21'), null, 'desactivada no toca');
assert.deepEqual(L.dueTasks(withTasks, '2026-12-21').map(x => x.type), ['abono']);

/* Agua recomendada y luz/Kira */
assert.equal(L.recommendedWaterMl({ species: 'monstera', potSize: 'mediana' }), 500);
assert.equal(L.recommendedWaterMl({ species: 'monstera', potSize: 'grande' }), 800);
assert.equal(L.SPECIES.monstera.toxicKira, true);
assert.equal(L.SPECIES['orquidea-blanca'].toxicKira, false);

/* Cumpleaños y floración */
const b = L.nextBirthday({ arrivedAt: '2025-12-25' }, '2026-12-21');
assert.equal(b.date, '2026-12-25'); assert.equal(b.years, 1); assert.equal(b.inDays, 4);
assert.equal(L.flowerCountdown({ species: 'orquidea-blanca' }, '2026-12-21').inSeason, true);
const fl = L.flowerCountdown({ species: 'orquidea-blanca' }, '2026-06-15');
assert.equal(fl.inSeason, false); assert.equal(fl.date, '2026-11-01');
assert.equal(L.flowerCountdown({ species: 'monstera' }, '2026-12-21'), null);

/* Racha sin culpa y medallas */
const plants = [
  { history: [{ date: '2026-12-18' }, { date: '2026-12-19' }, { date: '2026-12-21' }],
    events: [{ date: '2026-12-21', type: 'abono' }], motherId: null },
  { history: [{ date: '2026-12-21' }], events: [], motherId: 'x' }
];
const st = L.streak(plants, '2026-12-21');
assert.equal(st.total, 3);
assert.ok(st.current >= 3, 'un día de hueco no rompe la racha: ' + st.current);
const medals = L.medals(plants, '2026-12-21');
assert.equal(medals.find(m => m.id === 'primer-riego').earned, true);
assert.equal(medals.find(m => m.id === 'primer-abono').earned, true);
assert.equal(medals.find(m => m.id === 'esqueje').earned, true);
assert.equal(medals.find(m => m.id === 'cincuenta-riegos').earned, false);
console.log('logic tests OK');
