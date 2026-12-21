'use strict';
const L = window.PlantLogic;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const todayISO = () => L.toISODate(new Date());
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PHASE_LABEL = { sana: 'SANA', decaida: 'DECAÍDA', muerta: 'MUERTA' };
const STORE_KEY = 'plantapp-v1';

function seedState() {
  const t = todayISO();
  const mk = (id, name, species, location, freq, daysAgo, water) => ({
    id, name, species, location, freq, water: water || '',
    lastWatered: L.addDays(t, -daysAgo), simDays: 0, example: true,
    history: [{ date: L.addDays(t, -daysAgo) }]
  });
  return { seeded: true, plants: [
    mk('ej-monstera', 'Monstera', 'monstera', 'Salón', 7, 1, '500 ml'),
    mk('ej-poto', 'Poto', 'poto', 'Cocina', 5, 5, ''),
    mk('ej-sansevieria', 'Sansevieria', 'sansevieria', 'Dormitorio', 14, 2, ''),
    mk('alocasia-terraza', 'Alocasia', 'alocasia', 'Terraza', 7, 0, '')
  ]};
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && Array.isArray(s.plants)) return s; }
  } catch (e) { /* almacenamiento no disponible */ }
  const s = seedState(); saveState(s); return s;
}
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s || state)); } catch (e) { /* sin persistencia */ }
}
let state = loadState();
let view = 'hoy';
let detailId = null;
const TABS = ['hoy', 'plantas', 'semana'];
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

/* ---------- Imágenes (WebP; en el repo viajan como .txt base64) ---------- */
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
function localNotifications() {
  try {
    const cap = window.Capacitor;
    if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.LocalNotifications) {
      return cap.Plugins.LocalNotifications;
    }
  } catch (e) { /* web */ }
  return null;
}
function notifId(id) {
  let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000;
  return h + 1;
}
async function rescheduleNotifications(requestPermission) {
  const ln = localNotifications(); if (!ln) return;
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
    state.plants.forEach(p => {
      const due = L.parseISO(L.dueDate(p));
      due.setHours(9, 0, 0, 0);
      if (due <= now) { due.setDate(now.getDate()); due.setHours(9, 0, 0, 0); if (due <= now) due.setDate(due.getDate() + 1); }
      notes.push({
        id: notifId(p.id), title: 'Toca regar: ' + p.name,
        body: p.name + ' (' + (p.location || 'sin ubicación') + ') te espera con sed.',
        schedule: { at: due }, iconColor: '#2f80ed'
      });
    });
    if (notes.length) await ln.schedule({ notifications: notes });
  } catch (e) { /* las notificaciones nunca deben romper la app */ }
}

/* ---------- Utilidades de vista ---------- */
function fmtDate(iso) {
  return L.parseISO(iso).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}
function dueText(p) {
  const d = L.dueIn(p, todayISO());
  if (d < 0) return 'Riego con ' + (-d) + (d === -1 ? ' día' : ' días') + ' de retraso';
  if (d === 0) return 'Toca regar hoy';
  if (d === 1) return 'Riego mañana';
  return 'Riego en ' + d + ' días';
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}
function header() {
  const t = new Date();
  $('#todayLabel').textContent = t.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = state.plants.length;
  const due = state.plants.filter(p => L.isDue(p, todayISO())).length;
  $('#heroSub').textContent = n === 0 ? 'Añade tu primera planta' :
    n + (n === 1 ? ' planta' : ' plantas') + ' en casa' + (due ? ' · ' + due + ' por regar' : ' · todo bajo control');
}

