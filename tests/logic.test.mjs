import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../www/js/logic.js');

assert.equal(Object.keys(L.SPECIES).length, 51, '51 especies');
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

/* Agua recomendada */
assert.equal(L.recommendedWaterMl({ species: 'monstera', potSize: 'mediana' }), 500);
assert.equal(L.recommendedWaterMl({ species: 'monstera', potSize: 'grande' }), 800);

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

/* Catálogo 50 y colores de tiesto (v1.2.0) */
const slugs43 = ['ficus-lyrata','ficus-elastica','dracaena','yuca','kentia','areca','calathea','maranta','helecho','cinta','hiedra','filodendro','anturio','espatifilo','zamioculca','cactus','echeveria','aloe-vera','jade','kalanchoe','violeta-africana','begonia','ciclamen','azalea','gardenia','jazmin','lavanda','romero','albahaca','menta','aglaonema','dieffenbachia','croton','peperomia','hoya','tradescantia','pilea','senecio-rosario','pachira','limonero','olivo','hortensia','geranio'];
slugs43.forEach(slug => assert.ok(L.SPECIES[slug], 'existe ' + slug));
Object.entries(L.SPECIES).forEach(([slug, sp]) => {
  assert.ok(sp.name && sp.freq >= 1 && sp.light >= 1 && sp.light <= 3 && sp.waterMl > 0, slug + ' datos');
  assert.equal(sp.toxicKira, undefined, slug + ' sin modo Kira');
  assert.ok(Array.isArray(sp.flower) && sp.flower.every(m => m >= 1 && m <= 12), slug + ' flower');
  assert.ok(sp.sci, slug + ' nombre científico para Pl@ntNet');
});
assert.ok(L.SPECIES.anturio.flower.length && L.SPECIES.geranio.flower.length && L.SPECIES.limonero.flower.length);
assert.equal(L.POT_COLORS, undefined, 'sin colores de tiesto (v1.3.1)');
assert.equal(L.normalizeSearch('Jazmín CROTÓN'), 'jazmin croton', 'buscador sin acentos');

/* Pl@ntNet: mapeo al catálogo con respuesta mock (sin llamar a la API) */
assert.equal(L.matchCatalog('Monstera deliciosa Liebm.').slug, 'monstera');
assert.equal(L.matchCatalog('Sansevieria trifasciata').slug, 'sansevieria', 'alias antiguo');
assert.equal(L.matchCatalog('Rosmarinus officinalis').slug, 'romero', 'alias romero');
assert.equal(L.matchCatalog('Hoya carnosa').via, 'especie');
assert.equal(L.matchCatalog('Hoya kerrii').slug, 'hoya', 'género único');
assert.equal(L.matchCatalog('Opuntia ficus-indica').slug, 'cactus', 'género de cactus');
const ficus = L.matchCatalog('Ficus benjamina');
assert.equal(ficus.slug, null);
assert.deepEqual(ficus.candidates.sort(), ['bonsai-ficus', 'ficus-elastica', 'ficus-lyrata']);
assert.equal(L.matchCatalog('Quercus ilex'), null, 'fuera de catálogo');
const parsed = L.parsePlantNetResults({ results: [
  { score: 0.31, species: { scientificNameWithoutAuthor: 'Quercus ilex',
    genus: { scientificNameWithoutAuthor: 'Quercus' }, family: { scientificNameWithoutAuthor: 'Fagaceae' },
    commonNames: ['Encina'] } },
  { score: 0.87, species: { scientificNameWithoutAuthor: 'Calathea orbifolia',
    genus: { scientificNameWithoutAuthor: 'Calathea' }, family: { scientificNameWithoutAuthor: 'Marantaceae' },
    commonNames: ['Calatea'] } }
]});
assert.equal(parsed[0].scientificName, 'Calathea orbifolia', 'ordenado por score');
assert.equal(parsed[0].match.slug, 'calathea');
assert.equal(parsed[1].match, null);
assert.equal(parsed[0].family, 'Marantaceae');
assert.deepEqual(L.parsePlantNetResults(null), []);

/* Identificación en directo: umbral, repetida y cupo de sesión */
assert.equal(L.IDENTIFY_LIVE.maxFrames, 10);
assert.equal(L.IDENTIFY_LIVE.intervalMs, 3000);
assert.equal(L.identifyDecision([{ scientificName: 'Hoya carnosa', score: 0.45 }]).accept, true, '>=40% acepta');
assert.equal(L.identifyDecision([{ scientificName: 'Hoya carnosa', score: 0.3 }]).accept, false, '30% sigue buscando');
assert.equal(L.identifyDecision([
  { scientificName: 'Hoya carnosa', score: 0.3 },
  { scientificName: 'Hoya carnosa', score: 0.32 }]).accept, true, 'repetida dos veces acepta');
