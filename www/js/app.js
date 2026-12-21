'use strict';
const L = window.PlantLogic;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const todayISO = () => L.toISODate(new Date());
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PHASE_LABEL = { sana: 'SANA', decaida: 'DECAÍDA', muerta: 'MUERTA' };
const LIGHT_LABEL = { 1: 'poca luz', 2: 'luz media', 3: 'mucha luz indirecta' };
const STORE_KEY = 'plantapp-v1';

/* ---------- Datos y migración (nunca se borra nada de David) ---------- */
function defaultTasks(since) {
  const t = {};
  Object.keys(L.TASK_TYPES).forEach(k => {
    t[k] = { enabled: k === 'abono' || k === 'girar' || k === 'plagas', freq: L.TASK_TYPES[k].defaultFreq, lastDone: null, since: since || todayISO() };
  });
  return t;
}
function migratePlant(p) {
  const t = todayISO();
  p.tasks = p.tasks || defaultTasks(p.lastWatered || t);
  Object.keys(L.TASK_TYPES).forEach(k => {
    if (!p.tasks[k]) p.tasks[k] = { enabled: false, freq: L.TASK_TYPES[k].defaultFreq, lastDone: null, since: t };
  });
  p.events = p.events || [];
  p.photos = p.photos || [];
  p.history = p.history || [];
  if (p.arrivedAt === undefined) p.arrivedAt = (p.history[0] && p.history[0].date) || p.lastWatered || t;
  if (p.seasonal === undefined) p.seasonal = true;
  if (!p.potSize) p.potSize = 'mediana';
  if (p.outdoor === undefined) p.outdoor = /terraza|exterior|balc/i.test(p.location || '');
  return p;
}
function seedState() {
  const t = todayISO();
  const mk = (id, name, species, location, freq, daysAgo, water) => migratePlant({
    id, name, species, location, freq, water: water || '',
    lastWatered: L.addDays(t, -daysAgo), simDays: 0, example: true,
    history: [{ date: L.addDays(t, -daysAgo) }]
  });
  return { seeded: true, plants: [
    mk('ej-monstera', 'Monstera', 'monstera', 'Salón', 7, 1, '500 ml'),
    mk('ej-poto', 'Poto', 'poto', 'Cocina', 5, 5, ''),
    mk('ej-sansevieria', 'Sansevieria', 'sansevieria', 'Dormitorio', 14, 2, ''),
    mk('alocasia-terraza', 'Alocasia', 'alocasia', 'Terraza', 7, 0, '')
  ], settings: defaultSettings() };
}
function defaultSettings() {
  return { city: 'Salamanca', lat: 40.9701, lon: -5.6635, kiraMode: true, aquariumLastChange: null, aquariumFreq: 7 };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.plants)) {
        s.plants = s.plants.map(migratePlant);
        s.settings = Object.assign(defaultSettings(), s.settings || {});
        return s;
      }
    }
  } catch (e) { /* almacenamiento no disponible */ }
  const s = seedState(); saveState(s); return s;
}
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s || state)); } catch (e) { toast('Sin espacio para guardar: revisa las fotos'); }
  updateWidget();
}
let state = loadState();
let view = 'hoy';
let detailId = null;
let plantasMode = 'rejilla'; /* rejilla | plano */
let filterText = '', filterPhase = 'todas', filterLoc = 'todas';
const TABS = ['hoy', 'plantas', 'semana', 'jardin'];
let navHistory = [{ view: 'hoy', detailId: null }];
function navigate(nextView, nextDetail) {
  view = nextView; detailId = nextDetail || null;
  const last = navHistory[navHistory.length - 1];
  if (!last || last.view !== view || last.detailId !== detailId) navHistory.push({ view, detailId });
  render();
}
function goBack() {
  const modal = $('#modalRoot');
  if (modal && modal.innerHTML) { modal.innerHTML = ''; return true; }
  if (navHistory.length > 1) {
    navHistory.pop();
    const prev = navHistory[navHistory.length - 1];
    view = prev.view; detailId = prev.detailId;
    render();
    return true;
  }
  return false;
}
const alive = () => state.plants.filter(p => !p.archived);
const byId = id => state.plants.find(p => p.id === id);
function addEvent(p, type, text) {
  p.events = p.events || [];
  p.events.push({ date: todayISO(), type, text: text || '' });
}

/* ---------- Imágenes de especie (WebP; en el repo viajan como .txt base64) ---------- */
const imgCache = {};
function imgSrc(species, phase) {
  const key = species + '-' + phase;
  if (imgCache[key]) return Promise.resolve(imgCache[key]);
  const direct = 'img/' + key + '.webp';
  return fetch(direct).then(r => { if (!r.ok) throw new Error('no webp'); return direct; })
    .catch(() => fetch('img/' + key + '.txt').then(r => r.text())
      .then(b64 => 'data:image/webp;base64,' + b64.trim()))
    .then(src => { imgCache[key] = src; return src; })
    .catch(() => direct);
}
function hydrateImages(root) {
  $$('img[data-species]', root).forEach(img => {
    imgSrc(img.dataset.species, img.dataset.phase).then(src => { img.src = src; });
  });
}
function plantImg(plant, phase, cls) {
  return '<img class="' + (cls || '') + '" data-species="' + plant.species + '" data-phase="' + phase +
    '" alt="' + esc(plant.name) + ' ' + PHASE_LABEL[phase].toLowerCase() + '">';
}

/* ---------- Notificaciones locales (solo en la APK) ---------- */
function capPlugin(name) {
  try {
    const cap = window.Capacitor;
    if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins[name]) return cap.Plugins[name];
  } catch (e) { /* web */ }
  return null;
}
function notifId(id) {
  let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000;
  return h + 1;
}
async function rescheduleNotifications(requestPermission) {
  const ln = capPlugin('LocalNotifications'); if (!ln) return;
  try {
    if (requestPermission) {
      const perm = await ln.requestPermissions();
      if (perm && perm.display !== 'granted') return;
    }
    const pending = await ln.getPending();
    if (pending && pending.notifications && pending.notifications.length) {
      await ln.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }
    const now = new Date();
    const notes = [];
    alive().forEach(p => {
      const due = L.parseISO(L.dueDate(p, todayISO()));
      due.setHours(9, 0, 0, 0);
      if (due <= now) { due.setDate(now.getDate()); due.setHours(9, 0, 0, 0); if (due <= now) due.setDate(due.getDate() + 1); }
      notes.push({ id: notifId(p.id), title: 'Toca regar: ' + p.name,
        body: p.name + ' (' + (p.location || 'sin ubicación') + ') te espera con sed.',
        schedule: { at: due }, iconColor: '#2f80ed' });
      Object.keys(L.TASK_TYPES).forEach(k => {
        const d = L.taskDueIn(p.tasks[k], todayISO());
        if (d === null) return;
        const when = L.parseISO(L.addDays(todayISO(), Math.max(0, d)));
        when.setHours(9, 30, 0, 0);
        if (when <= now) when.setDate(when.getDate() + 1);
        notes.push({ id: notifId(p.id + '-' + k), title: L.TASK_TYPES[k].name + ': ' + p.name,
          body: 'Hoy toca ' + L.TASK_TYPES[k].name.toLowerCase() + ' a ' + p.name + '.',
          schedule: { at: when }, iconColor: '#57a773' });
      });
    });
    if (notes.length) await ln.schedule({ notifications: notes });
  } catch (e) { /* las notificaciones nunca deben romper la app */ }
}
/* ---------- Widget de pantalla de inicio (puente nativo) ---------- */
function updateWidget() {
  try {
    const t = todayISO();
    const due = alive().filter(p => L.isDue(p, t));
    const data = { dueCount: due.length, dueNames: due.map(p => p.name), total: alive().length, updatedAt: new Date().toISOString() };
    ['PlantWidget', 'PlantappWidget', 'WidgetBridge'].forEach(name => {
      const pl = capPlugin(name);
      if (pl && pl.saveWidgetData) pl.saveWidgetData({ json: JSON.stringify(data) });
    });
  } catch (e) { /* sin widget en web */ }
}

