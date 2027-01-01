(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PlantLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* light: 1 poca, 2 media, 3 mucha · waterMl: base maceta mediana
     flower: meses típicos de floración */
  const SPECIES = {
    monstera: { name: 'Monstera', freq: 7, light: 3, waterMl: 500, flower: [], sci: 'Monstera deliciosa' },
    poto: { name: 'Poto', freq: 7, light: 2, waterMl: 300, flower: [], sci: 'Epipremnum aureum', alias: ['Scindapsus aureus', 'Epipremnum pinnatum'] },
    sansevieria: { name: 'Sansevieria', freq: 21, light: 2, waterMl: 200, flower: [], sci: 'Dracaena trifasciata', alias: ['Sansevieria trifasciata'] },
    alocasia: { name: 'Alocasia', freq: 7, light: 3, waterMl: 400, flower: [], sci: 'Alocasia macrorrhizos', alias: ['Alocasia amazonica'] },
    'orquidea-blanca': { name: 'Orquídea blanca', freq: 7, light: 3, waterMl: 150, flower: [11, 12, 1, 2, 3], sci: 'Phalaenopsis amabilis' },
    'orquidea-mini-morada': { name: 'Orquídea mini morada', freq: 5, light: 3, waterMl: 100, flower: [11, 12, 1, 2, 3], sci: 'Phalaenopsis equestris' },
    'orquidea-mini-blanca': { name: 'Orquídea mini blanca', freq: 5, light: 3, waterMl: 100, flower: [11, 12, 1, 2, 3], sci: 'Phalaenopsis equestris' },
    'bonsai-ficus': { name: 'Bonsái ficus', freq: 4, light: 3, waterMl: 200, flower: [], sci: 'Ficus retusa', alias: ['Ficus microcarpa'] },
    'ficus-lyrata': { name: 'Ficus lyrata', freq: 7, light: 3, waterMl: 500, flower: [], sci: 'Ficus lyrata' },
    'ficus-elastica': { name: 'Ficus elástica', freq: 7, light: 3, waterMl: 400, flower: [], sci: 'Ficus elastica' },
    dracaena: { name: 'Drácena', freq: 10, light: 2, waterMl: 300, flower: [], sci: 'Dracaena marginata', alias: ['Dracaena fragrans'] },
    yuca: { name: 'Yuca', freq: 14, light: 3, waterMl: 250, flower: [], sci: 'Yucca elephantipes', alias: ['Yucca gigantea'] },
    kentia: { name: 'Kentia', freq: 7, light: 2, waterMl: 400, flower: [], sci: 'Howea forsteriana' },
    areca: { name: 'Areca', freq: 5, light: 3, waterMl: 400, flower: [], sci: 'Dypsis lutescens', alias: ['Chrysalidocarpus lutescens'] },
    calathea: { name: 'Calatea', freq: 4, light: 2, waterMl: 300, flower: [], sci: 'Goeppertia orbifolia', alias: ['Calathea orbifolia'] },
    maranta: { name: 'Maranta', freq: 5, light: 2, waterMl: 250, flower: [], sci: 'Maranta leuconeura' },
    helecho: { name: 'Helecho', freq: 3, light: 2, waterMl: 300, flower: [], sci: 'Nephrolepis exaltata' },
    cinta: { name: 'Cinta', freq: 5, light: 2, waterMl: 250, flower: [], sci: 'Chlorophytum comosum' },
    hiedra: { name: 'Hiedra', freq: 5, light: 2, waterMl: 250, flower: [], sci: 'Hedera helix' },
    filodendro: { name: 'Filodendro', freq: 7, light: 2, waterMl: 350, flower: [], sci: 'Philodendron hederaceum', alias: ['Philodendron scandens'] },
    anturio: { name: 'Anturio', freq: 5, light: 3, waterMl: 300, flower: [3, 4, 5, 6, 7, 8, 9, 10], sci: 'Anthurium andraeanum' },
    espatifilo: { name: 'Espatifilo', freq: 5, light: 2, waterMl: 350, flower: [3, 4, 5, 6, 7, 8, 9], sci: 'Spathiphyllum wallisii', alias: ['Spathiphyllum cochlearispathum'] },
    zamioculca: { name: 'Zamioculca', freq: 21, light: 2, waterMl: 200, flower: [], sci: 'Zamioculcas zamiifolia' },
    cactus: { name: 'Cactus', freq: 21, light: 3, waterMl: 100, flower: [5, 6], sci: 'Mammillaria elongata', alias: ['Echinopsis', 'Opuntia', 'Cereus', 'Parodia', 'Gymnocalycium', 'Mammillaria'] },
    echeveria: { name: 'Echeveria', freq: 14, light: 3, waterMl: 100, flower: [5, 6, 7], sci: 'Echeveria elegans' },
    'aloe-vera': { name: 'Aloe vera', freq: 14, light: 3, waterMl: 150, flower: [3, 4, 5], sci: 'Aloe vera', alias: ['Aloe barbadensis'] },
    jade: { name: 'Árbol de jade', freq: 14, light: 3, waterMl: 150, flower: [], sci: 'Crassula ovata' },
    kalanchoe: { name: 'Kalanchoe', freq: 10, light: 3, waterMl: 150, flower: [1, 2, 3, 4], sci: 'Kalanchoe blossfeldiana' },
    'violeta-africana': { name: 'Violeta africana', freq: 5, light: 3, waterMl: 150, flower: [2, 3, 4, 5, 9, 10, 11], sci: 'Saintpaulia ionantha', alias: ['Streptocarpus ionanthus'] },
    begonia: { name: 'Begonia', freq: 5, light: 2, waterMl: 250, flower: [5, 6, 7, 8, 9, 10], sci: 'Begonia semperflorens', alias: ['Begonia cucullata', 'Begonia rex'] },
    ciclamen: { name: 'Ciclamen', freq: 5, light: 2, waterMl: 200, flower: [10, 11, 12, 1, 2, 3], sci: 'Cyclamen persicum' },
    azalea: { name: 'Azalea', freq: 4, light: 3, waterMl: 350, flower: [3, 4, 5], sci: 'Rhododendron simsii', alias: ['Rhododendron indicum'] },
    gardenia: { name: 'Gardenia', freq: 4, light: 3, waterMl: 350, flower: [5, 6, 7, 8], sci: 'Gardenia jasminoides' },
    jazmin: { name: 'Jazmín', freq: 4, light: 3, waterMl: 350, flower: [6, 7, 8, 9], sci: 'Jasminum officinale', alias: ['Jasminum polyanthum'] },
    lavanda: { name: 'Lavanda', freq: 7, light: 3, waterMl: 250, flower: [6, 7, 8], sci: 'Lavandula angustifolia' },
    romero: { name: 'Romero', freq: 7, light: 3, waterMl: 250, flower: [3, 4, 5], sci: 'Salvia rosmarinus', alias: ['Rosmarinus officinalis'] },
    albahaca: { name: 'Albahaca', freq: 3, light: 3, waterMl: 250, flower: [7, 8], sci: 'Ocimum basilicum' },
    menta: { name: 'Menta', freq: 3, light: 3, waterMl: 300, flower: [7, 8], sci: 'Mentha spicata', alias: ['Mentha piperita'] },
    aglaonema: { name: 'Aglaonema', freq: 7, light: 1, waterMl: 300, flower: [], sci: 'Aglaonema commutatum' },
    dieffenbachia: { name: 'Dieffenbachia', freq: 5, light: 2, waterMl: 350, flower: [], sci: 'Dieffenbachia seguine' },
    croton: { name: 'Crotón', freq: 5, light: 3, waterMl: 350, flower: [], sci: 'Codiaeum variegatum' },
    peperomia: { name: 'Peperomia', freq: 7, light: 2, waterMl: 200, flower: [], sci: 'Peperomia obtusifolia' },
    hoya: { name: 'Hoya', freq: 10, light: 3, waterMl: 200, flower: [5, 6, 7, 8], sci: 'Hoya carnosa' },
    tradescantia: { name: 'Tradescantia', freq: 5, light: 3, waterMl: 250, flower: [], sci: 'Tradescantia zebrina' },
    pilea: { name: 'Pilea', freq: 5, light: 3, waterMl: 250, flower: [], sci: 'Pilea peperomioides' },
    'senecio-rosario': { name: 'Senecio rosario', freq: 14, light: 3, waterMl: 150, flower: [], sci: 'Curio rowleyanus', alias: ['Senecio rowleyanus'] },
    pachira: { name: 'Pachira', freq: 10, light: 2, waterMl: 350, flower: [], sci: 'Pachira aquatica' },
    limonero: { name: 'Limonero', freq: 4, light: 3, waterMl: 500, flower: [3, 4, 5, 9, 10], sci: 'Citrus limon', alias: ['Citrus x limon'] },
    olivo: { name: 'Olivo', freq: 7, light: 3, waterMl: 300, flower: [5, 6], sci: 'Olea europaea' },
    hortensia: { name: 'Hortensia', freq: 3, light: 2, waterMl: 500, flower: [5, 6, 7, 8], sci: 'Hydrangea macrophylla' },
    geranio: { name: 'Geranio', freq: 4, light: 3, waterMl: 300, flower: [4, 5, 6, 7, 8, 9, 10], sci: 'Pelargonium zonale', alias: ['Pelargonium hortorum'] }
  };

  /* Especies solo artificiales: fuera del catálogo de 50 reales (SPECIES no
     crece y Pl@ntNet nunca mapea a ellas). Solo se ofrecen al elegir
     Artificial; una artificial también puede imitar cualquier especie real.
     imagePhases: su ilustración tiene DOS estados, limpia/con polvo, sobre
     las claves de fase sana/decaida (muerta se mapea a polvo por seguridad:
     una artificial nunca llega a muerta). */
  const ARTIFICIAL_SPECIES = {
    'tradescantia-artificial': {
      name: 'Tradescantia artificial colgante', freq: 5, light: 2, waterMl: 0,
      flower: [], sci: 'Tradescantia (artificial)',
      artificialOnly: true, potKind: 'cesto', realEquivalent: 'tradescantia',
      imagePhases: { sana: 'limpia', decaida: 'polvo', muerta: 'polvo' }
    },
    'monstera-artificial': {
      name: 'Monstera artificial', freq: 7, light: 3, waterMl: 0,
      flower: [], sci: 'Monstera deliciosa (artificial)',
      artificialOnly: true, potKind: 'cesto', realEquivalent: 'monstera',
      imagePhases: { sana: 'limpia', decaida: 'polvo', muerta: 'polvo' }
    },
    'lavanda-artificial': {
      name: 'Lavanda artificial', freq: 7, light: 3, waterMl: 0,
      flower: [], sci: 'Lavandula angustifolia (artificial)',
      artificialOnly: true, potKind: 'tiesto', realEquivalent: 'lavanda',
      imagePhases: { sana: 'limpia', decaida: 'polvo', muerta: 'polvo' }
    }
  };
  function speciesInfo(slug) { return SPECIES[slug] || ARTIFICIAL_SPECIES[slug] || null; }
  function isArtificialSpecies(slug) { return !!ARTIFICIAL_SPECIES[slug]; }
  /* Equivalente real de una especie solo artificial (al pasar el selector
     a Real se cambia a su especie viva); una real se devuelve tal cual. */
  function realEquivalentSpecies(slug) {
    if (ARTIFICIAL_SPECIES[slug]) return ARTIFICIAL_SPECIES[slug].realEquivalent;
    return SPECIES[slug] ? slug : null;
  }
  /* Especies ofrecidas según el tipo, filtro estricto (David, v1.2.4):
     Real = solo las 50 reales; Artificial = solo las artificiales.
     El buscador del selector trabaja sobre esta lista ya filtrada. */
  function speciesSlugsForKind(artificial) {
    return artificial ? Object.keys(ARTIFICIAL_SPECIES) : Object.keys(SPECIES);
  }
  /* Primera especie visible de la rejilla según el filtro: las artificiales
     en su orden (tradescantia, monstera, lavanda) y las reales en orden
     alfabético, igual que las pinta el selector. Es la preseleccionada al
     abrir Añadir planta y al cambiar Real/Artificial. */
  function firstSpeciesSlugForKind(artificial) {
    const slugs = speciesSlugsForKind(artificial);
    if (artificial) return slugs[0];
    return slugs.slice().sort((a, b) =>
      normalizeSearch(SPECIES[a].name).localeCompare(normalizeSearch(SPECIES[b].name)))[0];
  }
  /* Clave de archivo de imagen img/<clave>.webp: <especie>-<fase>, salvo las
     solo artificiales, que usan limpia/polvo. */
  function imageKey(species, phaseKey) {
    const sp = speciesInfo(species);
    const mapped = sp && sp.imagePhases
      ? (sp.imagePhases[phaseKey] || sp.imagePhases.sana)
      : phaseKey;
    return species + '-' + mapped;
  }

  function normalizeSearch(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  /* Mapeo Pl@ntNet -> catálogo: nombre científico exacto, alias o género */
  function sciKey(name) {
    const words = normalizeSearch(name).replace(/×/g, ' x ').split(/[^a-z]+/).filter(w => w && w !== 'x');
    return words.slice(0, 2).join(' ');
  }
  function matchCatalog(scientificName) {
    if (!scientificName) return null;
    const key = sciKey(scientificName), genus = key.split(' ')[0];
    const slugs = Object.keys(SPECIES);
    for (const slug of slugs) {
      const sp = SPECIES[slug];
      if (sciKey(sp.sci) === key) return { slug, via: 'especie' };
      if ((sp.alias || []).some(a => sciKey(a) === key && a.indexOf(' ') > 0)) return { slug, via: 'especie' };
    }
    const byGenus = slugs.filter(slug => {
      const sp = SPECIES[slug];
      return sciKey(sp.sci).split(' ')[0] === genus ||
        (sp.alias || []).some(a => sciKey(a).split(' ')[0] === genus);
    });
    if (byGenus.length === 1) return { slug: byGenus[0], via: 'genero' };
    if (byGenus.length > 1) return { slug: null, via: 'genero', candidates: byGenus };
    return null;
  }
  function parsePlantNetResults(json) {
    const results = (json && Array.isArray(json.results)) ? json.results : [];
    return results.slice(0, 5).map(r => {
      const sp = r.species || {};
      const scientificName = sp.scientificNameWithoutAuthor || sp.scientificName || '';
      return {
        score: typeof r.score === 'number' ? r.score : 0,
        scientificName,
        genus: (sp.genus && sp.genus.scientificNameWithoutAuthor) || scientificName.split(' ')[0] || '',
        family: (sp.family && sp.family.scientificNameWithoutAuthor) || '',
        commonNames: Array.isArray(sp.commonNames) ? sp.commonNames : [],
        match: matchCatalog(scientificName)
      };
    }).sort((a, b) => b.score - a.score);
  }
  /* Limpia la clave pegada: espacios, saltos, comillas, prefijo api-key= o URL entera */
  function cleanPlantnetKey(v) {
    let k = String(v || '');
    const m = k.match(/api-key=([^&\s"']+)/i);
    if (m) k = m[1];
    k = k.replace(/^[\s"'«»]+|[\s"'«»]+$/g, '');
    k = k.replace(/\s+/g, '');
    try { k = decodeURIComponent(k); } catch (e) { /* tal cual */ }
    return k;
  }
  /* La clave Pl@ntNet vive solo en el móvil: nunca en la copia exportada */
  function sanitizeExport(state) {
    const copy = JSON.parse(JSON.stringify(state || {}));
    if (copy.settings) { delete copy.settings.plantnetKey; delete copy.settings.kiraMode; }
    (copy.plants || []).forEach(pl => { delete pl.potColor; });
    return copy;
  }

  /* Identificación en directo: fotogramas espaciados, cupo por sesión y umbral */
  const IDENTIFY_LIVE = { intervalMs: 3000, maxFrames: 10, threshold: 0.4, repeatFloor: 0.15 };
  function identifyDecision(bestFrames) {
    const frames = (bestFrames || []).filter(Boolean);
    if (!frames.length) return { accept: false, candidate: null };
    const last = frames[frames.length - 1];
    if (last.score >= IDENTIFY_LIVE.threshold) return { accept: true, candidate: last, via: 'umbral' };
    const prev = frames[frames.length - 2];
    if (prev && prev.scientificName && prev.scientificName === last.scientificName &&
        last.score >= IDENTIFY_LIVE.repeatFloor) {
      return { accept: true, candidate: last, via: 'repetida' };
    }
    return { accept: false, candidate: last };
  }
  /* Plantas artificiales: plant.artificial === true. Su único cuidado
     programado es quitar el polvo de las hojas de plástico; nada de riego,
     abono, clima, floración ni tareas de planta viva. DOS estados solo:
     limpia (clave sana) y con polvo (clave decaida), por mucho que se
     retrase la limpieza; nunca un tercer estado ni muerta. */
  const DEFAULT_DUST_FREQ = 14;
  const DUST_TASK = { name: 'Quitar el polvo', icon: 'cleaning_services', defaultFreq: DEFAULT_DUST_FREQ };
  const PHASE_LABELS = { sana: 'SANA', decaida: 'DECAÍDA', muerta: 'MUERTA' };
  const DUST_PHASE_LABELS = { sana: 'LIMPIA', decaida: 'CON POLVO' };
  function isArtificial(plant) { return !!(plant && plant.artificial); }
  function clampFreq(v, fallback) {
    const n = parseInt(v, 10);
    return Math.min(365, Math.max(1, isNaN(n) ? fallback : n));
  }
  function dustFreqOf(plant) { return clampFreq(plant && plant.dustFreq, DEFAULT_DUST_FREQ); }
  /* Migración suave: las plantas de antes son reales; no se borra ningún
     campo (riego/abono quedan guardados por si vuelve a ser real). */
  function migrateArtificialFields(plant, today) {
    if (!plant || typeof plant !== 'object') return plant;
    /* Una especie solo artificial obliga a artificial, venga como venga */
    plant.artificial = plant.artificial === true || isArtificialSpecies(plant.species);
    plant.dustFreq = dustFreqOf(plant);
    if (plant.lastDusted === undefined) plant.lastDusted = null;
    if (plant.artificial && !plant.lastDusted) {
      plant.lastDusted = plant.arrivedAt || plant.lastWatered || today || null;
    }
    return plant;
  }
  function phaseLabel(plant, phaseKey) {
    if (isArtificial(plant)) {
      /* Dos etiquetas solo; una clave muerta heredada se lee «Con polvo» */
      return phaseKey === 'sana' ? DUST_PHASE_LABELS.sana : DUST_PHASE_LABELS.decaida;
    }
    return PHASE_LABELS[phaseKey] || '';
  }
  const TASK_TYPES = {
    abono: { name: 'Abonar', icon: 'grain', defaultFreq: 30 },
    poda: { name: 'Podar', icon: 'content_cut', defaultFreq: 90 },
    trasplante: { name: 'Trasplantar', icon: 'potted_plant', defaultFreq: 365 },
    limpieza: { name: 'Limpiar hojas', icon: 'cleaning_services', defaultFreq: 30 },
    plagas: { name: 'Revisar plagas', icon: 'bug_report', defaultFreq: 14 },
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
    /* Artificial: frecuencia de polvo, sin ajuste estacional (no bebe) */
    if (isArtificial(plant)) return dustFreqOf(plant);
    const f = Math.max(1, plant.freq || 7);
    if (plant.seasonal === false || !todayISO) return f;
    return Math.max(1, Math.round(f * seasonOf(todayISO).factor));
  }
  function lastCareDate(plant) {
    return isArtificial(plant)
      ? (plant.lastDusted || plant.arrivedAt || plant.lastWatered)
      : plant.lastWatered;
  }
  function elapsed(plant, todayISO) {
    return Math.max(0, diffDays(lastCareDate(plant), todayISO) + (plant.simDays || 0));
  }
  /* Clave de fase/imagen: real sana/decaida/muerta (muerta al triple de la
     frecuencia); artificial DOS estados solo: sana=limpia antes de que
     toque quitar el polvo y decaida=con polvo desde ese día en adelante,
     sin tercer estado por mucho retraso que acumule. */
  function phase(plant, todayISO) {
    const e = elapsed(plant, todayISO), f = effectiveFreq(plant, todayISO);
    if (isArtificial(plant)) return e >= f ? 'decaida' : 'sana';
    if (e >= 3 * f) return 'muerta';
    if (e >= f) return 'decaida';
    return 'sana';
  }
  function dustElapsed(plant, todayISO) { return isArtificial(plant) ? elapsed(plant, todayISO) : null; }
  function dustDueIn(plant, todayISO) { return isArtificial(plant) ? dueIn(plant, todayISO) : null; }
  function isDustDue(plant, todayISO) { return isArtificial(plant) && isDue(plant, todayISO); }
  function dustPercent(plant, todayISO) { return isArtificial(plant) ? thirst(plant, todayISO) : null; }
  function careDueText(plant, todayISO) {
    const d = dueIn(plant, todayISO);
    if (isArtificial(plant)) {
      if (d < 0) return 'Polvo con ' + (-d) + (d === -1 ? ' día' : ' días') + ' de retraso';
      if (d === 0) return 'Toca quitar el polvo hoy';
      if (d === 1) return 'Polvo mañana';
      return 'Polvo en ' + d + ' días';
    }
    if (d < 0) return 'Riego con ' + (-d) + (d === -1 ? ' día' : ' días') + ' de retraso';
    if (d === 0) return 'Toca regar hoy';
    if (d === 1) return 'Riego mañana';
    return 'Riego en ' + d + ' días';
  }
  function speech(plant, todayISO) {
    const ph = phase(plant, todayISO), th = thirst(plant, todayISO);
    if (plant.archived) return 'Gracias por cuidarme. Guárdame en tu jardín de recuerdos.';
    if (isArtificial(plant)) {
      if (ph === 'decaida') return 'Tengo polvo en las hojas. ¿Me pasas un pañito? Sin agua, que soy de plástico.';
      if (th >= 70) return 'Ya se me va notando el polvo. Pronto me toca limpieza, ¿eh?';
      if (plant.lastDusted === todayISO) return '¡Qué limpia y brillante estoy hoy! Gracias.';
      return 'Estoy limpia y contenta en ' + (plant.location || 'casa') + ', sin pedir ni una gota.';
    }
    if (ph === 'muerta') return 'Estoy muy malita… ¿probamos el modo rescate juntas?';
    if (ph === 'decaida') return 'Tengo sed, David. Un vasito de agua y revivo.';
    if (th >= 70) return 'Ya voy teniendo sed. Mañana me toca, ¿eh?';
    if (plant.lastWatered === todayISO) return '¡Qué fresquita estoy hoy! Gracias.';
    return 'Estoy sana y contenta en ' + (plant.location || 'casa') + '.';
  }
  function dueDate(plant, todayISO) {
    const base = lastCareDate(plant);
    const natural = addDays(base, effectiveFreq(plant, todayISO || base) - (plant.simDays || 0));
    const postponed = plant && plant.carePostponedUntil;
    return postponed && postponed > natural ? postponed : natural;
  }
  function dueIn(plant, todayISO) {
    return diffDays(todayISO, dueDate(plant, todayISO));
  }
  function isDue(plant, todayISO) { return dueIn(plant, todayISO) <= 0; }
  function caredToday(plant, todayISO) {
    return (isArtificial(plant) ? plant.lastDusted : plant.lastWatered) === todayISO;
  }
  /* Solo cuenta como cuidado de hoy si ya tocaba antes de hacerlo.
     Regar/limpiar por adelantado desde Plantas no crea una tarea hecha en Hoy.
     Para datos anteriores a lastCareWasDue se reconstruye con la fecha previa. */
  function wasDueBeforeCareToday(plant, todayISO) {
    if (!caredToday(plant, todayISO) || isDue(plant, todayISO)) return false;
    if (plant.lastCareDate === todayISO && typeof plant.lastCareWasDue === 'boolean') {
      return plant.lastCareWasDue;
    }
    const prev = isArtificial(plant) ? plant.prevLastDusted : plant.prevLastWatered;
    if (!prev) return false;
    const before = Object.assign({}, plant, { simDays: 0 });
    if (isArtificial(plant)) before.lastDusted = prev;
    else before.lastWatered = prev;
    return isDue(before, todayISO);
  }
  function todayCare(plants, todayISO) {
    const pending = (plants || []).filter(plant => isDue(plant, todayISO));
    const doneDue = (plants || []).filter(plant => wasDueBeforeCareToday(plant, todayISO));
    return { pending, doneDue, total: pending.length + doneDue.length };
  }
  function thirst(plant, todayISO) {
    const f = effectiveFreq(plant, todayISO);
    return Math.min(100, Math.round(elapsed(plant, todayISO) / f * 100));
  }
  /* Cantidad de un cuidado programado (p. ej. abono 5 g): numero + unidad
     libre guardados en la tarea de cada planta. Sin cantidad, texto vacio. */
  function taskAmountText(task) {
    if (!task) return '';
    const amount = String(task.amount == null ? '' : task.amount).trim();
    if (!amount) return '';
    const unit = String(task.unit || '').trim();
    return unit ? amount + ' ' + unit : amount;
  }
  function taskDueIn(task, todayISO) {
    if (!task || !task.enabled) return null;
    const base = task.lastDone || task.since || todayISO;
    return Math.max(1, task.freq || 30) - Math.max(0, diffDays(base, todayISO));
  }
  /* Línea de vida sin duplicados: un mismo cuidado de una planta solo
     puede figurar una vez por día. Marcar/desmarcar el tic probando
     añadía una fila «Girar maceta hecho» por cada marca porque deshacer
     no retiraba el evento. addCareEvent no duplica, removeCareEvent
     retira la fila al desmarcar y dedupePlantHistory limpia los
     duplicados ya guardados (al cargar/importar). */
  const CARE_EVENT_TYPES = Object.keys(TASK_TYPES).concat(['polvo']);
  function isCareEvent(e) { return !!e && CARE_EVENT_TYPES.indexOf(e.type) >= 0; }
  function dedupePlantHistory(plant) {
    if (!plant) return plant;
    const seenWater = {};
    plant.history = (plant.history || []).filter(h => {
      if (!h || !h.date || seenWater[h.date]) return false;
      seenWater[h.date] = true; return true;
    });
    const seenCare = {};
    plant.events = (plant.events || []).filter(e => {
      if (!isCareEvent(e)) return true;
      const key = e.type + '|' + e.date;
      if (seenCare[key]) return false;
      seenCare[key] = true; return true;
    });
    return plant;
  }
  function addCareEvent(plant, type, text, dateISO) {
    plant.events = plant.events || [];
    const exists = plant.events.some(e => e && e.type === type && e.date === dateISO);
    if (!exists) plant.events.push({ date: dateISO, type, text: text || '' });
    return plant;
  }
  function removeCareEvent(plant, type, dateISO) {
    plant.events = (plant.events || []).filter(e => !(e && e.type === type && e.date === dateISO));
    return plant;
  }
  /* Poner las plantas actuales a día cero: hoy cuenta como último cuidado
     y cada ciclo (riego/polvo y cuidados programados) vuelve a contar
     completo desde hoy. La línea de vida también queda a cero: se borra
     el historial de cuidados (riegos y eventos) y las fotos/llegada ya
     existentes dejan de figurar en ella (las fotos se conservan en el
     diario). No se borra la colección: plantas, esquejes, fotos,
     cantidades, frecuencias y ajustes se conservan. Las archivadas
     (jardín de recuerdos) no se tocan. Las tareas quedan sin «hecho hoy»
     (since = hoy, lastDone = null) para que nada aparezca hecho ni debido. */
  function resetPlantsDayZero(plants, todayISO) {
    (plants || []).forEach(plant => {
      if (!plant || plant.archived) return;
      plant.lastWatered = todayISO;
      plant.lastDusted = todayISO;
      plant.prevLastWatered = null;
      plant.prevLastDusted = null;
      plant.lastCareDate = todayISO;
      plant.lastCareWasDue = false;
      plant.carePostponedUntil = null;
      plant.simDays = 0;
      plant.history = [];
      plant.events = [];
      (plant.photos || []).forEach(ph => { if (ph) ph.inLife = false; });
      plant.arrivedInLife = false;
      const tasks = plant.tasks || {};
      Object.keys(tasks).forEach(k => {
        if (!tasks[k]) return;
        tasks[k].since = todayISO;
        tasks[k].lastDone = null;
        tasks[k].prevLastDone = null;
      });
    });
    return plants;
  }
  /* Tareas de planta viva: ninguna aplica a una artificial */
  function applicableTaskTypes(plant) {
    return isArtificial(plant) ? [] : Object.keys(TASK_TYPES);
  }
  function dueTasks(plant, todayISO) {
    if (isArtificial(plant)) return [];
    const out = [];
    const tasks = plant.tasks || {};
    Object.keys(TASK_TYPES).forEach(k => {
      const d = taskDueIn(tasks[k], todayISO);
      if (d !== null && d <= 0) out.push({ type: k, dueIn: d });
    });
    return out;
  }
  function recommendedWaterMl(plant) {
    if (isArtificial(plant)) return 0;
    const sp = speciesInfo(plant.species) || { waterMl: 300 };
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
    if (isArtificial(plant)) return null; /* el plástico no florece */
    const sp = speciesInfo(plant.species);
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
    { id: 'flor', name: '¡Ha florecido!', icon: 'local_florist', desc: 'Registrar una floración', test: s => s.flowers >= 1 },
    { id: 'primer-polvo', name: 'Brillo de plástico', icon: 'cleaning_services', desc: 'Quitar el polvo a una planta artificial por primera vez', test: s => s.dustings >= 1 },
    { id: 'diez-polvos', name: 'Paño fiel', icon: 'cleaning_services', desc: '10 limpiezas de polvo registradas', test: s => s.dustings >= 10 },
    { id: 'recuerdo-verde', name: 'Recuerdo verde', icon: 'favorite', desc: 'Tu primera planta en el jardín de recuerdos', test: s => s.archived >= 1 }
  ];
  function stats(plants, todayISO, cuttings) {
    const alive = (plants || []).filter(p => !p.archived);
    let waterings = 0, feedings = 0, rescues = 0, flowers = 0, dustings = 0;
    (plants || []).forEach(p => {
      waterings += (p.history || []).length;
      (p.events || []).forEach(e => {
        if (e.type === 'abono') feedings++;
        if (e.type === 'rescate') rescues++;
        if (e.type === 'flor') flowers++;
        if (e.type === 'polvo') dustings++;
      });
    });
    const st = streak(plants, todayISO);
    return {
      plants: alive.length, waterings, feedings, rescues, flowers, dustings,
      archived: (plants || []).filter(p => p.archived || p.archivedAt).length,
      artificial: alive.filter(p => isArtificial(p)).length,
      cuttings: alive.filter(p => p.motherId).length + (cuttings || []).length,
      careDays: st.total, streak: st
    };
  }
  /* Base de logros al poner plantas a día cero: foto de los contadores
     tras limpiar el historial. Los logros se calculan restando esta base,
     así ninguno queda conseguido por datos antiguos conservados (plantas
     que ya tienes, esquejes, archivadas) y todos pueden volver a
     conseguirse desde cero sumando de nuevo. */
  function achievementsBaseline(plants, todayISO, cuttings) {
    const s = stats(plants, todayISO, cuttings);
    return { plants: s.plants, waterings: s.waterings, feedings: s.feedings,
      rescues: s.rescues, flowers: s.flowers, dustings: s.dustings,
      archived: s.archived, cuttings: s.cuttings, careDays: s.careDays };
  }
  function medals(plants, todayISO, cuttings, baseline) {
    const s = stats(plants, todayISO, cuttings);
    if (baseline) Object.keys(baseline).forEach(k => {
      if (typeof s[k] === 'number') s[k] = Math.max(0, s[k] - (baseline[k] || 0));
    });
    return MEDALS.map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc, earned: !!m.test(s) }));
  }
  /* Celebración de logro ganado: se vigila el paso de no conseguido a
     conseguido. El vigilante nace con los ya conseguidos al abrir (esos
     no celebran), cada comprobación actualiza lo conocido (deshacer un
     cuidado lo retira sin celebrar) y solo devuelve los nuevos. Con
     celebrate=false (importar copia, día cero, reset total) se pone al
     día en silencio; si luego se vuelve a ganar, sí celebra. */
  function achievementTracker(initialMedals) {
    let known = new Set((initialMedals || []).filter(m => m.earned).map(m => m.id));
    return {
      check(currentMedals, celebrate) {
        const current = currentMedals || [];
        const newly = celebrate === false ? []
          : current.filter(m => m.earned && !known.has(m.id));
        known = new Set(current.filter(m => m.earned).map(m => m.id));
        return newly;
      },
      reset(currentMedals) {
        known = new Set((currentMedals || []).filter(m => m.earned).map(m => m.id));
      },
      knownIds() { return [...known]; }
    };
  }
  /* Cola de celebraciones: si una acción gana varios logros, salen uno
     tras otro; el mismo logro no se encola dos veces mientras espera o
     se está mostrando. */
  function achievementQueue() {
    let pending = [], current = null;
    return {
      enqueue(medalsToShow) {
        (medalsToShow || []).forEach(m => {
          if (!m || !m.id) return;
          if (current && current.id === m.id) return;
          if (pending.some(x => x.id === m.id)) return;
          pending.push(m);
        });
        return pending.length;
      },
      current() { return current; },
      next() { current = pending.shift() || null; return current; },
      clear() { pending = []; current = null; },
      pendingIds() { return pending.map(m => m.id); }
    };
  }

  /* Guardería de esquejes: solo especies que enraízan en agua (19).
     Fases: sin raíz -> raíz pequeña -> listo para trasplantar. La fase
     sugerida va por días desde el corte; David puede avanzarla a mano
     (phaseManual manda sobre la sugerida). */
  const CUTTING_SPECIES = ['monstera','poto','filodendro','tradescantia','hiedra','cinta','maranta','calathea','peperomia','hoya','pilea','aglaonema','dieffenbachia','albahaca','menta','romero','begonia','violeta-africana','sansevieria'];
  const CUTTING_PHASES = [
    { id: 'sinraiz', name: 'Sin raíz', fromDay: 0 },
    { id: 'raiz', name: 'Raíz pequeña', fromDay: 7 },
    { id: 'listo', name: 'Transplante', fromDay: 21 }
  ];
  const CUTTING_WATER_FREQ = 3;
  function isWaterCuttingSpecies(slug) { return CUTTING_SPECIES.indexOf(slug) >= 0; }
  function cuttingDays(cutting, todayISO) {
    if (!cutting || !cutting.cutDate) return 0;
    return Math.max(0, diffDays(cutting.cutDate, todayISO));
  }
  function cuttingSuggestedPhase(cutting, todayISO) {
    const d = cuttingDays(cutting, todayISO);
    let ph = CUTTING_PHASES[0].id;
    CUTTING_PHASES.forEach(x => { if (d >= x.fromDay) ph = x.id; });
    return ph;
  }
  function cuttingPhase(cutting, todayISO) {
    if (cutting && CUTTING_PHASES.some(x => x.id === cutting.phaseManual)) return cutting.phaseManual;
    return cuttingSuggestedPhase(cutting, todayISO);
  }
  function cuttingPhaseName(phaseId) {
    const f = CUTTING_PHASES.find(x => x.id === phaseId);
    return f ? f.name : phaseId;
  }
  function cuttingNextPhase(phaseId) {
    const i = CUTTING_PHASES.findIndex(x => x.id === phaseId);
    return i >= 0 && i < CUTTING_PHASES.length - 1 ? CUTTING_PHASES[i + 1].id : null;
  }
  function cuttingProgress(cutting, todayISO) {
    const ph = cuttingPhase(cutting, todayISO);
    if (ph === 'listo') return 100;
    const d = cuttingDays(cutting, todayISO);
    if (ph === 'raiz') return Math.min(95, 55 + Math.round(Math.max(0, d - 7) / 14 * 40));
    return Math.min(50, 8 + Math.round(d / 7 * 42));
  }
  function cuttingWaterDueIn(cutting, todayISO) {
    const base = (cutting && (cutting.lastWaterChange || cutting.cutDate)) || todayISO;
    return CUTTING_WATER_FREQ - Math.max(0, diffDays(base, todayISO));
  }
  function cuttingImageKey(species, phaseId) { return 'esqueje-' + species + '-' + phaseId; }

  /* Una sola notificación resumen por franja y día. Antes se programaba una
     por planta a la misma hora y Android solo mostraba una en la práctica.
     Las atrasadas se juntan en la próxima franja; las futuras, en su día. */
  const DEFAULT_NOTIF_TIMES = { care: '09:00', cuttings: '09:15', tasks: '09:30' };
  function parseNotifTime(value, fallback) {
    const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(value == null ? '' : value));
    if (!m) return fallback ? parseNotifTime(fallback, null) : null;
    const hour = Number(m[1]), minute = Number(m[2]);
    if (hour > 23 || minute > 59) return fallback ? parseNotifTime(fallback, null) : null;
    return { hour, minute, text: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') };
  }
  function normalizeNotifTimes(times) {
    const src = times || {};
    return {
      care: parseNotifTime(src.care, DEFAULT_NOTIF_TIMES.care).text,
      cuttings: parseNotifTime(src.cuttings, DEFAULT_NOTIF_TIMES.cuttings).text,
      tasks: parseNotifTime(src.tasks, DEFAULT_NOTIF_TIMES.tasks).text
    };
  }
  function notificationSummaries(plants, cuttings, todayISO, nowMinutes, times) {
    const notifTimes = normalizeNotifTimes(times);
    const at = kind => parseNotifTime(notifTimes[kind], DEFAULT_NOTIF_TIMES[kind]);
    const groups = new Map();
    function slotDate(dueISO, hour, minute) {
      let date = dueISO < todayISO ? todayISO : dueISO;
      if (date === todayISO && nowMinutes >= hour * 60 + minute) date = addDays(todayISO, 1);
      return date;
    }
    function add(kind, dueISO, hour, minute, item) {
      const date = slotDate(dueISO, hour, minute);
      const key = kind + '|' + date;
      if (!groups.has(key)) groups.set(key, { kind, date, hour, minute, items: [] });
      groups.get(key).items.push(item);
    }
    (plants || []).forEach(plant => {
      add('care', dueDate(plant, todayISO), at('care').hour, at('care').minute,
        { id: plant.id, name: plant.name, location: plant.location || '', artificial: isArtificial(plant),
          species: plant.species, freqDays: effectiveFreq(plant, todayISO),
          imageKeyForDate: date => imageKey(plant.species, phase(plant, date)) });
      applicableTaskTypes(plant).forEach(k => {
        const d = taskDueIn(plant.tasks && plant.tasks[k], todayISO);
        if (d !== null) add('tasks', addDays(todayISO, Math.max(0, d)), at('tasks').hour, at('tasks').minute,
          { name: plant.name, task: TASK_TYPES[k].name, amount: taskAmountText(plant.tasks && plant.tasks[k]),
            imageKeyForDate: date => imageKey(plant.species, phase(plant, date)) });
      });
    });
    (cuttings || []).filter(c => !c.archived && cuttingPhase(c, todayISO) !== 'listo').forEach(c => {
      const d = cuttingWaterDueIn(c, todayISO);
      add('cuttings', addDays(todayISO, Math.max(0, d)), at('cuttings').hour, at('cuttings').minute,
        { name: c.name, imageKeyForDate: date => cuttingImageKey(c.species, cuttingPhase(c, date)) });
    });
    const label = i => i.name + (i.location ? ' (' + i.location + ')' : '');
    return [...groups.values()].sort((a, b) =>
      (a.date + a.hour + ':' + a.minute).localeCompare(b.date + b.hour + ':' + b.minute)).map(g => {
      let title, body;
      if (g.kind === 'care') {
        const water = g.items.filter(i => !i.artificial), dust = g.items.filter(i => i.artificial);
        if (g.items.length === 1) {
          title = (water.length ? 'Toca regar: ' : 'Toca quitar el polvo: ') + g.items[0].name;
          body = label(g.items[0]) + (water.length ? ' te espera con sed.' : ' tiene polvo en las hojas de plástico. Un paño suave y listo.');
        } else if (!dust.length) {
          title = 'Toca regar ' + water.length + ' plantas';
          body = water.map(label).join(', ') + ' te esperan con sed.';
        } else if (!water.length) {
          title = 'Toca quitar el polvo a ' + dust.length + ' plantas';
          body = dust.map(label).join(', ') + '. Un paño suave y listo.';
        } else {
          title = g.items.length + ' cuidados de plantas hoy';
          body = 'Regar: ' + water.map(label).join(', ') + '. Quitar polvo: ' + dust.map(label).join(', ') + '.';
        }
      } else if (g.kind === 'cuttings') {
        title = g.items.length === 1 ? 'Cambia el agua: ' + g.items[0].name
          : 'Cambia el agua a ' + g.items.length + ' esquejes';
        body = g.items.map(i => i.name).join(', ') + (g.items.length === 1 ? ' le toca agua limpia en el tarro.' : ' les toca agua limpia en el tarro.');
      } else {
        title = g.items.length === 1 ? g.items[0].task + ': ' + g.items[0].name
          : g.items.length + ' cuidados programados hoy';
        body = g.items.map(i => i.task + ': ' + i.name + (i.amount ? ' (' + i.amount + ')' : '')).join(', ') + '.';
      }
      const first = g.items[0];
      const firstImageKey = first && first.imageKeyForDate ? first.imageKeyForDate(g.date) : null;
      const careItems = g.kind === 'care' ? g.items.map(i => ({
        id: i.id, name: i.name, location: i.location, artificial: i.artificial,
        species: i.species, freqDays: i.freqDays,
        nextLargeIcon: 'notif_' + imageKey(i.species, 'decaida').replace(/-/g, '_'),
        postponedLargeIcon: 'notif_' + i.imageKeyForDate(addDays(g.date, 1)).replace(/-/g, '_')
      })) : undefined;
      return { kind: g.kind, date: g.date, hour: g.hour, minute: g.minute, title, body, count: g.items.length,
        imageKey: firstImageKey, largeIcon: firstImageKey ? 'notif_' + firstImageKey.replace(/-/g, '_') : null, careItems };
    });
  }
  /* Acciones de la notificación de riego (Regar / Posponer): se aplican
     a TODAS las plantas del resumen. El receptor nativo las encola sin
     abrir la app y aquí se vuelcan a los datos al abrirla. */
  function applyNotificationAction(plants, action, plantIds, dateISO) {
    const ids = new Set(plantIds || []);
    let changed = 0;
    (plants || []).forEach(plant => {
      if (!plant || plant.archived || !ids.has(plant.id)) return;
      if (action === 'posponer') {
        const until = addDays(dateISO, 1);
        if (!plant.carePostponedUntil || plant.carePostponedUntil < until) {
          plant.carePostponedUntil = until; changed++;
        }
        return;
      }
      if (action !== 'regar') return;
      const wasDue = isDue(plant, dateISO);
      if (isArtificial(plant)) {
        if (plant.lastDusted === dateISO) return;
        plant.prevLastDusted = plant.lastDusted || null;
        plant.lastDusted = dateISO;
        addCareEvent(plant, 'polvo', 'Polvo quitado de las hojas', dateISO);
      } else {
        if (plant.lastWatered === dateISO) return;
        plant.prevLastWatered = plant.lastWatered || null;
        plant.lastWatered = dateISO;
        plant.history = plant.history || [];
        if (!plant.history.some(h => h.date === dateISO)) plant.history.push({ date: dateISO });
      }
      plant.simDays = 0;
      plant.carePostponedUntil = null;
      plant.lastCareDate = dateISO;
      plant.lastCareWasDue = wasDue;
      changed++;
    });
    return changed;
  }
  return {
    SPECIES, ARTIFICIAL_SPECIES, speciesInfo, isArtificialSpecies, realEquivalentSpecies,
    speciesSlugsForKind, firstSpeciesSlugForKind, imageKey, normalizeSearch,
    matchCatalog, parsePlantNetResults, cleanPlantnetKey, sanitizeExport, IDENTIFY_LIVE, identifyDecision, TASK_TYPES, taskAmountText, MEDALS, toISODate, parseISO, addDays, diffDays,
    DEFAULT_DUST_FREQ, DUST_TASK, PHASE_LABELS, DUST_PHASE_LABELS,
    isArtificial, dustFreqOf, migrateArtificialFields, phaseLabel, lastCareDate,
    dustElapsed, dustDueIn, isDustDue, dustPercent, careDueText, speech,
    seasonOf, effectiveFreq, elapsed, phase, dueIn, dueDate, isDue, caredToday, wasDueBeforeCareToday, todayCare, thirst,
    taskDueIn, dueTasks, applicableTaskTypes, resetPlantsDayZero, dedupePlantHistory, addCareEvent, removeCareEvent, recommendedWaterMl, nextBirthday, flowerCountdown,
    careDays, streak, stats, medals, achievementsBaseline, achievementTracker, achievementQueue,
    CUTTING_SPECIES, CUTTING_PHASES, CUTTING_WATER_FREQ, isWaterCuttingSpecies,
    cuttingDays, cuttingSuggestedPhase, notificationSummaries, DEFAULT_NOTIF_TIMES, parseNotifTime, normalizeNotifTimes, cuttingPhase, cuttingPhaseName,
    cuttingNextPhase, cuttingProgress, cuttingWaterDueIn, cuttingImageKey, applyNotificationAction
  };
});