assert.equal(L.identifyDecision([
  { scientificName: 'Hoya carnosa', score: 0.3 },
  { scientificName: 'Pilea peperomioides', score: 0.32 }]).accept, false, 'distintas no acepta');
assert.equal(L.identifyDecision([null, null]).accept, false);

/* La clave Pl@ntNet nunca sale en la copia exportada */
const exported = L.sanitizeExport({ plants: [{ id: 'x' }], settings: { city: 'Salamanca', plantnetKey: 'SECRETO' } });
assert.equal(exported.settings.plantnetKey, undefined);
assert.equal(L.cleanPlantnetKey('  "2b10abcDEF123"\n'), '2b10abcDEF123');
assert.equal(L.cleanPlantnetKey('api-key=2b10abcDEF123'), '2b10abcDEF123');
assert.equal(L.cleanPlantnetKey('https://my-api.plantnet.org/v2/identify/all?api-key=2b10abcDEF123&lang=es'), '2b10abcDEF123');
assert.equal(L.cleanPlantnetKey(' 2b10 abc DEF123 '), '2b10abcDEF123');
assert.equal(L.cleanPlantnetKey(''), '');
assert.equal(exported.settings.city, 'Salamanca');
assert.equal(exported.plants.length, 1);


/* Plantas artificiales: polvo, no riego (v1.2.0 parte E) */
assert.equal(L.DEFAULT_DUST_FREQ, 14);
assert.equal(L.DUST_TASK.icon, 'cleaning_services');
const legacy = L.migrateArtificialFields({ name: 'Vieja', freq: 7, lastWatered: '2026-12-01' }, '2026-12-21');
assert.equal(legacy.artificial, false, 'existente sin campo = real');
assert.equal(legacy.dustFreq, 14);
assert.equal(legacy.lastDusted, null);
assert.equal(legacy.freq, 7, 'migración no toca el riego');
const artMig = L.migrateArtificialFields({ artificial: true, arrivedAt: '2026-12-01', lastWatered: '2026-12-10' }, '2026-12-21');
assert.equal(artMig.lastDusted, '2026-12-01', 'artificial importada: última limpieza = llegada');
assert.equal(L.migrateArtificialFields({ artificial: 'si', dustFreq: 999 }, '2026-12-21').artificial, false, 'solo true es artificial');
assert.equal(L.dustFreqOf({ dustFreq: 999 }), 365);
assert.equal(L.dustFreqOf({}), 14);

const art = { artificial: true, species: 'orquidea-blanca', location: 'Salón', freq: 7,
  dustFreq: 14, lastWatered: '2026-01-01', lastDusted: '2026-12-21', simDays: 0, seasonal: true,
  arrivedAt: '2025-12-25', history: [], events: [],
  tasks: { abono: { enabled: true, freq: 30, lastDone: '2026-11-01', since: '2026-11-01' } } };