/* ---------- Utilidades ---------- */
function fmtDate(iso) {
  return L.parseISO(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}
function fmtShort(iso) {
  return L.parseISO(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}
function dueText(p) {
  const d = L.dueIn(p, todayISO());
  if (d < 0) return 'Riego con ' + (-d) + (d === -1 ? ' día' : ' días') + ' de retraso';
  if (d === 0) return 'Toca regar hoy';
  if (d === 1) return 'Riego mañana';
  return 'Riego en ' + d + ' días';
}
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
function header() {
  const t = new Date();
  $('#todayLabel').textContent = t.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = alive().length;
  const due = alive().filter(p => L.isDue(p, todayISO())).length;
  $('#heroSub').textContent = n === 0 ? 'Añade tu primera planta' :
    n + (n === 1 ? ' planta' : ' plantas') + ' en casa' + (due ? ' · ' + due + ' por regar' : ' · todo bajo control');
}
function thirstBar(p) {
  const th = L.thirst(p, todayISO());
  const color = th >= 100 ? 'var(--red)' : th >= 70 ? 'var(--amber)' : 'var(--blue)';
  return '<div class="thirst" title="Sed ' + th + '%"><i style="width:' + th + '%;background:' + color + '"></i></div>' +
    '<span class="thirst-label">Sed ' + th + '%</span>';
}
function kiraBadge(p) {
  if (!state.settings.kiraMode) return '';
  const sp = L.SPECIES[p.species];
  return sp && sp.toxicKira ? '<span class="pill kira" title="Peligrosa si Kira la mordisquea">🐾 Ojo Kira</span>' : '';
}
function plantSpeech(p) {
  const t = todayISO(), ph = L.phase(p, t), th = L.thirst(p, t);
  if (p.archived) return 'Gracias por cuidarme. Guárdame en tu jardín de recuerdos.';
  if (ph === 'muerta') return 'Estoy muy malita… ¿probamos el modo rescate juntas?';
  if (ph === 'decaida') return 'Tengo sed, David. Un vasito de agua y revivo.';
  if (th >= 70) return 'Ya voy teniendo sed. Mañana me toca, ¿eh?';
  if (p.lastWatered === t) return '¡Qué fresquita estoy hoy! Gracias.';
  return 'Estoy sana y contenta en ' + (p.location || 'casa') + '.';
}

/* ---------- Vistas ---------- */
function render(preserveScroll) {
  const y = preserveScroll ? window.scrollY : 0;
  header();
  $$('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.nav === view));
  const app = $('#app');
  if (detailId) app.innerHTML = detailHTML();
  else if (view === 'hoy') app.innerHTML = hoyHTML();
  else if (view === 'plantas') app.innerHTML = plantasHTML();
  else if (view === 'semana') app.innerHTML = semanaHTML();
  else app.innerHTML = jardinHTML();
  hydrateImages(app);
  bind(app);
  window.scrollTo(0, y);
}
function weatherAlertsHTML() {
  const outdoor = alive().filter(p => p.outdoor);
  if (!outdoor.length) return '';
  const w = weatherCache;
  let body;
  if (!w) body = '<p class="muted small">Consultando el cielo de ' + esc(state.settings.city) + '…</p>';
  else if (w.error) body = '<p class="muted small">No pude consultar el clima ahora. <button class="link-btn" data-weather>Reintentar</button></p>';
  else {
    const alerts = [];
    w.days.forEach(d => {
      if (d.tmin <= 2) alerts.push('🥶 Helada (' + Math.round(d.tmin) + '°) el ' + fmtShort(d.date) + ': mete dentro a ' + outdoor.map(p => esc(p.name)).join(', ') + '.');
      if (d.tmax >= 35) alerts.push('🥵 Ola de calor (' + Math.round(d.tmax) + '°) el ' + fmtShort(d.date) + ': sombra y riego extra para la terraza.');
      if (d.rain >= 15) alerts.push('🌧️ Lluvia fuerte (' + Math.round(d.rain) + ' mm) el ' + fmtShort(d.date) + ': revisa que no se encharquen.');
    });
    body = alerts.length ? alerts.map(a => '<p class="alert-line">' + a + '</p>').join('')
      : '<p class="muted small">Sin alertas para la terraza en ' + esc(state.settings.city) + ' estos días. 🌤️</p>';
  }
  return '<section class="card"><div class="spread"><h2>🌤️ Clima y terraza</h2>' +
    '<button class="link-btn" data-weather-city>' + esc(state.settings.city) + ' ✎</button></div>' + body + '</section>';
}
let weatherCache = null;
async function loadWeather(force) {
  const key = 'plantapp-weather';
  try {
    const cached = JSON.parse(localStorage.getItem(key) || 'null');
    if (!force && cached && Date.now() - cached.at < 3 * 3600 * 1000 && cached.city === state.settings.city) {
      weatherCache = cached; return;
    }
  } catch (e) { /* sin caché */ }
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + state.settings.lat +
      '&longitude=' + state.settings.lon + '&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&forecast_days=4&timezone=auto';
    const r = await fetch(url);
    const j = await r.json();
    const days = j.daily.time.map((date, i) => ({
      date, tmin: j.daily.temperature_2m_min[i], tmax: j.daily.temperature_2m_max[i], rain: j.daily.precipitation_sum[i]
    }));
    weatherCache = { at: Date.now(), city: state.settings.city, days };
    localStorage.setItem(key, JSON.stringify(weatherCache));
  } catch (e) { weatherCache = { error: true }; }
  if (view === 'hoy' && !detailId) render(true);
}
function hoyHTML() {
  const t = todayISO();
  const plants = alive();
  const due = plants.filter(p => L.isDue(p, t));
  const doneToday = plants.filter(p => p.lastWatered === t && !L.isDue(p, t)).length;
  const taskList = [];
  plants.forEach(p => L.dueTasks(p, t).forEach(dt => taskList.push({ plant: p, type: dt.type })));
  const total = due.length + doneToday;
  const pct = total === 0 ? 100 : Math.round(doneToday / total * 100);
  const season = L.seasonOf(t);
  let h = '<section class="card"><div class="spread"><div><h2>Cuidados de hoy</h2>' +
    '<p class="muted" style="margin:5px 0 0">' +
    (total === 0 ? 'Nada que regar hoy. Tus plantas, felices.' :
      doneToday + ' de ' + total + (total === 1 ? ' riego hecho' : ' riegos hechos') +
      (due.length ? '. Te queda poquito.' : '. Todo hecho por hoy.')) +
    '</p><p class="muted small" style="margin:4px 0 0">' + season.name + ': ' +
    (season.factor > 1 ? 'riego más espaciado (beben menos).' : season.factor < 1 ? 'riego más frecuente (hace calor).' : 'ritmo normal de riego.') +
    '</p></div><span class="badge">' + pct + '%</span></div>' +
    '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
    (due.length ? '<button class="btn block" data-ronda style="margin-top:14px">▶ Ronda guiada por estancias (' + due.length + ')</button>' : '') +
    '</section>';
  h += weatherAlertsHTML();
  /* Planta habla + modo Kira */
  const speaker = due[0] || plants.slice().sort((a, b) => L.thirst(b, t) - L.thirst(a, t))[0];
  if (speaker) {
    h += '<section class="card speech"><div class="thumb-sm">' + plantImg(speaker, L.phase(speaker, t)) + '</div>' +
      '<div style="flex:1"><b>' + esc(speaker.name) + ' dice:</b><p class="speech-text">«' + esc(plantSpeech(speaker)) + '»</p>' +
      (state.settings.kiraMode ? '<p class="muted small">🐾 Kira supervisa la ronda. Ojo con las plantas marcadas «Ojo Kira».</p>' : '') +
      '</div><button class="btn secondary" data-speak="' + speaker.id + '" aria-label="Escuchar">🔊</button></section>';
  }
  h += '<div class="section-head"><h2 class="section-title">Para hoy</h2><span>mantén pulsado para regar</span></div>';
  const tasks = plants.filter(p => L.isDue(p, t) || p.lastWatered === t);
  if (!tasks.length) {
    h += '<div class="card empty">Ninguna planta tiene sed hoy.</div>';
  } else {
    h += tasks.map(p => {
      const done = !L.isDue(p, t);
      const ph = L.phase(p, t);
      return '<article class="task" data-task="' + p.id + '">' +
        '<div class="thumb">' + plantImg(p, ph) + '</div>' +
        '<div class="task-info"><span class="pill ' + ph + '">' + PHASE_LABEL[ph] + '</span> ' + kiraBadge(p) +
        '<h3 style="margin-top:7px">' + esc(p.name) + ' · ' + L.recommendedWaterMl(p) + ' ml</h3>' +
        '<p>' + esc(p.location || '') + ' · ' + (done ? 'Regada hoy' : dueText(p)) + '</p>' + thirstBar(p) + '</div>' +
        (done ? '<button class="btn" disabled>Regada ✓</button>'
          : '<button class="btn hold-btn" data-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">Regada</span></button>') +
        '</article>';
    }).join('');
  }
  if (taskList.length) {
    h += '<div class="section-head"><h2 class="section-title">Otros cuidados</h2><span>abono y demás</span></div>';
    h += taskList.map(x => {
      const tt = L.TASK_TYPES[x.type];
      return '<article class="task"><div class="task-icon">' + tt.icon + '</div>' +
        '<div class="task-info"><h3>' + tt.name + ' · ' + esc(x.plant.name) + '</h3>' +
        '<p>' + esc(x.plant.location || '') + ' · cada ' + x.plant.tasks[x.type].freq + ' días</p></div>' +
        '<button class="btn secondary" data-task-done="' + x.plant.id + ':' + x.type + '">Hecho</button></article>';
    }).join('');
  }
  const aq = aquariumDue();
  if (aq) {
    h += '<section class="card"><h2>🐢 Agua del acuario</h2><p class="muted small">Toca cambiar el agua de Dyralia y Zayd. Esa agua, sin cloro y con nutrientes, les encanta a monstera, poto y alocasia: úsala para regarlas hoy.</p>' +
      '<button class="btn secondary" data-aquarium>Cambio hecho</button></section>';
  }
  h += '<div class="section-head"><h2 class="section-title">Tus plantas</h2><span>de un vistazo</span></div>' + gridHTML(plants);
  h += '<button class="add-btn" data-add>+ Añadir una planta</button>';
  return h;
}
function aquariumDue() {
  const last = state.settings.aquariumLastChange;
  if (!last) return true;
  return L.diffDays(last, todayISO()) >= (state.settings.aquariumFreq || 7);
}
function gridHTML(plants) {
  const t = todayISO();
  if (!plants.length) return '<div class="card empty">Todavía no hay plantas. Añade la primera.</div>';
  return '<div class="grid">' + plants.map(p => {
    const ph = L.phase(p, t);
    return '<button class="plant-card" data-open="' + p.id + '">' +
      '<span class="plant-img">' + (p.photo ? '<img class="real-photo" src="' + p.photo + '" alt="">' : plantImg(p, ph)) + '</span>' +
      '<span class="plant-body" style="display:block"><span class="pill ' + ph + '">' + PHASE_LABEL[ph] + '</span> ' + kiraBadge(p) +
      '<h3>' + esc(p.name) + '</h3><p>' + esc(p.location || 'Sin ubicación') + '<br>' + dueText(p) + '</p>' + thirstBar(p) + '</span></button>';
  }).join('') + '</div>';
}
function filteredPlants() {
  const t = todayISO();
  return alive().filter(p => {
    if (filterPhase !== 'todas' && L.phase(p, t) !== filterPhase) return false;
    if (filterLoc !== 'todas' && (p.location || 'Sin ubicación') !== filterLoc) return false;
    if (filterText) {
      const hay = (p.name + ' ' + (L.SPECIES[p.species] ? L.SPECIES[p.species].name : '') + ' ' + (p.location || '')).toLowerCase();
      if (hay.indexOf(filterText.toLowerCase()) < 0) return false;
    }
    return true;
  });
}
function plantasHTML() {
  const locs = Array.from(new Set(alive().map(p => p.location || 'Sin ubicación')));
  let h = '<div class="section-head" style="margin-top:2px"><h2 class="section-title">Todas tus plantas</h2>' +
    '<span>' + alive().length + '</span></div>';
  h += '<div class="filters"><input id="f-search" type="search" placeholder="🔎 Buscar planta, especie, sitio…" value="' + esc(filterText) + '">' +
    '<div class="row wrap">' +
    ['todas', 'sana', 'decaida', 'muerta'].map(ph =>
      '<button class="chip' + (filterPhase === ph ? ' active' : '') + '" data-filter-phase="' + ph + '">' +
      (ph === 'todas' ? 'Todas' : PHASE_LABEL[ph]) + '</button>').join('') +
    '<select id="f-loc" class="chip-select"><option value="todas">Todas las estancias</option>' +
    locs.map(l => '<option' + (filterLoc === l ? ' selected' : '') + ' value="' + esc(l) + '">' + esc(l) + '</option>').join('') +
    '</select></div>' +
    '<div class="row wrap" style="margin-top:8px">' +
    '<button class="chip' + (plantasMode === 'rejilla' ? ' active' : '') + '" data-mode="rejilla">▦ Rejilla</button>' +
    '<button class="chip' + (plantasMode === 'plano' ? ' active' : '') + '" data-mode="plano">🏠 Plano de casa</button>' +
    '<button class="chip" data-identify>📷 Identificar por foto</button></div></div>';
  if (plantasMode === 'plano') h += planoHTML();
  else {
    const list = filteredPlants();
    h += list.length ? gridHTML(list) : '<div class="card empty">Ninguna planta encaja con ese filtro.</div>';
  }
  h += '<button class="add-btn" data-add style="margin-top:14px">+ Añadir una planta</button>';
  return h;
}
function planoHTML() {
  const t = todayISO();
  const rooms = {};
  alive().forEach(p => {
    const r = p.location || 'Sin ubicación';
    (rooms[r] = rooms[r] || []).push(p);
  });
  const names = Object.keys(rooms);
  if (!names.length) return '<div class="card empty">Añade plantas con ubicación y aquí verás tu casa.</div>';
  return '<div class="plano">' + names.map(r =>
    '<section class="room"><h3>' + (/terraza|exterior|balc/i.test(r) ? '🌤️ ' : '🛋️ ') + esc(r) + '</h3><div class="room-plants">' +
    rooms[r].map(p => {
      const ph = L.phase(p, t);
      return '<button class="room-plant" data-open="' + p.id + '"><span class="room-img">' + plantImg(p, ph) + '</span>' +
        '<span>' + esc(p.name) + '</span><small class="' + ph + '-text">' + PHASE_LABEL[ph] + '</small></button>';
    }).join('') + '</div></section>').join('') + '</div>';
}
function semanaHTML() {
  const t = todayISO();
  const season = L.seasonOf(t);
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const day = L.addDays(t, i);
    const items = [];
    alive().forEach(p => {
      if (L.dueDate(p, t) === day || (i === 0 && L.dueDate(p, t) < day)) items.push('💧 Regar ' + esc(p.name));
      Object.keys(L.TASK_TYPES).forEach(k => {
        const d = L.taskDueIn(p.tasks[k], t);
        if (d !== null && ((d === i) || (i === 0 && d < 0))) items.push(L.TASK_TYPES[k].icon + ' ' + L.TASK_TYPES[k].name + ' ' + esc(p.name));
      });
      const b = L.nextBirthday(p, t);
      if (b && b.date === day) items.push('🎂 Cumpleaños de ' + esc(p.name) + ' (' + b.years + (b.years === 1 ? ' año' : ' años') + ')');
      const f = L.flowerCountdown(p, t);
      if (f && !f.inSeason && f.date === day) items.push('🌸 Empieza la época de flor de ' + esc(p.name));
    });
    if (i === 0 && aquariumDue()) items.push('🐢 Cambiar agua del acuario');
    const d = L.parseISO(day);
    rows += '<div class="day' + (i === 0 ? ' today' : '') + '">' +
      '<div class="date-box"><div>' + d.getDate() + '<small>' +
      d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '') + '</small></div></div>' +
      '<p>' + (items.length ? items.join('<br>') : '<span class="muted">Sin cuidados</span>') + '</p></div>';
  }
  let h = '<section class="card"><h2>Esta semana</h2><p class="muted small" style="margin:5px 0 8px">' +
    season.name + ': ' + (season.factor > 1 ? 'en invierno las plantas beben menos, riegos más espaciados.' :
      season.factor < 1 ? 'en verano piden agua más a menudo.' : 'ritmo normal de riego.') + '</p>' + rows + '</section>';
  const upcoming = [];
  alive().forEach(p => {
    const b = L.nextBirthday(p, t);
    if (b && b.inDays <= 60) upcoming.push({ inDays: b.inDays, text: '🎂 ' + esc(p.name) + ' cumple ' + b.years + (b.years === 1 ? ' año' : ' años') + ' el ' + fmtShort(b.date) });
    const f = L.flowerCountdown(p, t);
    if (f) upcoming.push({ inDays: f.inDays, text: f.inSeason
      ? '🌸 ' + esc(p.name) + ' está en época de floración'
      : '🌸 Floración de ' + esc(p.name) + ' hacia el ' + fmtShort(f.date) + ' (en ' + f.inDays + ' días)' });
  });
  if (upcoming.length) {
    upcoming.sort((a, b) => a.inDays - b.inDays);
    h += '<section class="card"><h2>🎂 Cumpleaños y flores</h2>' +
      upcoming.map(u => '<p class="alert-line">' + u.text + '</p>').join('') + '</section>';
  }
  return h;
}
function jardinHTML() {
  const t = todayISO();
  const s = L.stats(state.plants, t);
  const medals = L.medals(state.plants, t);
  const memories = state.plants.filter(p => p.archived);
  let h = '<div class="section-head" style="margin-top:2px"><h2 class="section-title">Tu jardín</h2><span>logros y recuerdos</span></div>';
  h += '<section class="card"><h2>🔥 Racha sin culpa</h2>' +
    '<p class="big-number">' + s.streak.current + ' <small>días de cuidados seguidos</small></p>' +
    '<p class="muted small">Sin castigos: un día de hueco no rompe tu racha, solo la pausa. ' +
    'Llevas ' + s.careDays + ' días cuidando plantas y tu mejor racha es de ' + s.streak.best + '.</p></section>';
  h += '<section class="card"><h2>🍃 Medallas hoja</h2><div class="medals">' +
    medals.map(m => '<div class="medal' + (m.earned ? ' earned' : '') + '"><span class="medal-icon">' + m.icon + '</span>' +
      '<b>' + m.name + '</b><small>' + m.desc + '</small></div>').join('') + '</div></section>';
  h += '<section class="card"><h2>🕯️ Jardín de recuerdos</h2>' +
    (memories.length ? memories.map(p =>
      '<article class="task"><div class="thumb">' + plantImg(p, 'sana') + '</div>' +
      '<div class="task-info"><h3>' + esc(p.name) + '</h3><p>' + esc(p.memoryNote || 'Siempre en el jardín.') +
      (p.archivedAt ? '<br>Desde el ' + fmtShort(p.archivedAt) : '') + '</p></div>' +
      '<button class="btn secondary" data-restore="' + p.id + '">Revive</button></article>').join('')
      : '<p class="muted small">Aquí guardaremos con cariño las plantas que ya no estén, sin borrar su historia.</p>') +
    '</section>';
  h += '<section class="card"><h2>💾 Copia de seguridad</h2>' +
    '<p class="muted small">Exporta tus plantas e historial a un archivo, o importa una copia anterior. Tus datos solo viven en este móvil.</p>' +
    '<div class="row wrap"><button class="btn secondary" data-export>Exportar copia</button>' +
    '<label class="btn secondary file-label">Importar copia<input type="file" id="importFile" accept="application/json" hidden></label></div></section>';
  h += '<section class="card"><h2>🐾 Modo Kira</h2>' +
    '<p class="muted small">Kira supervisa el jardín. Las plantas peligrosas si las mordisquea van marcadas «Ojo Kira».</p>' +
    '<button class="btn secondary" data-kira-toggle>' + (state.settings.kiraMode ? 'Desactivar modo Kira' : 'Activar modo Kira') + '</button></section>';
  return h;
}

