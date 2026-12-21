(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PlantLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* light: 1 poca, 2 media, 3 mucha · waterMl: base maceta mediana
     toxicKira: peligrosa si Kira la mordisquea · flower: meses típicos de floración */
  const SPECIES = {
    monstera: { name: 'Monstera', freq: 7, light: 3, waterMl: 500, toxicKira: true, flower: [] },
    poto: { name: 'Poto', freq: 5, light: 2, waterMl: 300, toxicKira: true, flower: [] },
    sansevieria: { name: 'Sansevieria', freq: 14, light: 2, waterMl: 200, toxicKira: true, flower: [] },
    alocasia: { name: 'Alocasia', freq: 7, light: 3, waterMl: 400, toxicKira: true, flower: [] },
    'orquidea-blanca': { name: 'Orquídea blanca', freq: 7, light: 3, waterMl: 150, toxicKira: false, flower: [11, 12, 1, 2, 3] },
    'orquidea-mini-morada': { name: 'Orquídea mini morada', freq: 5, light: 3, waterMl: 100, toxicKira: false, flower: [11, 12, 1, 2, 3] },
    'bonsai-ficus': { name: 'Bonsái ficus', freq: 4, light: 3, waterMl: 200, toxicKira: true, flower: [] }
  };
  const TASK_TYPES = {
    abono: { name: 'Abonar', icon: 'grass', defaultFreq: 30 },
    poda: { name: 'Podar', icon: 'content_cut', defaultFreq: 90 },
    trasplante: { name: 'Trasplantar', icon: 'yard', defaultFreq: 365 },
    limpieza: { name: 'Limpiar hojas', icon: 'cleaning_services', defaultFreq: 30 },
    plagas: { name: 'Revisar plagas', icon: 'search', defaultFreq: 14 },
    girar: { name: 'Girar maceta', icon: 'autorenew', defaultFreq: 7 }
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
  function seasonOf(iso) {
    const m = parseISO(iso).getMonth() + 1;
    if (m === 12 || m <= 2) return { id: 'invierno', name: 'Invierno', factor: 1.3 };
    if (m <= 5) return { id: 'primavera', name: 'Primavera', factor: 1 };
    if (m <= 8) return { id: 'verano', name: 'Verano', factor: 0.75 };
    return { id: 'otono', name: 'Otoño', factor: 1 };
  }
  function effectiveFreq(plant, todayISO) {
    const f = Math.max(1, plant.freq || 7);
    if (plant.seasonal === false || !todayISO) return f;
    return Math.max(1, Math.round(f * seasonOf(todayISO).factor));
  }
  function elapsed(plant, todayISO) {
    return Math.max(0, diffDays(plant.lastWatered, todayISO) + (plant.simDays || 0));
  }
  function phase(plant, todayISO) {
    const e = elapsed(plant, todayISO), f = effectiveFreq(plant, todayISO);
    if (e >= 3 * f) return 'muerta';
    if (e >= f) return 'decaida';
    return 'sana';
  }
  function dueIn(plant, todayISO) {
    return effectiveFreq(plant, todayISO) - elapsed(plant, todayISO);
  }
  function dueDate(plant, todayISO) {
    return addDays(plant.lastWatered, effectiveFreq(plant, todayISO || plant.lastWatered) - (plant.simDays || 0));
  }
  function isDue(plant, todayISO) { return dueIn(plant, todayISO) <= 0; }
  function thirst(plant, todayISO) {
    const f = effectiveFreq(plant, todayISO);
    return Math.min(100, Math.round(elapsed(plant, todayISO) / f * 100));
  }
  function taskDueIn(task, todayISO) {
    if (!task || !task.enabled) return null;
    const base = task.lastDone || task.since || todayISO;
    return Math.max(1, task.freq || 30) - Math.max(0, diffDays(base, todayISO));
  }
  function dueTasks(plant, todayISO) {
    const out = [];
    const tasks = plant.tasks || {};
    Object.keys(TASK_TYPES).forEach(k => {
      const d = taskDueIn(tasks[k], todayISO);
      if (d !== null && d <= 0) out.push({ type: k, dueIn: d });
    });
    return out;
  }
  function recommendedWaterMl(plant) {
    const sp = SPECIES[plant.species] || { waterMl: 300 };
    const pot = { pequena: 0.6, mediana: 1, grande: 1.6 }[plant.potSize || 'mediana'] || 1;
    return Math.round(sp.waterMl * pot / 50) * 50;
  }
  function nextBirthday(plant, todayISO) {
    if (!plant.arrivedAt) return null;
    const a = parseISO(plant.arrivedAt), t = parseISO(todayISO);
    let next = new Date(t.getFullYear(), a.getMonth(), a.getDate());
    if (next < t) next = new Date(t.getFullYear() + 1, a.getMonth(), a.getDate());
    const years = next.getFullYear() - a.getFullYear();
    return { date: toISODate(next), inDays: diffDays(todayISO, toISODate(next)), years };
  }
  function flowerCountdown(plant, todayISO) {
    const sp = SPECIES[plant.species];
    if (!sp || !sp.flower.length) return null;
    const t = parseISO(todayISO);
    for (let i = 0; i < 14; i++) {
      const d = new Date(t.getFullYear(), t.getMonth() + i, 1);
      if (sp.flower.indexOf(d.getMonth() + 1) >= 0) {
        const iso = i === 0 ? todayISO : toISODate(d);
        return { inSeason: i === 0, date: iso, inDays: Math.max(0, diffDays(todayISO, iso)) };
      }
    }
    return null;
  }
  function careDays(plants) {
    const days = {};
    (plants || []).forEach(p => {
      (p.history || []).forEach(h => { days[h.date] = true; });
      (p.events || []).forEach(e => { if (e.date) days[e.date] = true; });
    });
    return Object.keys(days).sort();
  }
  function streak(plants, todayISO) {
    const days = careDays(plants);
    if (!days.length) return { current: 0, total: 0, best: 0 };
    const set = {}; days.forEach(d => { set[d] = true; });
    let current = 0, cursor = todayISO, gaps = 0;
    while (true) {
      if (set[cursor]) { current++; gaps = 0; }
      else { gaps++; if (gaps > 1) break; }
      cursor = addDays(cursor, -1);
      if (diffDays(days[0], cursor) < 0) break;
    }
    let best = 0, run = 0, prev = null;
    days.forEach(d => {
      run = (prev && diffDays(prev, d) <= 2) ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return { current, total: days.length, best };
  }
  const MEDALS = [
    { id: 'primer-riego', name: 'Primera gota', icon: 'water_drop', desc: 'Tu primer riego registrado', test: s => s.waterings >= 1 },
    { id: 'diez-riegos', name: 'Regadera fiel', icon: 'shower', desc: '10 riegos registrados', test: s => s.waterings >= 10 },
    { id: 'cincuenta-riegos', name: 'Lluvia de casa', icon: 'waves', desc: '50 riegos registrados', test: s => s.waterings >= 50 },
    { id: 'semana-racha', name: 'Hoja de la semana', icon: 'grass', desc: '7 días de cuidados', test: s => s.careDays >= 7 },
    { id: 'mes-racha', name: 'Hoja de oro', icon: 'workspace_premium', desc: '30 días de cuidados', test: s => s.careDays >= 30 },
    { id: 'cinco-plantas', name: 'Jungla en miniatura', icon: 'forest', desc: '5 plantas en casa', test: s => s.plants >= 5 },
    { id: 'primer-abono', name: 'Banquete verde', icon: 'grass', desc: 'Primer abono dado', test: s => s.feedings >= 1 },
    { id: 'rescate', name: 'Rescatador', icon: 'support', desc: 'Completar un modo rescate', test: s => s.rescues >= 1 },
    { id: 'esqueje', name: 'Familia crece', icon: 'nature', desc: 'Primer esqueje enlazado', test: s => s.cuttings >= 1 },
    { id: 'flor', name: '¡Ha florecido!', icon: 'local_florist', desc: 'Registrar una floración', test: s => s.flowers >= 1 }
  ];
  function stats(plants, todayISO) {
    const alive = (plants || []).filter(p => !p.archived);
    let waterings = 0, feedings = 0, rescues = 0, flowers = 0;
    (plants || []).forEach(p => {
      waterings += (p.history || []).length;
      (p.events || []).forEach(e => {
        if (e.type === 'abono') feedings++;
        if (e.type === 'rescate') rescues++;
        if (e.type === 'flor') flowers++;
      });
    });
    const st = streak(plants, todayISO);
    return {
      plants: alive.length, waterings, feedings, rescues, flowers,
      cuttings: alive.filter(p => p.motherId).length,
      careDays: st.total, streak: st
    };
  }
  function medals(plants, todayISO) {
    const s = stats(plants, todayISO);
    return MEDALS.map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc, earned: !!m.test(s) }));
  }
  return {
    SPECIES, TASK_TYPES, MEDALS, toISODate, parseISO, addDays, diffDays,
    seasonOf, effectiveFreq, elapsed, phase, dueIn, dueDate, isDue, thirst,
    taskDueIn, dueTasks, recommendedWaterMl, nextBirthday, flowerCountdown,
    careDays, streak, stats, medals
  };
});