assert.equal(L.isArtificial(art), true);
assert.equal(L.effectiveFreq(art, '2026-12-21'), 14, 'sin ajuste estacional: polvo cada 14');
assert.equal(L.phase(art, '2026-12-21'), 'sana');
assert.equal(L.phaseLabel(art, L.phase(art, '2026-12-21')), 'LIMPIA');
assert.equal(L.phase(art, '2027-01-03'), 'sana', 'día 13 aún limpia');
assert.equal(L.phase(art, '2027-01-04'), 'decaida', 'día 14 toca polvo');
assert.equal(L.phaseLabel(art, 'decaida'), 'CON POLVO');
assert.equal(L.phase(art, '2027-01-17'), 'decaida', 'día 27 con polvo');
/* DOS estados solo: ni al doble ni a diez veces hay tercer estado */
assert.equal(L.phase(art, '2027-01-18'), 'decaida', 'día 28 = 2x, sigue con polvo');
assert.equal(L.phase(art, '2027-05-11'), 'decaida', 'día 141 = 10x, sigue con polvo');
assert.equal(L.phase({ ...art, simDays: 365 }, '2026-12-21'), 'decaida', 'simular +365 sin limpiar: con polvo');
assert.equal(L.phaseLabel(art, 'muerta'), 'CON POLVO', 'clave heredada se lee con polvo');
assert.deepEqual(Object.values(L.DUST_PHASE_LABELS), ['LIMPIA', 'CON POLVO'], 'dos etiquetas solo');
assert.equal(L.phaseLabel({ artificial: false }, 'muerta'), 'MUERTA', 'real conserva etiquetas');
assert.equal(L.dueIn(art, '2026-12-21'), 14);
assert.equal(L.dueDate(art, '2026-12-21'), '2027-01-04');
assert.equal(L.isDue(art, '2027-01-04'), true);
assert.equal(L.isDustDue(art, '2027-01-04'), true);
assert.equal(L.dustDueIn(art, '2027-01-06'), -2);
assert.equal(L.dustPercent(art, '2026-12-28'), 50, 'polvo % a mitad de ciclo');
assert.equal(L.thirst(art, '2027-01-04'), 100);
assert.equal(L.phase({ ...art, simDays: 14 }, '2026-12-21'), 'decaida', 'simular polvo +14');
assert.equal(L.careDueText(art, '2027-01-04'), 'Toca quitar el polvo hoy');
assert.equal(L.careDueText(art, '2027-01-06'), 'Polvo con 2 días de retraso');
assert.equal(L.careDueText(art, '2027-01-03'), 'Polvo mañana');
assert.equal(L.careDueText({ freq: 7, lastWatered: '2026-12-21', seasonal: false }, '2026-12-28'), 'Toca regar hoy');
/* Nada vivo aplica a la artificial */
assert.deepEqual(L.dueTasks(art, '2026-12-21'), [], 'sin abono ni tareas vivas');
assert.deepEqual(L.applicableTaskTypes(art), []);
assert.ok(L.applicableTaskTypes({ artificial: false }).includes('abono'));
assert.equal(L.flowerCountdown(art, '2026-12-21'), null, 'sin floración aunque imite orquídea');
assert.equal(L.recommendedWaterMl(art), 0, 'sin agua recomendada');
assert.equal(L.nextBirthday(art, '2026-12-21').date, '2026-12-25', 'cumpleaños sí');
/* Habla como artificial, nunca sed/muerta */
assert.ok(L.speech(art, '2026-12-21').includes('limpia'));
assert.ok(L.speech(art, '2027-01-04').includes('polvo'));
assert.ok(L.speech(art, '2027-01-18').includes('polvo'), 'habla de polvo también con mucho retraso');
assert.ok(!L.speech(art, '2027-05-11').toLowerCase().includes('muy polvorienta'));
[ '2026-12-21', '2027-01-04', '2027-01-18' ].forEach(d => {
  const txt = L.speech(art, d).toLowerCase();
  assert.ok(!txt.includes('sed') && !txt.includes('muerta') && !txt.includes('decaída'), 'sin lenguaje vivo: ' + txt);
});
assert.ok(L.speech(p, '2026-12-28').includes('sed'), 'real sigue hablando de sed');
/* Racha y medallas cuentan el polvo */
const dustPlants = [{ artificial: true, history: [], events: [{ date: '2026-12-21', type: 'polvo' }] }];
assert.equal(L.stats(dustPlants, '2026-12-21').dustings, 1);
assert.equal(L.stats(dustPlants, '2026-12-21').artificial, 1);
assert.equal(L.stats(dustPlants, '2026-12-21').waterings, 0, 'polvo no cuenta como riego');
assert.equal(L.streak(dustPlants, '2026-12-21').total, 1, 'polvo cuenta en racha');
assert.equal(L.medals(dustPlants, '2026-12-21').find(m => m.id === 'primer-polvo').earned, true);
assert.equal(L.medals(dustPlants, '2026-12-21').find(m => m.id === 'diez-polvos').earned, false);
assert.equal(L.medals(plants, '2026-12-21').find(m => m.id === 'primer-polvo').earned, false);
/* Real intacta con los mismos datos de antes */
assert.equal(L.phase(p, '2027-01-11'), 'muerta');
assert.equal(L.dueDate(p, '2026-12-21'), '2026-12-28');

/* Especies solo artificiales: tradescantia colgante, monstera y lavanda
   con ilustración propia limpia/polvo (v1.2.0) */