/* ---------- Ficha de planta: centro de todo lo suyo ---------- */
function detailHTML() {
  const p = byId(detailId);
  if (!p) { detailId = null; return hoyHTML(); }
  const t = todayISO(), ph = L.phase(p, t);
  const sp = L.SPECIES[p.species] || {};
  const mother = p.motherId ? byId(p.motherId) : null;
  const children = state.plants.filter(x => x.motherId === p.id);
  const b = L.nextBirthday(p, t);
  const fl = L.flowerCountdown(p, t);
  const lightOk = p.lightLevel ? (p.lightLevel >= (sp.light || 2) ? '✅ Luz suficiente aquí' : '⚠️ Aquí le falta luz') : null;
  let h = '<button class="back" data-back>‹ Volver</button>' +
    '<div class="detail-img" data-detail-img>' + plantImg(p, ph, 'img-fade') + '</div>';
  if (p.photo) h += '<div class="real-photo-box"><img src="' + p.photo + '" alt="Foto real de ' + esc(p.name) + '"><span>Foto real</span></div>';
  h += '<div class="row wrap"><span class="pill ' + ph + '">' + PHASE_LABEL[ph] + '</span>' + kiraBadge(p) +
    '<span class="muted">' + dueText(p) + '</span></div>' +
    '<h2 style="font-size:34px;margin:10px 0 0">' + esc(p.name) + '</h2>' +
    '<section class="card speech"><div style="flex:1"><p class="speech-text">«' + esc(plantSpeech(p)) + '»</p></div>' +
    '<button class="btn secondary" data-speak="' + p.id + '" aria-label="Escuchar">🔊</button></section>' +
    thirstBar(p) +
    '<div class="meta-grid">' +
    '<div><span>Especie</span><b>' + esc(sp.name || p.species) + '</b></div>' +
    '<div><span>Ubicación</span><b>' + esc(p.location || '—') + (p.outdoor ? ' 🌤️' : '') + '</b></div>' +
    '<div><span>Riego</span><b>Cada ' + L.effectiveFreq(p, t) + ' días' + (p.seasonal !== false && L.effectiveFreq(p, t) !== p.freq ? ' (' + L.seasonOf(t).name.toLowerCase() + '; base ' + p.freq + ')' : '') + '</b></div>' +
    '<div><span>Agua recomendada</span><b>' + L.recommendedWaterMl(p) + ' ml' + (p.water ? ' · tu ajuste: ' + esc(p.water) : '') + '</b></div>' +
    '<div><span>Luz ideal</span><b>' + (LIGHT_LABEL[sp.light] || '—') + '</b></div>' +
    '<div><span>Último riego</span><b>' + (p.lastWatered === t ? 'Hoy' : fmtDate(p.lastWatered)) + '</b></div>' +
    (b ? '<div><span>Cumpleaños</span><b>🎂 ' + fmtShort(b.date) + ' (' + b.years + (b.years === 1 ? ' año' : ' años') + ')</b></div>' : '') +
    (fl ? '<div><span>Floración</span><b>🌸 ' + (fl.inSeason ? 'En época de flor' : 'Hacia el ' + fmtShort(fl.date)) + '</b></div>' : '') +
    '</div>';
  if (!p.archived) {
    h += '<button class="btn block hold-btn" data-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">Regada · ' + L.recommendedWaterMl(p) + ' ml</span></button>' +
      '<p class="muted small" style="text-align:center;margin:6px 0 0">Toca o mantén pulsado para regar</p>';
  }
  if (ph !== 'sana' && !p.archived) {
    h += '<button class="btn block rescue-btn" data-rescue="' + p.id + '">🛟 Modo rescate</button>';
  }
  h += '<div class="actions"><button class="btn secondary" data-edit="' + p.id + '">Editar</button>' +
    '<button class="btn secondary" data-diagnose="' + p.id + '">🩺 Diagnóstico</button></div>';
  /* Cuidados programados */
  h += '<section class="card"><h2>🌿 Cuidados programados</h2>' +
    Object.keys(L.TASK_TYPES).map(k => {
      const tt = L.TASK_TYPES[k], task = p.tasks[k], d = L.taskDueIn(task, t);
      return '<div class="care-row"><span>' + tt.icon + ' <b>' + tt.name + '</b>' +
        (task.enabled ? '<small>' + (d <= 0 ? 'toca hoy' : 'en ' + d + ' días') + ' · cada ' + task.freq + ' días</small>' : '<small>desactivado</small>') + '</span>' +
        '<span class="row">' +
        (task.enabled ? '<button class="btn secondary small-btn" data-task-done="' + p.id + ':' + k + '">Hecho</button>' : '') +
        '<button class="chip' + (task.enabled ? ' active' : '') + '" data-task-toggle="' + p.id + ':' + k + '">' + (task.enabled ? 'ON' : 'OFF') + '</button></span></div>';
    }).join('') +
    '<p class="muted small">Girar la maceta un cuarto de vuelta cada semana la ayuda a crecer recta. El agua del acuario de Dyralia y Zayd le sienta de maravilla a esta planta si es de las que agradecen nutrientes.</p></section>';
  /* Luz */
  h += '<section class="card"><h2>☀️ Luz de su sitio</h2>' +
    '<p class="muted small">Necesita ' + (LIGHT_LABEL[sp.light] || 'luz media') + '. ' +
    (lightOk ? lightOk + ' (medido: nivel ' + p.lightLevel + '/3).' : 'Aún no has medido la luz donde está.') + '</p>' +
    '<button class="btn secondary" data-light="' + p.id + '">Medir luz aquí</button></section>';
  /* Familia y origen */
  h += '<section class="card"><h2>🌱 Familia y origen</h2>' +
    (mother ? '<p>Es esqueje de <button class="link-btn" data-open="' + mother.id + '">' + esc(mother.name) + '</button>.</p>' : '') +
    (children.length ? '<p>Sus esquejes: ' + children.map(c => '<button class="link-btn" data-open="' + c.id + '">' + esc(c.name) + '</button>').join(', ') + '.</p>' : '') +
    '<p class="muted small">' + (p.origin ? 'Origen: ' + esc(p.origin) + '. ' : '') +
    (p.price ? 'Costó ' + esc(p.price) + '. ' : '') + (p.notes ? esc(p.notes) : 'Sin notas todavía: edítala y cuenta su historia.') + '</p>' +
    '<button class="btn secondary" data-cutting="' + p.id + '">🌱 Añadir esqueje suyo</button></section>';
  /* Diario de fotos */
  h += '<section class="card"><h2>📸 Diario de crecimiento</h2>' +
    (p.photos.length ? '<div class="diary">' + p.photos.slice().reverse().map(ph2 =>
      '<figure><img src="' + ph2.src + '" alt=""><figcaption>' + fmtShort(ph2.date) + '</figcaption></figure>').join('') + '</div>'
      : '<p class="muted small">Añade fotos fechadas y verás cómo crece.</p>') +
    '<div class="row wrap"><label class="btn secondary file-label">📷 Foto real<input type="file" accept="image/*" capture="environment" data-photo-real="' + p.id + '" hidden></label>' +
    '<label class="btn secondary file-label">➕ Foto al diario<input type="file" accept="image/*" data-photo-diary="' + p.id + '" hidden></label></div></section>';
  /* Línea de vida */
  const life = [];
  (p.history || []).forEach(x => life.push({ date: x.date, icon: '💧', text: 'Riego' }));
  (p.events || []).forEach(e => life.push({ date: e.date, icon: eventIcon(e.type), text: e.text || e.type }));
  (p.photos || []).forEach(x => life.push({ date: x.date, icon: '📸', text: 'Foto de crecimiento' }));
  if (p.arrivedAt) life.push({ date: p.arrivedAt, icon: '🏠', text: 'Llegó a casa' });
  life.sort((a, b2) => a.date < b2.date ? 1 : -1);
  h += '<section class="card"><h2>🕰️ Línea de vida</h2>' +
    (life.length ? '<ul class="timeline">' + life.slice(0, 30).map(e =>
      '<li><span class="tl-icon">' + e.icon + '</span><span>' + esc(e.text) + '</span><small>' + fmtShort(e.date) + '</small></li>').join('') + '</ul>'
      : '<p class="muted small">Su historia empezará con el primer riego.</p>') + '</section>';
  /* Etiqueta QR y acciones finales */
  h += '<section class="card"><h2>🏷️ Etiqueta QR</h2><p class="muted small">Imprime su etiqueta y pégala en la maceta: al escanearla se abre esta ficha.</p>' +
    '<button class="btn secondary" data-qr="' + p.id + '">Ver etiqueta</button></section>';
  h += '<div class="actions">' +
    (p.archived
      ? '<button class="btn secondary" data-restore="' + p.id + '">Revive en mi jardín</button>'
      : '<button class="btn secondary" data-archive="' + p.id + '">🕯️ Al jardín de recuerdos</button>') +
    '<button class="btn danger" data-delete="' + p.id + '">Borrar</button></div>';
  h += '<div class="sim"><b>Simular</b> <span class="muted small">para probar las fases sin esperar</span>' +
    '<div class="row wrap"><button class="btn secondary" data-sim="1">+1 día sin regar</button>' +
    '<button class="btn secondary" data-sim="7">+7 días</button>' +
    '<button class="btn secondary" data-sim="reset">Reiniciar</button></div></div>';
  return h;
}
function eventIcon(type) {
  return { abono: '🌿', poda: '✂️', trasplante: '🪴', limpieza: '🧽', plagas: '🔍', girar: '🔄',
    rescate: '🛟', flor: '🌸', nota: '📝', diagnostico: '🩺', esqueje: '🌱', cumpleanos: '🎂' }[type] || '•';
}

