(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PlantLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SPECIES = {
    monstera: { name: 'Monstera', freq: 7 },
    poto: { name: 'Poto', freq: 5 },
    sansevieria: { name: 'Sansevieria', freq: 14 },
    alocasia: { name: 'Alocasia', freq: 7 },
    'orquidea-blanca': { name: 'Orquídea blanca', freq: 7 },
    'orquidea-mini-morada': { name: 'Orquídea mini morada', freq: 5 },
    'bonsai-ficus': { name: 'Bonsái ficus', freq: 4 }
  };
  function toISODate(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function parseISO(s) {
    const p = String(s).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function addDays(iso, days) {
    const d = parseISO(iso); d.setDate(d.getDate() + days); return toISODate(d);
  }
  function diffDays(fromISO, toISO) {
    return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
  }
  function elapsed(plant, todayISO) {
    return Math.max(0, diffDays(plant.lastWatered, todayISO) + (plant.simDays || 0));
  }
  function phase(plant, todayISO) {
    const e = elapsed(plant, todayISO), f = Math.max(1, plant.freq || 7);
    if (e >= 3 * f) return 'muerta';
    if (e >= f) return 'decaida';
    return 'sana';
  }
  function dueIn(plant, todayISO) {
    return Math.max(1, plant.freq || 7) - elapsed(plant, todayISO);
  }
  function dueDate(plant) {
    return addDays(plant.lastWatered, Math.max(1, plant.freq || 7) - (plant.simDays || 0));
  }
  function isDue(plant, todayISO) { return dueIn(plant, todayISO) <= 0; }
  return { SPECIES, toISODate, parseISO, addDays, diffDays, elapsed, phase, dueIn, dueDate, isDue };
});