assert.equal(Object.keys(L.SPECIES).length, 51, 'catálogo real intacto: 50');
assert.equal(Object.keys(L.ARTIFICIAL_SPECIES).length, 3, 'tres artificiales propias');
const ART = {
  'tradescantia-artificial': ['Tradescantia artificial colgante', 'tradescantia', 'cesto'],
  'monstera-artificial': ['Monstera artificial', 'monstera', 'cesto'],
  'lavanda-artificial': ['Lavanda artificial', 'lavanda', 'tiesto']
};
/* Filtro estricto Real/Artificial (David, v1.2.4) */
assert.equal(L.speciesSlugsForKind(false).length, 51, 'en Real: solo las 50 reales');
assert.ok(L.speciesSlugsForKind(false).every(slug => !L.isArtificialSpecies(slug)), 'en Real ninguna artificial');
assert.deepEqual(L.speciesSlugsForKind(true), Object.keys(ART), 'en Artificial: solo las artificiales, en su orden');
/* Preselección: primera de arriba de la rejilla según filtro */
assert.equal(L.firstSpeciesSlugForKind(true), 'tradescantia-artificial', 'primera artificial preseleccionada');
assert.equal(L.speciesInfo(L.firstSpeciesSlugForKind(false)).name, 'Aglaonema', 'primera real alfabética preseleccionada');
assert.ok(L.speciesSlugsForKind(false).includes(L.firstSpeciesSlugForKind(false)), 'preselección real dentro del filtro');
assert.ok(L.speciesSlugsForKind(true).includes(L.firstSpeciesSlugForKind(true)), 'preselección artificial dentro del filtro');
Object.keys(ART).forEach(slug => {
  const [name, real, potKind] = ART[slug];
  assert.ok(!L.speciesSlugsForKind(false).includes(slug), slug + ' NO sale en Real');
  assert.notEqual(slug, real, 'ID artificial único, sin choque con la real');
  assert.equal(L.imageKey(slug,'sana'), slug+'-limpia', slug+' foto limpia propia');
  assert.equal(L.imageKey(slug,'decaida'), slug+'-polvo', slug+' foto polvo propia');
  assert.ok(L.speciesSlugsForKind(true).includes(slug), slug + ' en Artificial');
  assert.ok(!L.speciesSlugsForKind(true).includes(real), real + ' real NO sale en Artificial');
  assert.equal(L.isArtificialSpecies(slug), true);
  assert.equal(L.isArtificialSpecies(real), false, real + ' real sigue real');
  const info = L.speciesInfo(slug);
  assert.equal(info.name, name);
  assert.equal(info.artificialOnly, true);
  assert.equal(info.potKind, potKind);
  assert.equal(info.waterMl, 0);
  assert.deepEqual(info.flower, []);
  assert.equal(L.realEquivalentSpecies(slug), real, 'equivalente real de ' + slug);
  /* imageKey limpia/polvo; muerta nunca tiene imagen propia */
  assert.equal(L.imageKey(slug, 'sana'), slug + '-limpia');
  assert.equal(L.imageKey(slug, 'decaida'), slug + '-polvo');
  assert.equal(L.imageKey(slug, 'muerta'), slug + '-polvo', 'nunca imagen muerta');
  /* La migración fuerza artificial aunque el campo falte o venga a false */
  [undefined, false].forEach(flag => {
    const mig = L.migrateArtificialFields(
      { species: slug, artificial: flag, arrivedAt: '2026-12-21' }, '2026-12-21');
    assert.equal(mig.artificial, true, slug + ' obliga a artificial');
    assert.equal(L.phaseLabel(mig, L.phase(mig, '2026-12-21')), 'LIMPIA');
    assert.equal(L.phase(mig, '2027-06-21'), 'decaida', 'medio año sin limpiar: con polvo, no muerta');
    assert.equal(L.phaseLabel(mig, 'decaida'), 'CON POLVO');
    assert.equal(L.recommendedWaterMl(mig), 0);
    assert.equal(L.flowerCountdown(mig, '2026-12-21'), null);
    assert.deepEqual(L.dueTasks(mig, '2027-06-21'), [], 'sin tareas vivas');
    assert.ok(L.speech(mig, '2027-06-21').includes('polvo'));
  });
});
assert.equal(L.speciesInfo('tradescantia').name, 'Tradescantia');
assert.equal(L.speciesInfo('inventada'), null);
assert.equal(L.realEquivalentSpecies('monstera'), 'monstera', 'una real se devuelve tal cual');
assert.equal(L.realEquivalentSpecies('inventada'), null);
assert.equal(L.imageKey('monstera', 'muerta'), 'monstera-muerta', 'reales como siempre');
assert.equal(L.imageKey('lavanda', 'sana'), 'lavanda-sana');
/* Pl@ntNet mapea a las reales, nunca a las artificiales */
assert.equal(L.matchCatalog('Tradescantia zebrina').slug, 'tradescantia');
assert.equal(L.matchCatalog('Monstera deliciosa').slug, 'monstera');
assert.equal(L.matchCatalog('Lavandula angustifolia').slug, 'lavanda');

console.log('logic tests OK');