/* ---------- Animación de riego ---------- */
const CAN_SVG = '<svg class="water-can" viewBox="0 0 200 150" aria-hidden="true">' +
  '<defs><linearGradient id="canG" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#9fd0ff"/><stop offset=".55" stop-color="#5b9fe8"/><stop offset="1" stop-color="#2f6fb8"/></linearGradient></defs>' +
  '<path d="M70 55 L18 95 L30 112 L78 82 Z" fill="url(#canG)"/>' +
  '<ellipse cx="22" cy="104" rx="14" ry="9" fill="#2f6fb8" transform="rotate(38 22 104)"/>' +
  '<rect x="72" y="48" width="86" height="78" rx="24" fill="url(#canG)"/>' +
  '<path d="M92 48 a23 23 0 0 1 46 0" fill="none" stroke="#2f6fb8" stroke-width="10" stroke-linecap="round"/>' +
  '<path d="M158 66 q34 14 0 44" fill="none" stroke="#2f6fb8" stroke-width="11" stroke-linecap="round"/>' +
  '<ellipse cx="115" cy="50" rx="30" ry="8" fill="#cfe9ff" opacity=".85"/></svg>';
function wateringAnimation(container, plant, done) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = container ? container.querySelector('img') : null;
  const finish = () => { if (done) done(); };
  if (!container || !img) { finish(); return; }
  imgSrc(plant.species, 'sana').then(sanaSrc => {
    if (reduced) { img.src = sanaSrc; setTimeout(finish, 220); return; }
    const layer = document.createElement('div');
    layer.className = 'water-layer';
    layer.innerHTML = CAN_SVG;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('span');
      d.className = 'drop';
      d.style.left = (30 + Math.random() * 34) + '%';
      d.style.top = (26 + Math.random() * 10) + '%';
      d.style.animationDelay = (0.55 + Math.random() * 0.55) + 's';
      layer.appendChild(d);
    }
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'sparkle';
      s.style.left = (28 + Math.random() * 44) + '%';
      s.style.top = (38 + Math.random() * 34) + '%';
      s.style.animationDelay = (0.8 + Math.random() * 0.6) + 's';
      layer.appendChild(s);
    }
    container.appendChild(layer);
    container.classList.add('watering');
    img.classList.add('img-fade');
    setTimeout(() => { img.style.opacity = '0.25'; img.style.transform = 'scale(.985)'; }, 620);
    setTimeout(() => { img.src = sanaSrc; img.style.opacity = '1'; img.style.transform = 'scale(1)'; }, 980);
    setTimeout(() => { container.classList.remove('watering'); layer.remove(); finish(); }, 1750);
  });
}
let wateringBusy = false;
function waterPlant(id, btn, after) {
  if (wateringBusy) return;
  const p = byId(id); if (!p) return;
  wateringBusy = true;
  if (btn) btn.disabled = true;
  const task = btn ? btn.closest('.task') : null;
  const rondaImg = btn ? btn.closest('.modal') : null;
  const container = task ? task.querySelector('.thumb')
    : rondaImg ? rondaImg.querySelector('[data-ronda-img]')
    : $('[data-detail-img]');
  wateringAnimation(container, p, () => {
    p.lastWatered = todayISO(); p.simDays = 0;
    p.history = p.history || []; p.history.push({ date: todayISO() });
    saveState(); wateringBusy = false;
    rescheduleNotifications(true);
    if (after) after();
    else { render(true); toast(p.name + ' regada. Vuelve a estar sana.'); }
  });
}
function completeTask(plantId, type) {
  const p = byId(plantId); if (!p || !p.tasks[type]) return;
  p.tasks[type].lastDone = todayISO();
  addEvent(p, type, L.TASK_TYPES[type].name + ' hecho');
  saveState(); rescheduleNotifications(true); render(true);
  toast(L.TASK_TYPES[type].icon + ' ' + L.TASK_TYPES[type].name + ' hecho en ' + p.name + '.');
}

