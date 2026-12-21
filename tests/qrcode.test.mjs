import assert from 'node:assert';
import { createRequire } from 'node:module';
const PlantQR = createRequire(import.meta.url)('../www/js/qrcode.js');

// --- Texto principal: identificador de planta ---
const qr = PlantQR.modules('plantapp://planta/ej-monstera');
assert.equal(qr.version, 3, '29 bytes en nivel M -> versión 3');
assert.equal(qr.size, 29, 'versión 3 -> matriz 29x29');
assert.equal(qr.modules.length, qr.size);
qr.modules.forEach((row) => assert.equal(row.length, qr.size));

// --- Patrones de búsqueda en las tres esquinas ---
const FINDER = [
  '1111111',
  '1000001',
  '1011101',
  '1011101',
  '1011101',
  '1000001',
  '1111111',
];
function assertFinder(modules, x0, y0, nombre) {
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      assert.equal(modules[y0 + y][x0 + x], FINDER[y][x] === '1',
        `patrón de búsqueda ${nombre} en (${x0 + x},${y0 + y})`);
    }
  }
}
assertFinder(qr.modules, 0, 0, 'superior izquierda');
assertFinder(qr.modules, qr.size - 7, 0, 'superior derecha');
assertFinder(qr.modules, 0, qr.size - 7, 'inferior izquierda');

// Separadores claros alrededor de los patrones de búsqueda.
for (let i = 0; i < 8; i++) {
  assert.equal(qr.modules[7][i], false, 'separador bajo patrón sup. izq.');
  assert.equal(qr.modules[i][7], false, 'separador a la derecha patrón sup. izq.');
  assert.equal(qr.modules[7][qr.size - 1 - i], false, 'separador bajo patrón sup. der.');
  assert.equal(qr.modules[qr.size - 8][i], false, 'separador sobre patrón inf. izq.');
}

// Patrones de temporización (fila y columna 6 alternan, empezando en oscuro).
for (let i = 8; i < qr.size - 8; i++) {
  assert.equal(qr.modules[6][i], i % 2 === 0, `temporización horizontal ${i}`);
  assert.equal(qr.modules[i][6], i % 2 === 0, `temporización vertical ${i}`);
}

// Módulo oscuro fijo.
assert.equal(qr.modules[qr.size - 8][8], true, 'módulo oscuro fijo');

// Información de formato: nivel M (00), BCH válido y ambas copias iguales.
function formatBits(modules, size) {
  const pos = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  let bits = 0;
  pos.forEach(([x, y], i) => { if (modules[y][x]) bits |= 1 << i; });
  let bits2 = 0;
  for (let i = 0; i < 8; i++) if (modules[8][size - 1 - i]) bits2 |= 1 << i;
  for (let i = 8; i < 15; i++) if (modules[size - 15 + i][8]) bits2 |= 1 << i;
  assert.equal(bits2, bits, 'las dos copias de formato coinciden');
  const unmasked = bits ^ 0x5412;
  const data = unmasked >> 10;
  assert.equal(data >> 3, 0, 'indicador de nivel M = 00');
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  assert.equal((data << 10) | rem, unmasked, 'BCH de formato válido');
}
formatBits(qr.modules, qr.size);

// --- Versión automática según longitud ---
assert.equal(PlantQR.modules('plantapp://planta/p-abc123').version, 2);
assert.equal(PlantQR.modules('https://seniorplaza.github.io/Plantapp/?planta=p-abc123').version, 4);
assert.equal(PlantQR.modules('a'.repeat(213)).version, 10, 'máximo nivel M: 213 bytes');
assert.throws(() => PlantQR.modules('a'.repeat(214)), RangeError, '214 bytes no caben');
assert.throws(() => PlantQR.modules(42), TypeError);

// UTF-8: los acentos y emojis cuentan por bytes, no por caracteres.
assert.equal(PlantQR.modules('áé🌿').version, 1);
assert.equal(PlantQR.modules('ñ'.repeat(8)).version, 2, '8 eñes = 16 bytes -> versión 2');

// --- Determinismo y distinción ---
const otraVez = PlantQR.modules('plantapp://planta/ej-monstera');
assert.deepEqual(otraVez.modules, qr.modules, 'mismo texto -> misma matriz');
const distinto = PlantQR.modules('plantapp://planta/ej-alocasia');
assert.notDeepEqual(distinto.modules, qr.modules, 'texto distinto -> matriz distinta');

// --- toDataURL: PNG válido con las dimensiones pedidas ---
const url = PlantQR.toDataURL('plantapp://planta/ej-monstera', 256);
assert.ok(url.startsWith('data:image/png;base64,'), 'data URL PNG');
const png = Buffer.from(url.split(',')[1], 'base64');
assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'firma PNG');
assert.equal(png.readUInt32BE(16), 256, 'ancho IHDR');
assert.equal(png.readUInt32BE(20), 256, 'alto IHDR');
assert.equal(PlantQR.toDataURL('plantapp://planta/ej-monstera', 256), url, 'PNG determinista');

// --- toCanvas: dibuja fondo y módulos oscuros (canvas simulado) ---
const rects = [];
const fakeCanvas = {
  width: 0,
  height: 0,
  getContext: () => ({
    fillStyle: '',
    fillRect: (x, y, w, h) => rects.push([x, y, w, h]),
  }),
};
PlantQR.toCanvas(fakeCanvas, 'plantapp://planta/ej-monstera', 290);
assert.equal(fakeCanvas.width, 290);
assert.equal(fakeCanvas.height, 290);
const darkCount = qr.modules.flat().filter(Boolean).length;
assert.equal(rects.length, darkCount + 1, 'fondo + un rect por módulo oscuro');
assert.deepEqual(rects[0], [0, 0, 290, 290], 'primero el fondo blanco');

console.log('qrcode tests OK');