/* Guardería de esquejes */
assert.equal(L.CUTTING_SPECIES.length, 19);
assert.ok(L.isWaterCuttingSpecies('poto'));
assert.ok(!L.isWaterCuttingSpecies('orquidea-blanca'));
assert.ok(!L.isWaterCuttingSpecies('alocasia'));
assert.equal(L.cuttingPhase({cutDate:'2026-12-22'},'2026-12-22'),'sinraiz');
assert.equal(L.cuttingPhase({cutDate:'2026-12-10'},'2026-12-22'),'raiz');
assert.equal(L.cuttingPhase({cutDate:'2026-11-20'},'2026-12-22'),'listo');
assert.equal(L.cuttingPhase({cutDate:'2026-12-22',phaseManual:'listo'},'2026-12-22'),'listo','manual manda');
assert.equal(L.cuttingNextPhase('sinraiz'),'raiz');
assert.equal(L.cuttingNextPhase('listo'),null);
assert.equal(L.cuttingProgress({cutDate:'2026-11-20'},'2026-12-22'),100);
assert.equal(L.cuttingWaterDueIn({cutDate:'2026-12-22',lastWaterChange:'2026-12-22'},'2026-12-22'),3);
assert.equal(L.cuttingWaterDueIn({cutDate:'2026-12-18',lastWaterChange:'2026-12-18'},'2026-12-22'),-1);
assert.equal(L.cuttingImageKey('poto','raiz'),'esqueje-poto-raiz');

/* Hoy: solo pendientes; cuidar por adelantado no aparece como hecho (v1.5.32) */
const hoy = '2026-12-23';
const pendiente = { id:'pendiente', freq:7, seasonal:false, lastWatered:'2026-12-16', simDays:0 };
const adelantada = { id:'adelantada', freq:7, seasonal:false, lastWatered:hoy, prevLastWatered:'2026-12-20', simDays:0 };
const tocabaYHecha = { id:'hecha', freq:7, seasonal:false, lastWatered:hoy, prevLastWatered:'2026-12-15', simDays:0 };
const artificialAdelantada = { id:'art-adelantada', artificial:true, dustFreq:14, lastDusted:hoy, prevLastDusted:'2026-12-20', simDays:0 };
const artificialTocaba = { id:'art-hecha', artificial:true, dustFreq:14, lastDusted:hoy, prevLastDusted:'2026-12-09', simDays:0 };
const marcadaAdelantada = { id:'marcada', freq:7, seasonal:false, lastWatered:hoy, lastCareDate:hoy, lastCareWasDue:false, simDays:0 };
const resumenHoy = L.todayCare([pendiente, adelantada, tocabaYHecha, artificialAdelantada, artificialTocaba, marcadaAdelantada], hoy);
assert.deepEqual(resumenHoy.pending.map(x => x.id), ['pendiente'], 'en Hoy solo sale la pendiente');
assert.deepEqual(resumenHoy.doneDue.map(x => x.id), ['hecha', 'art-hecha'], 'solo cuentan las que tocaban hoy');
assert.equal(resumenHoy.total, 3, 'las adelantadas no inflan Cuidados de hoy');
assert.equal(L.todayCare([adelantada, artificialAdelantada], hoy).total, 0, 'todo adelantado = nada pendiente hoy');

/* v1.5.38: fase e iconos de cuidados programados */
assert.equal(L.cuttingPhaseName('listo'), 'Transplante');
assert.equal(L.TASK_TYPES.abono.icon, 'grain');
assert.equal(L.TASK_TYPES.plagas.icon, 'bug_report');
assert.equal(L.TASK_TYPES.trasplante.icon, 'potted_plant');


/* v1.5.60: una notificación resumen con las 3 plantas debidas (2 orquídeas + ficus) */
const tres = [
  { id:'o1', name:'Orquídea', freq:7, seasonal:false, lastWatered:'2026-12-18', simDays:0 },
  { id:'o2', name:'Orquídea', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0 },
  { id:'f1', name:'Ficus', freq:7, seasonal:false, lastWatered:'2026-12-19', simDays:0 }
];
const resumen = L.notificationSummaries(tres, [], '2026-12-27', 8 * 60 + 58)
  .filter(n => n.kind === 'care');
assert.equal(resumen.length, 1, 'una sola notificación de riego, no tres a la misma hora');
assert.equal(resumen[0].title, 'Toca regar 3 plantas');
assert.equal(resumen[0].body, 'Orquídea, Orquídea, Ficus te esperan con sed.');
assert.equal(resumen[0].date, '2026-12-27');
assert.equal(resumen[0].hour, 9);
const resumenTarde = L.notificationSummaries(tres, [], '2026-12-27', 14 * 60)
  .filter(n => n.kind === 'care');
assert.equal(resumenTarde.length, 1);
assert.equal(resumenTarde[0].date, '2026-12-28', 'pasadas las 9, las atrasadas van a mañana juntas');