/* ---------- Vistas ---------- */
function render(preserveScroll) {
  const y = preserveScroll ? window.scrollY : 0;
  header();
  $$('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.nav === view));
  const app = $('#app');
  if (detailId) { app.innerHTML = detailHTML(); }
  else if (view === 'hoy') app.innerHTML = hoyHTML();
  else if (view === 'plantas') app.innerHTML = plantasHTML();
  else app.innerHTML = semanaHTML();
  hydrateImages(app);
  bind(app);
  window.scrollTo(0, y);
}
function hoyHTML() {
  const t = todayISO();
  const due = state.plants.filter(p => L.isDue(p, t));
  const doneToday = state.plants.filter(p => p.lastWatered === t && !L.isDue(p, t)).length;
  const total = due.length + doneToday;
  const pct = total === 0 ? 100 : Math.round(doneToday / total * 100);
  let h = '<section class="card"><div class="spread"><div><h2>Cuidados de hoy</h2>' +
    '<p class="muted" style="margin:5px 0 0">' +
    (total === 0 ? 'Nada que regar hoy. Tus plantas, felices.' :
      doneToday + ' de ' + total + (total === 1 ? ' tarea hecha' : ' tareas hechas') +
      (due.length ? '. Te queda poquito.' : '. Todo hecho por hoy.')) +
    '</p></div><span class="badge">' + pct + '%</span></div>' +
    '<div class="progress"><i style="width:' + pct + '%"></i></div></section>';
  h += '<div class="section-head"><h2 class="section-title">Para hoy</h2><span>toca al terminar</span></div>';
  /* Orden estable: las regadas hoy se quedan en su sitio marcadas como hechas,
     para que nada salte de posición ni se corte la animación al regar. */
  const tasks = state.plants.filter(p => L.isDue(p, t) || p.lastWatered === t);
  if (!tasks.length) {
    h += '<div class="card empty">Ninguna planta tiene sed hoy.</div>';
  } else {
    h += tasks.map(p => {
      const done = !L.isDue(p, t);
      const ph = L.phase(p, t);
      return '<article class="task" data-task="' + p.id + '">' +
        '<div class="thumb">' + plantImg(p, ph) + '</div>' +
        '<div class="task-info"><span class="pill ' + ph + '">' + PHASE_LABEL[ph] + '</span>' +
        '<h3 style="margin-top:7px">' + esc(p.name) + (p.water ? ' · ' + esc(p.water) : '') + '</h3>' +
        '<p>' + esc(p.location || '') + ' · ' + (done ? 'Regada hoy' : dueText(p)) + '</p></div>' +
        (done
          ? '<button class="btn" disabled>Regada ✓</button>'
          : '<button class="btn" data-water="' + p.id + '">Regada</button>') + '</article>';
    }).join('');
  }
  h += '<div class="section-head"><h2 class="section-title">Tus plantas</h2><span>de un vistazo</span></div>' + gridHTML();
  h += '<button class="add-btn" data-add>+ Añadir una planta</button>';
  return h;
}
function gridHTML() {
  const t = todayISO();
  if (!state.plants.length) return '<div class="card empty">Todavía no hay plantas. Añade la primera.</div>';
  return '<div class="grid">' + state.plants.map(p => {
    const ph = L.phase(p, t);
    return '<button class="plant-card" data-open="' + p.id + '">' +
      '<span class="plant-img">' + plantImg(p, ph) + '</span>' +
      '<span class="plant-body" style="display:block"><span class="pill ' + ph + '">' + PHASE_LABEL[ph] + '</span>' +
      '<h3>' + esc(p.name) + '</h3><p>' + esc(p.location || 'Sin ubicación') + '<br>' + dueText(p) + '</p></span></button>';
  }).join('') + '</div>';
}
function plantasHTML() {
  return '<div class="section-head" style="margin-top:2px"><h2 class="section-title">Todas tus plantas</h2>' +
    '<span>' + state.plants.length + '</span></div>' + gridHTML() +
    '<button class="add-btn" data-add style="margin-top:14px">+ Añadir una planta</button>';
}
function semanaHTML() {
  const t = todayISO();
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const day = L.addDays(t, i);
    const due = state.plants.filter(p => L.dueDate(p) === day || (i === 0 && L.dueDate(p) < day));
    const d = L.parseISO(day);
    rows += '<div class="day' + (i === 0 ? ' today' : '') + '">' +
      '<div class="date-box"><div>' + d.getDate() + '<small>' +
      d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '') + '</small></div></div>' +
      '<p>' + (due.length
        ? '<b>' + due.map(p => esc(p.name)).join(', ') + '</b><br><span class="muted">Regar' +
          (i === 0 && due.some(p => L.dueDate(p) < day) ? ' (con retraso)' : '') + '</span>'
        : '<span class="muted">Sin riegos</span>') + '</p></div>';
  }
  return '<section class="card"><h2>Esta semana</h2><p class="muted small" style="margin:5px 0 8px">Sin agobios: esto es lo que viene.</p>' + rows + '</section>';
}
function detailHTML() {
  const p = state.plants.find(x => x.id === detailId);
  if (!p) { detailId = null; return hoyHTML(); }
  const t = todayISO(), ph = L.phase(p, t);
  const hist = (p.history || []).slice().reverse().slice(0, 12);
  return '<button class="back" data-back>‹ Volver</button>' +
    '<div class="detail-img" data-detail-img>' + plantImg(p, ph, 'img-fade') + '</div>' +
    '<div class="row"><span class="pill ' + ph + '" data-phase-pill>' + PHASE_LABEL[ph] + '</span>' +
    '<span class="muted">' + dueText(p) + '</span></div>' +
    '<h2 style="font-size:34px;margin:10px 0 0">' + esc(p.name) + '</h2>' +
    '<div class="meta-grid">' +
    '<div><span>Especie</span><b>' + esc(L.SPECIES[p.species] ? L.SPECIES[p.species].name : p.species) + '</b></div>' +
    '<div><span>Ubicación</span><b>' + esc(p.location || '—') + '</b></div>' +
    '<div><span>Riego</span><b>Cada ' + p.freq + (p.freq === 1 ? ' día' : ' días') + (p.water ? ' · ' + esc(p.water) : '') + '</b></div>' +
    '<div><span>Último riego</span><b>' + (p.lastWatered === t ? 'Hoy' : fmtDate(p.lastWatered)) + '</b></div></div>' +
    '<button class="btn block" data-water="' + p.id + '">Regada</button>' +
    '<div class="actions"><button class="btn secondary" data-edit="' + p.id + '">Editar</button>' +
    '<button class="btn danger" data-delete="' + p.id + '">Borrar</button></div>' +
    '<section class="card" style="margin-top:16px"><h2>Historial de riegos</h2>' +
    (hist.length ? '<ul class="history">' + hist.map(h =>
      '<li><span>' + fmtDate(h.date) + '</span><span class="muted">' + h.date + '</span></li>').join('') + '</ul>'
      : '<p class="muted">Sin riegos registrados.</p>') + '</section>' +
    '<div class="sim"><b>Simular</b> <span class="muted small">para probar las fases sin esperar</span>' +
    '<div class="row"><button class="btn secondary" data-sim="1">+1 día sin regar</button>' +
    '<button class="btn secondary" data-sim="7">+7 días</button>' +
    '<button class="btn secondary" data-sim="reset">Reiniciar</button></div></div>';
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
function waterPlant(id, btn) {
  if (wateringBusy) return;
  const p = state.plants.find(x => x.id === id); if (!p) return;
  wateringBusy = true;
  if (btn) btn.disabled = true;
  const task = btn ? btn.closest('.task') : null;
  const container = task ? task.querySelector('.thumb') : $('[data-detail-img]');
  wateringAnimation(container, p, () => {
    p.lastWatered = todayISO(); p.simDays = 0;
    p.history = p.history || []; p.history.push({ date: todayISO() });
    saveState(); wateringBusy = false;
    rescheduleNotifications(true);
    render(true); /* sin saltar de scroll ni reordenar: la planta se queda donde estaba */
    toast(p.name + ' regada. Vuelve a estar sana.');
  });
}

/* ---------- Formulario añadir / editar ---------- */
function openForm(plant) {
  const isNew = !plant;
  const draft = plant ? Object.assign({}, plant)
    : { name: '', species: 'monstera', location: '', freq: L.SPECIES.monstera.freq, water: '' };
  const root = $('#modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">' +
    '<h2>' + (isNew ? 'Añadir una planta' : 'Editar planta') + '</h2>' +
    '<div class="field"><label for="f-name">Nombre</label>' +
    '<input id="f-name" value="' + esc(draft.name) + '" placeholder="Ej.: Alocasia" autocomplete="off"></div>' +
    '<div class="field"><label>Especie</label><div class="species-grid">' +
    Object.keys(L.SPECIES).map(k =>
      '<button type="button" class="species-opt' + (draft.species === k ? ' selected' : '') + '" data-species-opt="' + k + '">' +
      '<img data-species="' + k + '" data-phase="sana" alt="">' +
      '<span>' + L.SPECIES[k].name + '</span></button>').join('') +
    '</div></div>' +
    '<div class="field"><label for="f-location">Ubicación</label>' +
    '<input id="f-location" value="' + esc(draft.location) + '" placeholder="Ej.: Terraza" autocomplete="off"></div>' +
    '<div class="field"><label for="f-freq">Regar cada (días)</label>' +
    '<input id="f-freq" type="number" min="1" max="90" inputmode="numeric" value="' + draft.freq + '"></div>' +
    '<div class="field"><label for="f-water">Cantidad de agua (opcional)</label>' +
    '<input id="f-water" value="' + esc(draft.water) + '" placeholder="Ej.: 500 ml" autocomplete="off"></div>' +
    '<button class="btn block" id="f-save">' + (isNew ? 'Añadir planta' : 'Guardar cambios') + '</button>' +
    '<button class="btn secondary block" id="f-cancel" style="margin-top:10px">Cancelar</button>' +
    '</div></div>';
  hydrateImages(root);
  const close = () => { root.innerHTML = ''; };
  $('#f-cancel').onclick = close;
  $('.modal-back', root).addEventListener('click', e => { if (e.target.classList.contains('modal-back')) close(); });
  $$('[data-species-opt]', root).forEach(b => b.onclick = () => {
    draft.species = b.dataset.speciesOpt;
    $$('[data-species-opt]', root).forEach(x => x.classList.toggle('selected', x === b));
    if (isNew) $('#f-freq').value = L.SPECIES[draft.species].freq;
  });
  $('#f-save').onclick = () => {
    const name = $('#f-name').value.trim() || L.SPECIES[draft.species].name;
    const freq = Math.min(90, Math.max(1, parseInt($('#f-freq').value, 10) || L.SPECIES[draft.species].freq));
    if (isNew) {
      state.plants.push({
        id: 'p-' + Date.now().toString(36), name, species: draft.species,
        location: $('#f-location').value.trim(), freq, water: $('#f-water').value.trim(),
        lastWatered: todayISO(), simDays: 0, history: [{ date: todayISO() }]
      });
      toast(name + ' añadida.');
    } else {
      const p = state.plants.find(x => x.id === plant.id);
      Object.assign(p, { name, species: draft.species, location: $('#f-location').value.trim(),
        freq, water: $('#f-water').value.trim() });
      toast('Cambios guardados.');
    }
    saveState(); close(); rescheduleNotifications(true); render();
  };
  setTimeout(() => $('#f-name').focus(), 60);
}

/* ---------- Eventos ---------- */
function bind(app) {
  $$('[data-open]', app).forEach(el => el.onclick = () => navigate(view, el.dataset.open));
  $$('[data-water]', app).forEach(el => el.onclick = e => { e.stopPropagation(); waterPlant(el.dataset.water, el); });
  $$('[data-add]', app).forEach(el => el.onclick = () => openForm(null));
  const back = $('[data-back]', app);
  if (back) back.onclick = () => { if (!goBack()) navigate(view, null); };
  const edit = $('[data-edit]', app);
  if (edit) edit.onclick = () => openForm(state.plants.find(p => p.id === edit.dataset.edit));
  const del = $('[data-delete]', app);
  if (del) del.onclick = () => {
    const p = state.plants.find(x => x.id === del.dataset.delete);
    if (p && confirm('¿Borrar ' + p.name + '? Se perderá su historial.')) {
      state.plants = state.plants.filter(x => x.id !== p.id);
      detailId = null; navHistory = [{ view, detailId: null }]; saveState(); rescheduleNotifications(false); render();
      toast(p.name + ' borrada.');
    }
  };
  $$('[data-sim]', app).forEach(el => el.onclick = () => {
    const p = state.plants.find(x => x.id === detailId); if (!p) return;
    if (el.dataset.sim === 'reset') p.simDays = 0;
    else p.simDays = (p.simDays || 0) + parseInt(el.dataset.sim, 10);
    saveState(); render();
  });
}
$$('.bottom-nav button').forEach(b => b.onclick = () => navigate(b.dataset.nav, null));
/* Gesto/botón atrás de Android: vuelve a la pestaña o ficha anterior */
try {
  const cap = window.Capacitor;
  if (cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.App) {
    cap.Plugins.App.addListener('backButton', () => { if (!goBack()) cap.Plugins.App.exitApp(); });
  }
} catch (e) { /* web */ }
/* Deslizar izquierda/derecha para cambiar de pestaña */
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
