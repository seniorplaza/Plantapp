(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PlantLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* light: 1 poca, 2 media, 3 mucha · waterMl: base maceta mediana
     toxicKira: peligrosa si Kira la mordisquea · flower: meses típicos de floración */
  const SPECIES = {
    monstera: { name: 'Monstera', freq: 7, light: 3, waterMl: 500, toxicKira: true, flower: [], sci: 'Monstera deliciosa' },
    poto: { name: 'Poto', freq: 5, light: 2, waterMl: 300, toxicKira: true, flower: [], sci: 'Epipremnum aureum', alias: ['Scindapsus aureus', 'Epipremnum pinnatum'] },
    sansevieria: { name: 'Sansevieria', freq: 14, light: 2, waterMl: 200, toxicKira: true, flower: [], sci: 'Dracaena trifasciata', alias: ['Sansevieria trifasciata'] },
    alocasia: { name: 'Alocasia', freq: 7, light: 3, waterMl: 400, toxicKira: true, flower: [], sci: 'Alocasia macrorrhizos', alias: ['Alocasia amazonica'] },
    'orquidea-blanca': { name: 'Orquídea blanca', freq: 7, light: 3, waterMl: 150, toxicKira: false, flower: [11, 12, 1, 2, 3], sci: 'Phalaenopsis amabilis' },
    'orquidea-mini-morada': { name: 'Orquídea mini morada', freq: 5, light: 3, waterMl: 100, toxicKira: false, flower: [11, 12, 1, 2, 3], sci: 'Phalaenopsis equestris' },
    'bonsai-ficus': { name: 'Bonsái ficus', freq: 4, light: 3, waterMl: 200, toxicKira: true, flower: [], sci: 'Ficus retusa', alias: ['Ficus microcarpa'] },
    'ficus-lyrata': { name: 'Ficus lyrata', freq: 7, light: 3, waterMl: 500, toxicKira: true, flower: [], sci: 'Ficus lyrata' },
    'ficus-elastica': { name: 'Ficus elástica', freq: 7, light: 3, waterMl: 400, toxicKira: true, flower: [], sci: 'Ficus elastica' },
    dracaena: { name: 'Drácena', freq: 10, light: 2, waterMl: 300, toxicKira: true, flower: [], sci: 'Dracaena marginata', alias: ['Dracaena fragrans'] },
    yuca: { name: 'Yuca', freq: 14, light: 3, waterMl: 250, toxicKira: true, flower: [], sci: 'Yucca elephantipes', alias: ['Yucca gigantea'] },
    kentia: { name: 'Kentia', freq: 7, light: 2, waterMl: 400, toxicKira: false, flower: [], sci: 'Howea forsteriana' },
    areca: { name: 'Areca', freq: 5, light: 3, waterMl: 400, toxicKira: false, flower: [], sci: 'Dypsis lutescens', alias: ['Chrysalidocarpus lutescens'] },
    calathea: { name: 'Calatea', freq: 4, light: 2, waterMl: 300, toxicKira: false, flower: [], sci: 'Goeppertia orbifolia', alias: ['Calathea orbifolia'] },
    maranta: { name: 'Maranta', freq: 5, light: 2, waterMl: 250, toxicKira: false, flower: [], sci: 'Maranta leuconeura' },
    helecho: { name: 'Helecho', freq: 3, light: 1, waterMl: 300, toxicKira: false, flower: [], sci: 'Nephrolepis exaltata' },
    cinta: { name: 'Cinta', freq: 5, light: 2, waterMl: 250, toxicKira: false, flower: [], sci: 'Chlorophytum comosum' },
    hiedra: { name: 'Hiedra', freq: 5, light: 2, waterMl: 250, toxicKira: true, flower: [], sci: 'Hedera helix' },
    filodendro: { name: 'Filodendro', freq: 7, light: 2, waterMl: 350, toxicKira: true, flower: [], sci: 'Philodendron hederaceum', alias: ['Philodendron scandens'] },
    anturio: { name: 'Anturio', freq: 5, light: 3, waterMl: 300, toxicKira: true, flower: [3, 4, 5, 6, 7, 8, 9, 10], sci: 'Anthurium andraeanum' },
    espatifilo: { name: 'Espatifilo', freq: 5, light: 2, waterMl: 350, toxicKira: true, flower: [3, 4, 5, 6, 7, 8, 9], sci: 'Spathiphyllum wallisii', alias: ['Spathiphyllum cochlearispathum'] },
    zamioculca: { name: 'Zamioculca', freq: 14, light: 2, waterMl: 200, toxicKira: true, flower: [], sci: 'Zamioculcas zamiifolia' },
    cactus: { name: 'Cactus', freq: 21, light: 3, waterMl: 100, toxicKira: false, flower: [5, 6], sci: 'Mammillaria elongata', alias: ['Echinopsis', 'Opuntia', 'Cereus', 'Parodia', 'Gymnocalycium', 'Mammillaria'] },
    echeveria: { name: 'Echeveria', freq: 14, light: 3, waterMl: 100, toxicKira: false, flower: [5, 6, 7], sci: 'Echeveria elegans' },
    'aloe-vera': { name: 'Aloe vera', freq: 14, light: 3, waterMl: 150, toxicKira: true, flower: [3, 4, 5], sci: 'Aloe vera', alias: ['Aloe barbadensis'] },
    jade: { name: 'Árbol de jade', freq: 14, light: 3, waterMl: 150, toxicKira: true, flower: [], sci: 'Crassula ovata' },
    kalanchoe: { name: 'Kalanchoe', freq: 10, light: 3, waterMl: 150, toxicKira: true, flower: [1, 2, 3, 4], sci: 'Kalanchoe blossfeldiana' },
    'violeta-africana': { name: 'Violeta africana', freq: 5, light: 3, waterMl: 150, toxicKira: false, flower: [2, 3, 4, 5, 9, 10, 11], sci: 'Saintpaulia ionantha', alias: ['Streptocarpus ionanthus'] },
    begonia: { name: 'Begonia', freq: 5, light: 2, waterMl: 250, toxicKira: true, flower: [5, 6, 7, 8, 9, 10], sci: 'Begonia semperflorens', alias: ['Begonia cucullata', 'Begonia rex'] },
    ciclamen: { name: 'Ciclamen', freq: 5, light: 2, waterMl: 200, toxicKira: true, flower: [10, 11, 12, 1, 2, 3], sci: 'Cyclamen persicum' },
    azalea: { name: 'Azalea', freq: 4, light: 3, waterMl: 350, toxicKira: true, flower: [3, 4, 5], sci: 'Rhododendron simsii', alias: ['Rhododendron indicum'] },
    gardenia: { name: 'Gardenia', freq: 4, light: 3, waterMl: 350, toxicKira: true, flower: [5, 6, 7, 8], sci: 'Gardenia jasminoides' },
    jazmin: { name: 'Jazmín', freq: 4, light: 3, waterMl: 350, toxicKira: false, flower: [6, 7, 8, 9], sci: 'Jasminum officinale', alias: ['Jasminum polyanthum'] },
    lavanda: { name: 'Lavanda', freq: 7, light: 3, waterMl: 250, toxicKira: true, flower: [6, 7, 8], sci: 'Lavandula angustifolia' },
    romero: { name: 'Romero', freq: 7, light: 3, waterMl: 250, toxicKira: false, flower: [3, 4, 5], sci: 'Salvia rosmarinus', alias: ['Rosmarinus officinalis'] },
    albahaca: { name: 'Albahaca', freq: 3, light: 3, waterMl: 250, toxicKira: false, flower: [7, 8], sci: 'Ocimum basilicum' },
    menta: { name: 'Menta', freq: 3, light: 2, waterMl: 300, toxicKira: true, flower: [7, 8], sci: 'Mentha spicata', alias: ['Mentha piperita'] },
    aglaonema: { name: 'Aglaonema', freq: 7, light: 1, waterMl: 300, toxicKira: true, flower: [], sci: 'Aglaonema commutatum' },
    dieffenbachia: { name: 'Dieffenbachia', freq: 5, light: 2, waterMl: 350, toxicKira: true, flower: [], sci: 'Dieffenbachia seguine' },
    croton: { name: 'Crotón', freq: 5, light: 3, waterMl: 350, toxicKira: true, flower: [], sci: 'Codiaeum variegatum' },
    peperomia: { name: 'Peperomia', freq: 7, light: 2, waterMl: 200, toxicKira: false, flower: [], sci: 'Peperomia obtusifolia' },
    hoya: { name: 'Hoya', freq: 10, light: 3, waterMl: 200, toxicKira: false, flower: [5, 6, 7, 8], sci: 'Hoya carnosa' },
    tradescantia: { name: 'Tradescantia', freq: 5, light: 3, waterMl: 250, toxicKira: true, flower: [], sci: 'Tradescantia zebrina' },
    pilea: { name: 'Pilea', freq: 5, light: 3, waterMl: 250, toxicKira: false, flower: [], sci: 'Pilea peperomioides' },
    'senecio-rosario': { name: 'Senecio rosario', freq: 14, light: 3, waterMl: 150, toxicKira: true, flower: [], sci: 'Curio rowleyanus', alias: ['Senecio rowleyanus'] },
    pachira: { name: 'Pachira', freq: 10, light: 3, waterMl: 350, toxicKira: false, flower: [], sci: 'Pachira aquatica' },
    limonero: { name: 'Limonero', freq: 5, light: 3, waterMl: 500, toxicKira: true, flower: [3, 4, 5, 9, 10], sci: 'Citrus limon', alias: ['Citrus x limon'] },
    olivo: { name: 'Olivo', freq: 10, light: 3, waterMl: 300, toxicKira: false, flower: [5, 6], sci: 'Olea europaea' },
    hortensia: { name: 'Hortensia', freq: 3, light: 2, waterMl: 500, toxicKira: true, flower: [5, 6, 7, 8], sci: 'Hydrangea macrophylla' },
    geranio: { name: 'Geranio', freq: 4, light: 3, waterMl: 300, toxicKira: true, flower: [4, 5, 6, 7, 8, 9, 10], sci: 'Pelargonium zonale', alias: ['Pelargonium hortorum'] }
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
      toxicKira: true, flower: [], sci: 'Tradescantia (artificial)',
      artificialOnly: true, potKind: 'cesto', realEquivalent: 'tradescantia',
      imagePhases: { sana: 'limpia', decaida: 'polvo', muerta: 'polvo' }
    },
    'monstera-artificial': {
      name: 'Monstera artificial', freq: 7, light: 3, waterMl: 0,
      toxicKira: true, flower: [], sci: 'Monstera deliciosa (artificial)',
      artificialOnly: true, potKind: 'cesto', realEquivalent: 'monstera',
      imagePhases: { sana: 'limpia', decaida: 'polvo', muerta: 'polvo' }
    },
    'lavanda-artificial': {
      name: 'Lavanda artificial', freq: 7, light: 3, waterMl: 0,
      toxicKira: true, flower: [], sci: 'Lavandula angustifolia (artificial)',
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

  /* Colores de tiesto en orden tonal; azul-esmerilado es el original de las imágenes */
  const DEFAULT_POT_COLOR = 'azul-esmerilado';
  const POT_COLORS = [
    { id: 'blanco', name: 'Blanco', rgb: [245, 245, 242] },
    { id: 'beige-arena', name: 'Beige arena', rgb: [214, 190, 155] },
    { id: 'amarillo', name: 'Amarillo', rgb: [240, 205, 70] },
    { id: 'mostaza', name: 'Mostaza', rgb: [212, 164, 55] },
    { id: 'naranja', name: 'Naranja', rgb: [232, 126, 45] },
    { id: 'coral', name: 'Coral', rgb: [240, 120, 100] },
    { id: 'terracota', name: 'Terracota', rgb: [190, 95, 63] },
    { id: 'rojo', name: 'Rojo', rgb: [185, 48, 48] },
    { id: 'borgona', name: 'Borgoña', rgb: [115, 35, 55] },
    { id: 'rosa', name: 'Rosa', rgb: [232, 120, 165] },
    { id: 'lila', name: 'Lila', rgb: [165, 140, 205] },
    { id: 'azul-marino', name: 'Azul marino', rgb: [25, 48, 92] },
    { id: 'azul-esmerilado', name: 'Azul esmerilado', rgb: [74, 127, 181] },
    { id: 'turquesa', name: 'Turquesa', rgb: [45, 165, 160] },
    { id: 'menta', name: 'Menta', rgb: [150, 215, 190] },
    { id: 'verde-salvia', name: 'Verde salvia', rgb: [139, 168, 136] },
    { id: 'verde-bosque', name: 'Verde bosque', rgb: [43, 94, 62] },
    { id: 'marron-chocolate', name: 'Marrón chocolate', rgb: [105, 66, 42] },
    { id: 'gris-perla', name: 'Gris perla', rgb: [168, 172, 178] },
    { id: 'negro', name: 'Negro', rgb: [38, 38, 42] }
  ];
  function potColorById(id) {
    return POT_COLORS.find(c => c.id === id) || POT_COLORS.find(c => c.id === DEFAULT_POT_COLOR);
  }
  function normalizeSearch(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  /* Recoloreado del tiesto: tono/saturación del color destino, luz del píxel
     desplazada hacia la del destino conservando sombras y brillos. */
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h / 6, sat, l];
  }
  function hslToRgb(h, sat, l) {
    if (sat === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
    const p = 2 * l - q;
    const f = t => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
  }
  const ORIGINAL_POT_HSL = rgbToHsl(74, 127, 181);
  function recolorRgb(r, g, b, targetRgb) {
    const px = rgbToHsl(r, g, b), tg = rgbToHsl(targetRgb[0], targetRgb[1], targetRgb[2]);
    /* Luz destino acotada: el blanco no quema ni el negro aplasta del todo */
    const lt = Math.min(0.9, Math.max(0.15, tg[2]));
    const l = Math.min(0.98, Math.max(0.03, lt + (px[2] - ORIGINAL_POT_HSL[2]) * 0.9));
    const sat = Math.min(1, Math.max(0, tg[1] + (px[1] - ORIGINAL_POT_HSL[1]) * 0.35));
    return hslToRgb(tg[0], sat, l);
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
    if (copy.settings) delete copy.settings.plantnetKey;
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
      if (d === 1) return 'Quitar el polvo mañana';
      return 'Quitar el polvo en ' + d + ' días';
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
  function dueIn(plant, todayISO) {
    return effectiveFreq(plant, todayISO) - elapsed(plant, todayISO);
  }
  function dueDate(plant, todayISO) {
    const base = lastCareDate(plant);
    return addDays(base, effectiveFreq(plant, todayISO || base) - (plant.simDays || 0));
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
    { id: 'diez-polvos', name: 'Paño fiel', icon: 'cleaning_services', desc: '10 limpiezas de polvo registradas', test: s => s.dustings >= 10 }
  ];
  function stats(plants, todayISO) {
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
      artificial: alive.filter(p => isArtificial(p)).length,
      cuttings: alive.filter(p => p.motherId).length,
      careDays: st.total, streak: st
    };
  }
  function medals(plants, todayISO) {
    const s = stats(plants, todayISO);
    return MEDALS.map(m => ({ id: m.id, name: m.name, icon: m.icon, desc: m.desc, earned: !!m.test(s) }));
  }
  return {
    SPECIES, ARTIFICIAL_SPECIES, speciesInfo, isArtificialSpecies, realEquivalentSpecies,
    speciesSlugsForKind, firstSpeciesSlugForKind, imageKey, POT_COLORS, DEFAULT_POT_COLOR, potColorById, normalizeSearch,
    rgbToHsl, hslToRgb, recolorRgb, matchCatalog, parsePlantNetResults, cleanPlantnetKey, sanitizeExport, IDENTIFY_LIVE, identifyDecision, TASK_TYPES, MEDALS, toISODate, parseISO, addDays, diffDays,
    DEFAULT_DUST_FREQ, DUST_TASK, PHASE_LABELS, DUST_PHASE_LABELS,
    isArtificial, dustFreqOf, migrateArtificialFields, phaseLabel, lastCareDate,
    dustElapsed, dustDueIn, isDustDue, dustPercent, careDueText, speech,
    seasonOf, effectiveFreq, elapsed, phase, dueIn, dueDate, isDue, thirst,
    taskDueIn, dueTasks, applicableTaskTypes, recommendedWaterMl, nextBirthday, flowerCountdown,
    careDays, streak, stats, medals
  };
});