/* v1.5.99: horas de notificación configurables en Ajustes */
assert.deepEqual(L.normalizeNotifTimes(null), { care:'09:00', cuttings:'09:15', tasks:'09:30' });
assert.deepEqual(L.normalizeNotifTimes({ care:'7:05', cuttings:'25:00', tasks:'basura' }),
  { care:'07:05', cuttings:'09:15', tasks:'09:30' }, 'hora válida se normaliza y la inválida vuelve a su defecto');
assert.equal(L.parseNotifTime('23:59', null).text, '23:59');
assert.equal(L.parseNotifTime('24:00', null), null);
const resumenHoraPropia = L.notificationSummaries(tres, [], '2026-12-27', 14 * 60,
  { care:'18:45', cuttings:'19:00', tasks:'19:15' }).filter(n => n.kind === 'care');
assert.equal(resumenHoraPropia[0].date, '2026-12-27', 'si la hora elegida aún no pasó, avisa hoy');
assert.equal(resumenHoraPropia[0].hour, 18);
assert.equal(resumenHoraPropia[0].minute, 45);
const resumenHoraPasada = L.notificationSummaries(tres, [], '2026-12-27', 19 * 60,
  { care:'18:45' }).filter(n => n.kind === 'care');
assert.equal(resumenHoraPasada[0].date, '2026-12-28', 'pasada la hora elegida, las atrasadas van a mañana');

/* v1.5.101: foto grande a la derecha según estado en la fecha del aviso,
   resumen con la primera planta */
const fotoDecaida = L.notificationSummaries([
  { id:'c1', name:'Calatea', species:'calathea', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0 },
  { id:'m1', name:'Monstera', species:'monstera', freq:7, seasonal:false, lastWatered:'2026-11-01', simDays:0 }
], [], '2026-12-27', 8 * 60).filter(n => n.kind === 'care');
assert.equal(fotoDecaida[0].imageKey, 'calathea-decaida', 'marchita/decaída en la fecha del aviso');
assert.equal(fotoDecaida[0].largeIcon, 'notif_calathea_decaida');
const fotoMuerta = L.notificationSummaries([
  { id:'m1', name:'Monstera', species:'monstera', freq:7, seasonal:false, lastWatered:'2026-12-01', simDays:0 }
], [], '2026-12-27', 8 * 60).filter(n => n.kind === 'care');
assert.equal(fotoMuerta[0].largeIcon, 'notif_monstera_muerta', 'muerta si está muerta');
const fotoSana = L.notificationSummaries([
  { id:'a1', name:'Alocasia', species:'alocasia', freq:30, seasonal:false, lastWatered:'2026-12-27', simDays:0,
    tasks:{ abono:{ enabled:true, freq:30, lastDone:null, since:'2026-11-27', amount:'5', unit:'g' } } }
], [], '2026-12-27', 8 * 60).filter(n => n.kind === 'tasks');
assert.equal(fotoSana[0].largeIcon, 'notif_alocasia_sana', 'normal/sana si está sana');
const fotoPolvo = L.notificationSummaries([
  { id:'art1', name:'Lavanda', species:'lavanda-artificial', artificial:true, dustFreq:14,
    lastDusted:'2026-12-01', lastWatered:'2026-12-01', simDays:0 }
], [], '2026-12-27', 8 * 60).filter(n => n.kind === 'care');
assert.ok(fotoPolvo[0].largeIcon.endsWith('_polvo'), 'artificial con polvo usa su foto de polvo');

/* v1.5.88: cantidades por cuidado de cada planta */
assert.equal(L.taskAmountText({ amount: '5', unit: 'g' }), '5 g');
assert.equal(L.taskAmountText({ amount: '2.5', unit: 'cucharadas' }), '2.5 cucharadas');
assert.equal(L.taskAmountText({ amount: '', unit: 'g' }), '', 'sin cantidad no se muestra nada');
assert.equal(L.taskAmountText({}), '');
assert.equal(L.taskAmountText(null), '');
const conCantidad = L.sanitizeExport({ plants: [{ id: 'x', tasks: { abono: { enabled: true, amount: '5', unit: 'g' } } }], settings: { plantnetKey: 'SECRETO' } });
assert.equal(conCantidad.plants[0].tasks.abono.amount, '5', 'la cantidad entra en la copia');
assert.equal(conCantidad.settings.plantnetKey, undefined, 'la clave sigue fuera de la copia');
const avisoCantidad = L.notificationSummaries(
  [{ id: 'a1', name: 'Alocasia', freq: 7, seasonal: false, lastWatered: '2026-12-27', simDays: 0,
     tasks: { abono: { enabled: true, freq: 30, lastDone: null, since: '2026-11-27', amount: '5', unit: 'g' } } }],
  [], '2026-12-27', 8 * 60).filter(n => n.kind === 'tasks');