/* ---------- Modales ---------- */
function openModal(html) {
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  hydrateImages(root);
  $('.modal-back', root).addEventListener('click', e => { if (e.target.classList.contains('modal-back')) closeModal(); });
  return root;
}
function closeModal() { $('#modalRoot').innerHTML = ''; }
function openForm(plant, preset) {
  const isNew = !plant;
  const draft = plant ? Object.assign({}, plant)
    : Object.assign({ name: '', species: 'monstera', location: '', freq: L.SPECIES.monstera.freq, water: '',
        potSize: 'mediana', seasonal: true, outdoor: false, arrivedAt: todayISO(), origin: '', price: '', notes: '', motherId: null }, preset || {});
  const root = openModal(
    '<h2>' + (isNew ? 'Añadir una planta' : 'Editar planta') + '</h2>' +
    '<div class="field"><label for="f-name">Nombre</label>' +
    '<input id="f-name" value="' + esc(draft.name) + '" placeholder="Ej.: Alocasia" autocomplete="off"></div>' +
    '<div class="field"><label>Especie</label><div class="species-grid">' +
    Object.keys(L.SPECIES).map(k =>
      '<button type="button" class="species-opt' + (draft.species === k ? ' selected' : '') + '" data-species-opt="' + k + '">' +
      '<img data-species="' + k + '" data-phase="sana" alt="">' +
      '<span>' + L.SPECIES[k].name + '</span></button>').join('') +
    '</div><button type="button" class="link-btn" data-identify>📷 ¿No sabes la especie? Identificar por foto</button></div>' +
    '<div class="field"><label for="f-location">Ubicación</label>' +
    '<input id="f-location" value="' + esc(draft.location) + '" placeholder="Ej.: Terraza" autocomplete="off"></div>' +
    '<div class="field"><label for="f-freq">Regar cada (días, base)</label>' +
    '<input id="f-freq" type="number" min="1" max="90" inputmode="numeric" value="' + draft.freq + '"></div>' +
    '<div class="field"><label for="f-pot">Tamaño de maceta</label><select id="f-pot">' +
    [['pequena', 'Pequeña'], ['mediana', 'Mediana'], ['grande', 'Grande']].map(o =>
      '<option value="' + o[0] + '"' + (draft.potSize === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
    '</select><small class="muted" id="f-water-hint"></small></div>' +
    '<div class="field"><label for="f-water">Cantidad de agua (opcional, si no, la recomendada)</label>' +
    '<input id="f-water" value="' + esc(draft.water) + '" placeholder="Ej.: 500 ml" autocomplete="off"></div>' +
    '<div class="field"><label for="f-arrived">Fecha de llegada (su cumpleaños)</label>' +
    '<input id="f-arrived" type="date" value="' + esc(draft.arrivedAt || todayISO()) + '"></div>' +
    '<div class="field"><label for="f-origin">Origen (de dónde vino, quién la regaló…)</label>' +
    '<input id="f-origin" value="' + esc(draft.origin || '') + '" autocomplete="off"></div>' +
    '<div class="field"><label for="f-price">Precio (opcional)</label>' +
    '<input id="f-price" value="' + esc(draft.price || '') + '" placeholder="Ej.: 12 €" autocomplete="off"></div>' +
    '<div class="field"><label for="f-notes">Notas</label>' +
    '<textarea id="f-notes" rows="2">' + esc(draft.notes || '') + '</textarea></div>' +
    '<label class="check-row"><input type="checkbox" id="f-seasonal"' + (draft.seasonal !== false ? ' checked' : '') + '> Ajuste estacional de riego</label>' +
    '<label class="check-row"><input type="checkbox" id="f-outdoor"' + (draft.outdoor ? ' checked' : '') + '> Está en exterior (alertas de clima)</label>' +
    '<button class="btn block" id="f-save" style="margin-top:12px">' + (isNew ? 'Añadir planta' : 'Guardar cambios') + '</button>' +
    '<button class="btn secondary block" id="f-cancel" style="margin-top:10px">Cancelar</button>');
  const hint = () => {
    $('#f-water-hint').textContent = 'Recomendado para esta especie y maceta: ' +
      L.recommendedWaterMl({ species: draft.species, potSize: $('#f-pot').value }) + ' ml · Luz ideal: ' +
      LIGHT_LABEL[L.SPECIES[draft.species].light] +
      (L.SPECIES[draft.species].toxicKira ? ' · 🐾 Ojo Kira si la mordisquea' : ' · 🐾 Segura para Kira');
  };
  hint();
  $('#f-pot').onchange = hint;
  $('#f-cancel').onclick = closeModal;
  $$('[data-species-opt]', root).forEach(b => b.onclick = () => {
    draft.species = b.dataset.speciesOpt;
    $$('[data-species-opt]', root).forEach(x => x.classList.toggle('selected', x === b));
    if (isNew) $('#f-freq').value = L.SPECIES[draft.species].freq;
    hint();
  });
  const idBtn = $('[data-identify]', root);
  if (idBtn) idBtn.onclick = () => openIdentify(species => { draft.species = species; openForm(plant, Object.assign(draft, { species })); });
  $('#f-save').onclick = () => {
    const name = $('#f-name').value.trim() || L.SPECIES[draft.species].name;
    const freq = Math.min(90, Math.max(1, parseInt($('#f-freq').value, 10) || L.SPECIES[draft.species].freq));
    const fields = {
      name, species: draft.species, location: $('#f-location').value.trim(), freq,
      water: $('#f-water').value.trim(), potSize: $('#f-pot').value,
      arrivedAt: $('#f-arrived').value || todayISO(), origin: $('#f-origin').value.trim(),
      price: $('#f-price').value.trim(), notes: $('#f-notes').value.trim(),
      seasonal: $('#f-seasonal').checked, outdoor: $('#f-outdoor').checked
    };
    if (isNew) {
      const np = migratePlant(Object.assign({
        id: 'p-' + Date.now().toString(36), lastWatered: todayISO(), simDays: 0,
        history: [{ date: todayISO() }], motherId: draft.motherId || null
      }, fields));
      if (np.motherId) addEvent(np, 'esqueje', 'Esqueje de ' + ((byId(np.motherId) || {}).name || 'su madre'));
      state.plants.push(np);
      toast(name + ' añadida.');
    } else {
      Object.assign(byId(plant.id), fields);
      toast('Cambios guardados.');
    }
    saveState(); closeModal(); rescheduleNotifications(true); render();
  };
  setTimeout(() => { const el = $('#f-name'); if (el) el.focus(); }, 60);
}
/* Identificar por foto: comparador honesto, sin IA inventada */
function openIdentify(onPick) {
  const root = openModal('<h2>📷 Identificar por foto</h2>' +
    '<p class="muted small">Haz una foto de tu planta y compárala con el catálogo. Plantapp no finge una IA que no tiene: tú eliges la que coincide.</p>' +
    '<label class="btn secondary file-label">Hacer / elegir foto<input type="file" accept="image/*" capture="environment" id="id-photo" hidden></label>' +
    '<div id="id-preview" style="margin:12px 0"></div>' +
    '<div class="species-grid">' + Object.keys(L.SPECIES).map(k =>
      '<button type="button" class="species-opt" data-id-pick="' + k + '">' +
      '<img data-species="' + k + '" data-phase="sana" alt=""><span>' + L.SPECIES[k].name + '</span></button>').join('') +
    '</div><button class="btn secondary block" id="id-cancel" style="margin-top:12px">Cancelar</button>');
  $('#id-cancel').onclick = closeModal;
  $('#id-photo').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    readPhoto(f, src => { $('#id-preview').innerHTML = '<img class="identify-preview" src="' + src + '" alt="Tu foto">'; });
  };
  $$('[data-id-pick]', root).forEach(b => b.onclick = () => {
    closeModal();
    if (onPick) onPick(b.dataset.idPick);
    else openForm(null, { species: b.dataset.idPick, name: L.SPECIES[b.dataset.idPick].name, freq: L.SPECIES[b.dataset.idPick].freq });
  });
}
/* Ronda guiada por estancias */
let ronda = null;
function openRonda() {
  const t = todayISO();
  const due = alive().filter(p => L.isDue(p, t));
  const rooms = {};
  due.forEach(p => { const r = p.location || 'Sin ubicación'; (rooms[r] = rooms[r] || []).push(p); });
  const queue = [];
  Object.keys(rooms).forEach(r => rooms[r].forEach(p => queue.push(p.id)));
  ronda = { queue, i: 0 };
  showRondaStep();
}
function showRondaStep() {
  if (!ronda || ronda.i >= ronda.queue.length) {
    ronda = null;
    openModal('<h2>🎉 Ronda terminada</h2><p>Todas regadas, estancia a estancia. Kira aprueba la ronda. 🐾</p>' +
      '<button class="btn block" onclick="document.querySelector(\'#modalRoot\').innerHTML=\'\'">Cerrar</button>');
    render(true);
    return;
  }
  const p = byId(ronda.queue[ronda.i]);
  const root = openModal('<p class="muted small">Ronda guiada · ' + (ronda.i + 1) + ' de ' + ronda.queue.length +
    ' · 📍 ' + esc(p.location || 'Sin ubicación') + '</p>' +
    '<div class="progress"><i style="width:' + Math.round(ronda.i / ronda.queue.length * 100) + '%"></i></div>' +
    '<div class="detail-img" data-ronda-img style="margin-top:12px">' + plantImg(p, L.phase(p, todayISO())) + '</div>' +
    '<h2>' + esc(p.name) + '</h2><p class="speech-text">«' + esc(plantSpeech(p)) + '»</p>' +
    '<p class="muted small">' + L.recommendedWaterMl(p) + ' ml recomendados</p>' +
    '<button class="btn block hold-btn" data-ronda-water="' + p.id + '"><span class="hold-fill"></span><span class="hold-label">Regada, siguiente</span></button>' +
    '<div class="actions"><button class="btn secondary" data-ronda-skip>Saltar</button>' +
    '<button class="btn secondary" data-ronda-end>Terminar ronda</button></div>');
  $('[data-ronda-water]', root).onclick = e => {
    waterPlant(p.id, e.currentTarget, () => { ronda.i++; showRondaStep(); });
  };
  $('[data-ronda-skip]', root).onclick = () => { ronda.i++; showRondaStep(); };
  $('[data-ronda-end]', root).onclick = () => { ronda = null; closeModal(); render(true); };
}
/* Modo rescate */
const RESCUE_STEPS = [
  'Toca la tierra: si está seca como una piedra, riega despacio en dos tandas para que absorba.',
  'Si está encharcada, no riegues: vacía el plato y deja que se airee un día.',
  'Retira hojas muertas o amarillas con tijera limpia; no arranques las verdes.',
  'Ponla en luz indirecta brillante, lejos de radiadores y corrientes.',
  'Nada de abono hasta que brote de nuevo: ahora solo agua y paciencia.',
  'Revisa el envés de las hojas por si hay plaga y limpia con paño húmedo.'
];
function openRescue(id) {
  const p = byId(id);
  let step = 0;
  const show = () => {
    const root = openModal('<h2>🛟 Modo rescate · ' + esc(p.name) + '</h2>' +
      '<div class="detail-img">' + plantImg(p, L.phase(p, todayISO())) + '</div>' +
      '<p class="muted small">Paso ' + (step + 1) + ' de ' + RESCUE_STEPS.length + '</p>' +
      '<p class="rescue-step">' + RESCUE_STEPS[step] + '</p>' +
      (step < RESCUE_STEPS.length - 1
        ? '<button class="btn block" id="rescue-next">Hecho, siguiente</button>'
        : '<button class="btn block" id="rescue-done">Rescate completado 🌱</button>') +
      '<button class="btn secondary block" id="rescue-close" style="margin-top:10px">Cerrar</button>');
    const next = $('#rescue-next', root);
    if (next) next.onclick = () => { step++; show(); };
    const done = $('#rescue-done', root);
    if (done) done.onclick = () => {
      addEvent(p, 'rescate', 'Modo rescate completado');
      if (L.phase(p, todayISO()) !== 'sana') { p.lastWatered = todayISO(); p.simDays = 0; p.history.push({ date: todayISO() }); }
      saveState(); closeModal(); render(true);
      toast('🛟 ' + p.name + ' en recuperación. Tú puedes.');
    };
    $('#rescue-close', root).onclick = closeModal;
  };
  show();
}
/* Diagnóstico guiado */
const DIAGNOSIS = [
  { id: 'amarillas', label: '🍂 Hojas amarillas', advice: 'Suele ser exceso de agua o falta de luz. Deja secar la capa superior antes de regar y acércala a luz indirecta.' },
  { id: 'puntas', label: '🔥 Puntas secas/marrones', advice: 'Ambiente seco o sales del agua. Pulveriza, aleja de radiadores y de vez en cuando riega con agua reposada o del acuario.' },
  { id: 'manchas', label: '🟤 Manchas en hojas', advice: 'Puede ser hongo por mojar las hojas o sol directo. Riega la tierra, no la planta, y quita las hojas muy afectadas.' },
  { id: 'caidas', label: '🥀 Hojas caídas', advice: 'Sed o raíces ahogadas. Toca la tierra: si está seca, riega; si está empapada, espera y vacía el plato.' },
  { id: 'bichos', label: '🪲 Bichitos / telarañas', advice: 'Aísla la planta, limpia hojas con paño y jabón potásico, y repite a la semana. Revisa las vecinas.' },
  { id: 'sin-crecer', label: '🐌 No crece', advice: 'Puede pedir abono, más luz o maceta mayor. En invierno es normal que descanse.' }
];
function openDiagnose(id) {
  const p = byId(id);
  const root = openModal('<h2>🩺 Diagnóstico · ' + esc(p.name) + '</h2>' +
    '<p class="muted small">¿Qué le ves? Te doy la causa más probable y qué hacer.</p>' +
    DIAGNOSIS.map(d => '<button class="btn secondary block diag-opt" data-diag="' + d.id + '">' + d.label + '</button>').join('') +
    '<div id="diag-result"></div>' +
    '<button class="btn secondary block" id="diag-close" style="margin-top:12px">Cerrar</button>');
  $('#diag-close', root).onclick = closeModal;
  $$('[data-diag]', root).forEach(b => b.onclick = () => {
    const d = DIAGNOSIS.find(x => x.id === b.dataset.diag);
    $('#diag-result').innerHTML = '<section class="card" style="margin-top:12px"><b>' + d.label + '</b><p>' + d.advice + '</p></section>';
    addEvent(p, 'diagnostico', 'Diagnóstico: ' + d.label.replace(/^\S+\s/, ''));
    saveState();
  });
}
/* Medidor de luz con la cámara */
function openLight(id) {
  const p = byId(id);
  const sp = L.SPECIES[p.species] || {};
  const root = openModal('<h2>☀️ Medir luz · ' + esc(p.name) + '</h2>' +
    '<p class="muted small">Apunta la cámara hacia donde está la planta (sin tapar el objetivo) y mide. Es una estimación con la cámara, no un luxómetro profesional.</p>' +
    '<video id="light-video" autoplay playsinline muted style="width:100%;border-radius:16px;background:#000"></video>' +
    '<p id="light-result" class="muted small">Necesita ' + (LIGHT_LABEL[sp.light] || 'luz media') + '.</p>' +
    '<button class="btn block" id="light-measure">Medir ahora</button>' +
    '<button class="btn secondary block" id="light-close" style="margin-top:10px">Cerrar</button>');
  let stream = null;
  const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  $('#light-close', root).onclick = () => { stop(); closeModal(); };
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => { stream = s; const v = $('#light-video'); if (v) v.srcObject = s; })
      .catch(() => { const r = $('#light-result'); if (r) r.textContent = 'Sin permiso de cámara: valora a ojo si le da luz indirecta brillante.'; });
  }
  $('#light-measure', root).onclick = () => {
    const v = $('#light-video');
    if (!v || !v.videoWidth) { toast('La cámara aún no está lista'); return; }
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const ctx = c.getContext('2d'); ctx.drawImage(v, 0, 0, 64, 64);
    const data = ctx.getImageData(0, 0, 64, 64).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 16) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    const avg = sum / (data.length / 16);
    const level = avg < 70 ? 1 : avg < 150 ? 2 : 3;
    p.lightLevel = level;
    saveState(); stop();
    const ok = level >= (sp.light || 2);
    $('#light-result').innerHTML = 'Luz medida: nivel ' + level + '/3 (' + LIGHT_LABEL[level] + '). ' +
      (ok ? '✅ Le basta en este sitio.' : '⚠️ Le falta luz aquí: acércala a una ventana sin sol directo.');
    toast('Luz guardada en la ficha de ' + p.name);
  };
}
/* Etiqueta QR */
function openQR(id) {
  const p = byId(id);
  const root = openModal('<h2>🏷️ Etiqueta · ' + esc(p.name) + '</h2>' +
    '<div class="qr-label"><div class="qr-plant">' + plantImg(p, 'sana') + '</div>' +
    '<canvas id="qr-canvas" width="220" height="220"></canvas>' +
    '<b>' + esc(p.name) + '</b><small>' + esc((L.SPECIES[p.species] || {}).name || '') + ' · ' + esc(p.location || '') + '</small>' +
    '<small>plantapp://planta/' + esc(p.id) + '</small></div>' +
    '<p class="muted small">Haz captura o imprime esta etiqueta y pégala en la maceta. Al escanear el QR, Plantapp abre esta ficha.</p>' +
    '<button class="btn secondary block" id="qr-close">Cerrar</button>');
  $('#qr-close', root).onclick = closeModal;
  const canvas = $('#qr-canvas', root);
  try {
    if (window.PlantQR && window.PlantQR.toCanvas) window.PlantQR.toCanvas(canvas, 'plantapp://planta/' + p.id, 220);
    else if (window.PlantQR && window.PlantQR.toDataURL) {
      const img = new Image(); img.src = window.PlantQR.toDataURL('plantapp://planta/' + p.id, 220);
      img.style.width = '220px'; canvas.replaceWith(img);
    } else canvas.outerHTML = '<p class="muted">QR no disponible en esta versión.</p>';
  } catch (e) { canvas.outerHTML = '<p class="muted">No se pudo generar el QR.</p>'; }
}
/* Ciudad para el clima */
function openWeatherCity() {
  const root = openModal('<h2>🌤️ Ciudad para el clima</h2>' +
    '<div class="field"><label>Ciudad</label><input id="w-city" value="' + esc(state.settings.city) + '"></div>' +
    '<div class="field"><label>Latitud</label><input id="w-lat" type="number" step="0.0001" value="' + state.settings.lat + '"></div>' +
    '<div class="field"><label>Longitud</label><input id="w-lon" type="number" step="0.0001" value="' + state.settings.lon + '"></div>' +
    '<p class="muted small">Por defecto Salamanca. Si cambias de ciudad, ajusta también las coordenadas.</p>' +
    '<button class="btn block" id="w-save">Guardar</button>' +
    '<button class="btn secondary block" id="w-cancel" style="margin-top:10px">Cancelar</button>');
  $('#w-cancel', root).onclick = closeModal;
  $('#w-save', root).onclick = () => {
    state.settings.city = $('#w-city').value.trim() || 'Salamanca';
    state.settings.lat = parseFloat($('#w-lat').value) || 40.9701;
    state.settings.lon = parseFloat($('#w-lon').value) || -5.6635;
    saveState(); closeModal(); loadWeather(true); render(true);
  };
}
/* Fotos: reducir y guardar local */
function readPhoto(file, cb) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function speak(p) {
  try {
    const u = new SpeechSynthesisUtterance(plantSpeech(p));
    u.lang = 'es-ES'; u.rate = 1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { toast(plantSpeech(p)); }
}

/* ---------- Eventos ---------- */
function bindHold(btn) {
  let timer = null, fired = false;
  const fill = btn.querySelector('.hold-fill');
  const start = e => {
    fired = false;
    if (fill) { fill.style.transition = 'width .9s linear'; fill.style.width = '100%'; }
    timer = setTimeout(() => { fired = true; waterPlant(btn.dataset.water, btn); }, 900);
  };
  const cancel = () => {
    clearTimeout(timer);
    if (fill && !fired) { fill.style.transition = 'width .2s'; fill.style.width = '0'; }
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (!fired) waterPlant(btn.dataset.water, btn);
  });
}
function bind(app) {
  $$('[data-open]', app).forEach(el => el.onclick = () => navigate(view, el.dataset.open));
  $$('[data-water]', app).forEach(el => bindHold(el));
  $$('[data-add]', app).forEach(el => el.onclick = () => openForm(null));
  $$('[data-task-done]', app).forEach(el => el.onclick = () => {
    const parts = el.dataset.taskDone.split(':'); completeTask(parts[0], parts[1]);
  });
  $$('[data-task-toggle]', app).forEach(el => el.onclick = () => {
    const parts = el.dataset.taskToggle.split(':');
    const p = byId(parts[0]);
    p.tasks[parts[1]].enabled = !p.tasks[parts[1]].enabled;
    if (p.tasks[parts[1]].enabled && !p.tasks[parts[1]].since) p.tasks[parts[1]].since = todayISO();
    saveState(); rescheduleNotifications(false); render(true);
  });
  const back = $('[data-back]', app);
  if (back) back.onclick = () => { if (!goBack()) navigate(view, null); };
  const edit = $('[data-edit]', app);
  if (edit) edit.onclick = () => openForm(byId(edit.dataset.edit));
  const del = $('[data-delete]', app);
  if (del) del.onclick = () => {
    const p = byId(del.dataset.delete);
    if (p && confirm('¿Borrar ' + p.name + ' del todo? Si solo ya no está, mejor guárdala en el jardín de recuerdos.')) {
      state.plants = state.plants.filter(x => x.id !== p.id);
      detailId = null; navHistory = [{ view, detailId: null }];
      saveState(); rescheduleNotifications(false); render();
      toast(p.name + ' borrada.');
    }
  };
  $$('[data-sim]', app).forEach(el => el.onclick = () => {
    const p = byId(detailId); if (!p) return;
    if (el.dataset.sim === 'reset') p.simDays = 0;
    else p.simDays = (p.simDays || 0) + parseInt(el.dataset.sim, 10);
    saveState(); render(true);
  });
  const rondaBtn = $('[data-ronda]', app);
  if (rondaBtn) rondaBtn.onclick = openRonda;
  $$('[data-speak]', app).forEach(el => el.onclick = () => speak(byId(el.dataset.speak)));
  const aq = $('[data-aquarium]', app);
  if (aq) aq.onclick = () => {
    state.settings.aquariumLastChange = todayISO();
    saveState(); render(true);
    toast('🐢 Agua del acuario cambiada. A regar con ella.');
  };
  const wBtn = $('[data-weather]', app);
  if (wBtn) wBtn.onclick = () => loadWeather(true);
  const wc = $('[data-weather-city]', app);
  if (wc) wc.onclick = openWeatherCity;
  /* Plantas: buscar/filtrar/plano/identificar */
  const search = $('#f-search', app);
  if (search) search.oninput = () => {
    filterText = search.value;
    const pos = search.selectionStart;
    render(true);
    const again = $('#f-search');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  };
  $$('[data-filter-phase]', app).forEach(el => el.onclick = () => { filterPhase = el.dataset.filterPhase; render(true); });
  const locSel = $('#f-loc', app);
  if (locSel) locSel.onchange = () => { filterLoc = locSel.value; render(true); };
  $$('[data-mode]', app).forEach(el => el.onclick = () => { plantasMode = el.dataset.mode; render(true); });
  const idBtn = $('[data-identify]', app);
  if (idBtn) idBtn.onclick = () => openIdentify(null);
  /* Ficha */
  const rescue = $('[data-rescue]', app);
  if (rescue) rescue.onclick = () => openRescue(rescue.dataset.rescue);
  const diag = $('[data-diagnose]', app);
  if (diag) diag.onclick = () => openDiagnose(diag.dataset.diagnose);
  const light = $('[data-light]', app);
  if (light) light.onclick = () => openLight(light.dataset.light);
  const qr = $('[data-qr]', app);
  if (qr) qr.onclick = () => openQR(qr.dataset.qr);
  const cutting = $('[data-cutting]', app);
  if (cutting) cutting.onclick = () => {
    const mother = byId(cutting.dataset.cutting);
    openForm(null, { species: mother.species, name: 'Esqueje de ' + mother.name, freq: mother.freq,
      location: mother.location, motherId: mother.id, origin: 'Esqueje de ' + mother.name });
  };
  $$('[data-photo-real]', app).forEach(el => el.onchange = () => {
    const f = el.files[0]; if (!f) return;
    readPhoto(f, src => {
      const p = byId(el.dataset.photoReal);
      p.photo = src;
      p.photos.push({ date: todayISO(), src });
      saveState(); render(true); toast('📷 Foto real guardada.');
    });
  });
  $$('[data-photo-diary]', app).forEach(el => el.onchange = () => {
    const f = el.files[0]; if (!f) return;
    readPhoto(f, src => {
      const p = byId(el.dataset.photoDiary);
      p.photos.push({ date: todayISO(), src });
      saveState(); render(true); toast('📸 Foto añadida al diario.');
    });
  });
  const archive = $('[data-archive]', app);
  if (archive) archive.onclick = () => {
    const p = byId(archive.dataset.archive);
    const note = prompt('Un recuerdo para ' + p.name + ' (opcional):', p.memoryNote || '');
    if (note === null) return;
    p.archived = true; p.archivedAt = todayISO(); p.memoryNote = note;
    addEvent(p, 'nota', 'Guardada en el jardín de recuerdos');
    saveState(); navigate('jardin', null);
    toast('🕯️ ' + p.name + ' queda en tu jardín de recuerdos.');
  };
  $$('[data-restore]', app).forEach(el => el.onclick = () => {
    const p = byId(el.dataset.restore);
    p.archived = false; p.lastWatered = todayISO(); p.simDays = 0;
    saveState(); render(true); toast('🌱 ' + p.name + ' vuelve a tu jardín.');
  });
  /* Jardín: copia de seguridad y Kira */
  const exp = $('[data-export]', app);
  if (exp) exp.onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plantapp-copia-' + todayISO() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('💾 Copia exportada.');
  };
  const imp = $('#importFile', app);
  if (imp) imp.onchange = () => {
    const f = imp.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.plants)) throw new Error('formato');
        if (!confirm('Importar ' + data.plants.length + ' plantas? Sustituirá los datos actuales.')) return;
        state = data;
        state.plants = state.plants.map(migratePlant);
        state.settings = Object.assign(defaultSettings(), state.settings || {});
        saveState(); rescheduleNotifications(false); render();
        toast('💾 Copia importada.');
      } catch (e) { toast('Ese archivo no es una copia de Plantapp.'); }
    };
    reader.readAsText(f);
  };
  const kira = $('[data-kira-toggle]', app);
  if (kira) kira.onclick = () => {
    state.settings.kiraMode = !state.settings.kiraMode;
    saveState(); render(true);
  };
}
$$('.bottom-nav button').forEach(b => b.onclick = () => navigate(b.dataset.nav, null));
try {
  const appPlugin = capPlugin('App');
  if (appPlugin) {
    appPlugin.addListener('backButton', () => { if (!goBack()) appPlugin.exitApp(); });
    appPlugin.addListener('appUrlOpen', data => {
      const m = /planta\/([\w-]+)/.exec((data && data.url) || '');
      if (m && byId(m[1])) navigate('plantas', m[1]);
    });
  }
} catch (e) { /* web */ }
let touchX = null, touchY = null, touchT = 0;
document.addEventListener('touchstart', e => {
  const t = e.changedTouches[0]; touchX = t.clientX; touchY = t.clientY; touchT = Date.now();
}, { passive: true });
document.addEventListener('touchend', e => {
  if (touchX === null || detailId) return;
  const modal = $('#modalRoot'); if (modal && modal.innerHTML) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchX, dy = t.clientY - touchY;
  touchX = null;
  if (Date.now() - touchT > 600 || Math.abs(dx) < 70 || Math.abs(dy) > 60) return;
  const i = TABS.indexOf(view);
  const next = dx < 0 ? i + 1 : i - 1;
  if (next >= 0 && next < TABS.length) navigate(TABS[next], null);
}, { passive: true });
render();
rescheduleNotifications(false);
updateWidget();
loadWeather(false);
