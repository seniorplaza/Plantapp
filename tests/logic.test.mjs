import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../www/js/logic.js');

assert.equal(Object.keys(L.SPECIES).length, 7, '7 especies');
assert.equal(L.SPECIES.alocasia.freq, 7);
assert.equal(L.SPECIES['bonsai-ficus'].freq, 4);

const p = { freq: 7, lastWatered: '2026-12-21', simDays: 0 };
assert.equal(L.phase(p, '2026-12-21'), 'sana');
assert.equal(L.phase(p, '2026-12-27'), 'sana', 'día 6 sigue sana');
assert.equal(L.phase(p, '2026-12-28'), 'decaida', 'el día que toca, decaída');
assert.equal(L.dueIn(p, '2026-12-28'), 0);
assert.equal(L.dueDate(p), '2026-12-28');
assert.equal(L.phase(p, '2027-01-10'), 'decaida', 'día 20 aún decaída');
assert.equal(L.phase(p, '2027-01-11'), 'muerta', 'día 21 = 3x frecuencia, muerta');
assert.equal(L.phase({ ...p, simDays: 7 }, '2026-12-21'), 'decaida', 'simular +7');
assert.equal(L.phase({ ...p, simDays: 21 }, '2026-12-21'), 'muerta', 'simular +21');
assert.equal(L.addDays('2026-12-31', 1), '2027-01-01', 'cambio de año');
assert.equal(L.diffDays('2026-12-21', '2026-12-28'), 7);
console.log('logic tests OK');