assert.equal(avisoCantidad.length, 1);
assert.ok(avisoCantidad[0].body.includes('Abonar: Alocasia (5 g)'), 'el aviso lleva la cantidad');

/* v1.5.88: poner plantas a día cero sin borrar la colección */
const diaCero = [
  { id:'p1', name:'Alocasia', freq:7, seasonal:false, lastWatered:'2026-12-01', simDays:3,
    photos:[{ date:'2026-12-01', src:'foto' }], history:[{ date:'2026-12-01' }],
    events:[{ date:'2026-12-28', type:'girar', text:'Girar maceta hecho' }], arrivedAt:'2026-11-01',
    tasks:{ abono:{ enabled:true, freq:30, lastDone:'2026-11-01', since:'2026-11-01', amount:'5', unit:'g' },
            girar:{ enabled:true, freq:7, lastDone:'2026-12-20', since:'2026-12-01', amount:'', unit:'' } } },
  { id:'p2', name:'Monstera artificial', artificial:true, dustFreq:14, lastDusted:'2026-12-01', lastWatered:'2026-12-01', simDays:0, tasks:{} },
  { id:'p3', name:'Recuerdo', archived:true, freq:7, seasonal:false, lastWatered:'2026-11-01', simDays:0, tasks:{} }
];
L.resetPlantsDayZero(diaCero, '2026-12-28');
assert.equal(diaCero.length, 3, 'día cero no borra plantas');
assert.equal(L.dueIn(diaCero[0], '2026-12-28'), 7, 'riego a ciclo completo desde hoy');
assert.equal(L.isDue(diaCero[0], '2026-12-28'), false, 'nada toca hoy por atraso');
assert.equal(L.phase(diaCero[0], '2026-12-28'), 'sana');
assert.equal(L.taskDueIn(diaCero[0].tasks.abono, '2026-12-28'), 30, 'abono a ciclo completo');
assert.equal(L.taskDueIn(diaCero[0].tasks.girar, '2026-12-28'), 7, 'girar a ciclo completo');
assert.equal(diaCero[0].tasks.abono.amount, '5', 'la cantidad se conserva');
assert.equal(diaCero[0].photos.length, 1, 'las fotos se conservan');
assert.equal(diaCero[0].history.length, 0, 'día cero borra el historial de riegos');
assert.equal(diaCero[0].events.length, 0, 'día cero borra la línea de vida de cuidados');
assert.equal(diaCero[0].photos[0].inLife, false, 'la foto se conserva pero sale de la línea de vida');
assert.equal(diaCero[0].arrivedInLife, false, 'la llegada sale de la línea de vida');
assert.equal(L.dueIn(diaCero[1], '2026-12-28'), 14, 'polvo a ciclo completo desde hoy');
assert.equal(diaCero[2].lastWatered, '2026-11-01', 'las archivadas no se tocan');
assert.equal(L.todayCare(diaCero.filter(p => !p.archived), '2026-12-28').total, 0, 'Para hoy queda vacío, nada hecho ni debido');

/* v1.5.90: marcar/desmarcar el tic no duplica la línea de vida */
const tic = { id:'t1', history:[], events:[] };
L.addCareEvent(tic, 'girar', 'Girar maceta hecho', '2026-12-28');
L.addCareEvent(tic, 'girar', 'Girar maceta hecho', '2026-12-28');
assert.equal(tic.events.length, 1, 'marcar dos veces el mismo día deja una sola fila');
L.removeCareEvent(tic, 'girar', '2026-12-28');
assert.equal(tic.events.length, 0, 'desmarcar retira la fila de ese día');
L.addCareEvent(tic, 'girar', 'Girar maceta hecho', '2026-12-28');
assert.equal(tic.events.length, 1, 'volver a marcar deja una sola fila');
const dup = { history:[{date:'2026-12-28'},{date:'2026-12-28'},{date:'2026-12-20'}],
  events:[...Array(19)].map(() => ({ date:'2026-12-28', type:'girar', text:'Girar maceta hecho' }))
    .concat([{ date:'2026-12-28', type:'nota', text:'Nota' }, { date:'2026-12-28', type:'nota', text:'Otra nota' }]) };
L.dedupePlantHistory(dup);
assert.equal(dup.history.length, 2, 'riegos duplicados del mismo día se limpian al cargar');
assert.equal(dup.events.filter(e => e.type === 'girar').length, 1, '19 filas Girar maceta quedan en una');
assert.equal(dup.events.filter(e => e.type === 'nota').length, 2, 'las notas no se tocan');

/* v1.5.90: día cero también resetea los logros */
const conLogros = [...Array(6)].map((_, i) => ({ id:'l'+i, name:'P'+i, freq:7, seasonal:false,
  lastWatered:'2026-12-20', simDays:0, motherId: i === 1 ? 'l0' : null,
  history:[{date:'2026-12-20'}], events:[{date:'2026-12-20',type:'abono',text:'Abonar hecho'}], tasks:{} }))
  .concat([{ id:'arch', archived:true, freq:7, seasonal:false, lastWatered:'2026-11-01', simDays:0,
    history:[{date:'2026-11-01'}], events:[{date:'2026-11-01',type:'rescate',text:'Rescate'}], tasks:{} }]);
assert.ok(L.medals(conLogros, '2026-12-28', [{id:'e1'}]).some(m => m.earned), 'antes había logros conseguidos');
L.resetPlantsDayZero(conLogros, '2026-12-28');
const baseLogros = L.achievementsBaseline(conLogros, '2026-12-28', [{id:'e1'}]);
assert.equal(L.medals(conLogros, '2026-12-28', [{id:'e1'}], baseLogros).filter(m => m.earned).length, 0,
  'tras día cero ningún logro aparece conseguido');
conLogros[0].history.push({ date:'2026-12-28' });
assert.equal(L.medals(conLogros, '2026-12-28', [{id:'e1'}], baseLogros).find(m => m.id === 'primer-riego').earned, true,
  'el primer riego nuevo vuelve a conseguir Primera gota');
for (let i = 0; i < 5; i++) conLogros.push({ id:'n'+i, freq:7, seasonal:false, lastWatered:'2026-12-28', simDays:0, history:[], events:[], tasks:{} });
assert.equal(L.medals(conLogros, '2026-12-28', [{id:'e1'}], baseLogros).find(m => m.id === 'cinco-plantas').earned, true,
  'cinco plantas nuevas vuelven a conseguir Jungla en miniatura');

/* v1.5.102: acciones Regar / Posponer de la notificación, resumen entero */
const avisoAcciones = L.notificationSummaries([
  { id:'c1', name:'Calatea', species:'calathea', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0 },
  { id:'m1', name:'Monstera', species:'monstera', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0 },
  { id:'a1', name:'Lavanda', species:'lavanda-artificial', artificial:true, dustFreq:14, lastDusted:'2026-12-13', lastWatered:'2026-12-13', simDays:0 }
], [], '2026-12-27', 8 * 60).filter(n => n.kind === 'care');
assert.equal(avisoAcciones.length, 1);
assert.deepEqual(avisoAcciones[0].careItems.map(i => i.id), ['c1','m1','a1'],
  'el resumen lleva todas las plantas del aviso para la acción');
const plantasAccion = [
  { id:'c1', name:'Calatea', species:'calathea', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0, history:[] },
  { id:'m1', name:'Monstera', species:'monstera', freq:7, seasonal:false, lastWatered:'2026-12-20', simDays:0, history:[] },
  { id:'a1', name:'Lavanda', species:'lavanda-artificial', artificial:true, dustFreq:14, lastDusted:'2026-12-13', lastWatered:'2026-12-13', simDays:0, events:[] }
];
assert.equal(L.applyNotificationAction(plantasAccion, 'posponer', ['c1','m1','a1'], '2026-12-27'), 3);
assert.equal(L.isDue(plantasAccion[0], '2026-12-27'), false, 'pospuesta no toca hoy');
assert.equal(L.dueDate(plantasAccion[0], '2026-12-27'), '2026-12-28', 'posponer pasa a mañana');
assert.equal(L.isDue(plantasAccion[0], '2026-12-28'), true, 'mañana vuelve a tocar');
assert.equal(plantasAccion[0].lastWatered, '2026-12-20', 'posponer no finge un riego');
assert.equal(L.applyNotificationAction(plantasAccion, 'regar', ['c1','m1','a1'], '2026-12-28'), 3,
  'Regar aplica a todas las plantas del resumen');
assert.equal(plantasAccion[0].lastWatered, '2026-12-28');
assert.equal(plantasAccion[1].lastWatered, '2026-12-28');
assert.equal(plantasAccion[2].lastDusted, '2026-12-28', 'la artificial se limpia, no se riega');
assert.equal(plantasAccion[0].carePostponedUntil, null, 'regar limpia el pospuesto');
assert.equal(L.dueIn(plantasAccion[0], '2026-12-28'), 7, 'nuevo ciclo completo');
assert.equal(L.applyNotificationAction(plantasAccion, 'regar', ['c1','m1','a1'], '2026-12-28'), 0,
  'repetir la acción el mismo día no duplica');
assert.equal(plantasAccion[0].history.length, 1, 'un solo riego en la línea de vida');
