/*
 * qrcode.js — Generador QR local para Plantapp.
 *
 * Implementación escrita desde cero para este proyecto (sin dependencias,
 * sin red y sin código de terceros): codificación en modo byte con texto
 * UTF-8, nivel de corrección de errores M y versión automática (1–10,
 * hasta 213 bytes de texto). Suficiente para identificadores cortos como
 * "plantapp://planta/p-abc123" y para URLs https normales.
 *
 * API (navegador):
 *   PlantQR.toCanvas(canvas, text, size)  -> dibuja en el canvas (size en px,
 *                                            opcional; incluye zona tranquila)
 *   PlantQR.toDataURL(text, size)         -> "data:image/png;base64,..."
 *                                            (PNG generado aquí mismo, sin
 *                                            necesitar un canvas)
 *   PlantQR.modules(text)                 -> { version, size, modules }
 *                                            modules[fila][columna] = true/false
 *                                            (true = módulo oscuro, sin zona
 *                                            tranquila). Útil para pruebas.
 *
 * En Node también funciona: const PlantQR = require('./qrcode.js');
 */
(function (global) {
  'use strict';

  // Nivel M, versiones 1–10: [codewords de corrección por bloque,
  // [[nº de bloques, codewords de datos por bloque], ...]]
  var BLOCK_TABLE_M = [
    null,
    [10, [[1, 16]]],
    [16, [[1, 28]]],
    [26, [[1, 44]]],
    [18, [[2, 32]]],
    [24, [[2, 43]]],
    [16, [[4, 27]]],
    [18, [[4, 31]]],
    [22, [[2, 38], [2, 39]]],
    [22, [[3, 36], [2, 37]]],
    [26, [[4, 43], [1, 44]]]
  ];
  var ALIGNMENT_CENTERS = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30],
    [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
  ];
  var REMAINDER_BITS = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0]; // por versión 1–10
  var MAX_VERSION = 10;

  /* ---------- GF(256) y Reed–Solomon ---------- */
  var GF_EXP = new Array(512);
  var GF_LOG = new Array(256);
  (function initGf() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d; // polinomio primitivo x^8+x^4+x^3+x^2+1
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  // Polinomio generador ∏ (x + α^i), i = 0..degree-1, coef. de mayor a menor.
  function rsGenerator(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsErrorCorrection(data, degree) {
    var gen = rsGenerator(degree);
    var msg = data.concat(new Array(degree).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = msg[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return msg.slice(data.length);
  }

  /* ---------- Codificación de datos ---------- */
  function utf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(text));
    }
    var bytes = [];
    for (var i = 0; i < text.length; i++) {
      var cp = text.codePointAt(i);
      if (cp > 0xffff) i++; // par subrogado ya consumido
      if (cp < 0x80) bytes.push(cp);
      else if (cp < 0x800) bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      else if (cp < 0x10000) {
        bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      }
    }
    return bytes;
  }

  function dataCapacity(version) {
    var groups = BLOCK_TABLE_M[version][1];
    var total = 0;
    for (var i = 0; i < groups.length; i++) total += groups[i][0] * groups[i][1];
    return total;
  }

  function chooseVersion(byteLength) {
    for (var v = 1; v <= MAX_VERSION; v++) {
      var lengthBits = v <= 9 ? 8 : 16; // modo byte
      if (4 + lengthBits + byteLength * 8 <= dataCapacity(v) * 8) return v;
    }
    throw new RangeError('PlantQR: texto demasiado largo para un QR nivel M ' +
      '(máx. 213 bytes UTF-8); recibidos ' + byteLength + ' bytes.');
  }

  // Devuelve la secuencia final de bits (datos entrelazados + corrección).
  function encodeBits(bytes, version) {
    var capacity = dataCapacity(version);
    var bits = [];
    function push(value, length) {
      for (var i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
    }
    push(0x4, 4); // modo byte: 0100
    push(bytes.length, version <= 9 ? 8 : 16);
    bytes.forEach(function (b) { push(b, 8); });
    // Terminador y alineación a byte.
    var terminator = Math.min(4, capacity * 8 - bits.length);
    for (var t = 0; t < terminator; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    // Bytes de relleno alternos 0xEC, 0x11.
    for (var pad = 0xec; bits.length < capacity * 8; pad ^= 0xec ^ 0x11) {
      push(pad, 8);
    }
    var dataCodewords = [];
    for (var i = 0; i < bits.length; i += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[i + k];
      dataCodewords.push(byte);
    }
    // Dividir en bloques, calcular corrección y entrelazar.
    var ecPerBlock = BLOCK_TABLE_M[version][0];
    var blocks = [];
    var offset = 0;
    BLOCK_TABLE_M[version][1].forEach(function (group) {
      for (var n = 0; n < group[0]; n++) {
        var blockData = dataCodewords.slice(offset, offset + group[1]);
        offset += group[1];
        blocks.push({ data: blockData, ec: rsErrorCorrection(blockData, ecPerBlock) });
      }
    });
    var result = [];
    var maxData = Math.max.apply(null, blocks.map(function (b) { return b.data.length; }));
    for (var d = 0; d < maxData; d++) {
      blocks.forEach(function (b) { if (d < b.data.length) result.push(b.data[d]); });
    }
    for (var e = 0; e < ecPerBlock; e++) {
      blocks.forEach(function (b) { result.push(b.ec[e]); });
    }
    var finalBits = [];
    result.forEach(function (b) {
      for (var bit = 7; bit >= 0; bit--) finalBits.push((b >>> bit) & 1);
    });
    for (var r = 0; r < REMAINDER_BITS[version]; r++) finalBits.push(0);
    return finalBits;
  }

  /* ---------- Matriz ---------- */
  function buildMatrix(version, finalBits) {
    var size = 17 + version * 4;
    var modules = [];
    var isFunction = [];
    for (var y = 0; y < size; y++) {
      modules.push(new Array(size).fill(false));
      isFunction.push(new Array(size).fill(false));
    }
    function setFunction(x, y, dark) {
      if (x >= 0 && x < size && y >= 0 && y < size) {
        modules[y][x] = !!dark;
        isFunction[y][x] = true;
      }
    }
    // Patrones de temporización.
    for (var i = 0; i < size; i++) {
      setFunction(6, i, i % 2 === 0);
      setFunction(i, 6, i % 2 === 0);
    }
    // Patrones de búsqueda (con separador) en tres esquinas.
    function finder(cx, cy) {
      // -4..4: el anillo a distancia 4 es el separador claro (se recorta
      // en los bordes de la matriz); sin él faltarían módulos de función.
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunction(cx + dx, cy + dy, dist !== 2 && dist !== 4);
        }
      }
    }
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    // Patrones de alineación.
    var centers = ALIGNMENT_CENTERS[version];
    centers.forEach(function (cy) {
      centers.forEach(function (cx) {
        var overlapsFinder =
          (cx === centers[0] && cy === centers[0]) ||
          (cx === centers[0] && cy === centers[centers.length - 1]) ||
          (cx === centers[centers.length - 1] && cy === centers[0]);
        if (overlapsFinder) return;
        for (var dy = -2; dy <= 2; dy++) {
          for (var dx = -2; dx <= 2; dx++) {
            setFunction(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      });
    });
    // Reservar zonas de información de formato (se rellenan tras la máscara).
    for (var f = 0; f <= 5; f++) { setFunction(8, f, false); setFunction(f, 8, false); }
    setFunction(8, 7, false); setFunction(8, 8, false); setFunction(7, 8, false);
    for (var g = 0; g < 8; g++) setFunction(size - 1 - g, 8, false);
    for (var h = 0; h < 7; h++) setFunction(8, size - 1 - h, false);
    setFunction(8, size - 8, true); // módulo oscuro fijo
    // Información de versión (versión >= 7).
    if (version >= 7) {
      var rem = version;
      for (var vi = 0; vi < 12; vi++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      var versionBits = (version << 12) | rem;
      for (var vb = 0; vb < 18; vb++) {
        var bit = ((versionBits >>> vb) & 1) !== 0;
        setFunction(size - 11 + (vb % 3), Math.floor(vb / 3), bit);
        setFunction(Math.floor(vb / 3), size - 11 + (vb % 3), bit);
      }
    }
    // Colocar los bits de datos en zigzag desde la esquina inferior derecha.
    var bitIndex = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5; // saltar la columna de temporización
      for (var vert = 0; vert < size; vert++) {
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          var upward = ((right + 1) & 2) === 0;
          var y = upward ? size - 1 - vert : vert;
          if (!isFunction[y][x] && bitIndex < finalBits.length) {
            modules[y][x] = finalBits[bitIndex++] === 1;
          }
        }
      }
    }
    return { size: size, modules: modules, isFunction: isFunction };
  }

  function maskBit(mask, x, y) {
    switch (mask) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMask(matrix, mask) {
    var size = matrix.size;
    var out = matrix.modules.map(function (row) { return row.slice(); });
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        if (!matrix.isFunction[y][x] && maskBit(mask, x, y)) out[y][x] = !out[y][x];
      }
    }
    return out;
  }

  function drawFormatBits(modules, size, mask) {
    var data = mask; // nivel M = 00, seguido de los 3 bits de máscara
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var bits = ((data << 10) | rem) ^ 0x5412;
    function bit(n) { return ((bits >>> n) & 1) !== 0; }
    for (var a = 0; a <= 5; a++) modules[a][8] = bit(a);
    modules[7][8] = bit(6);
    modules[8][8] = bit(7);
    modules[8][7] = bit(8);
    for (var b = 9; b < 15; b++) modules[8][14 - b] = bit(b);
    for (var c = 0; c < 8; c++) modules[8][size - 1 - c] = bit(c);
    for (var d = 8; d < 15; d++) modules[size - 15 + d][8] = bit(d);
    modules[size - 8][8] = true; // módulo oscuro
  }

  // Penalización estándar (reglas 1–4) para elegir la mejor máscara.
  function penaltyScore(modules, size) {
    var score = 0;
    var x, y, run, color;
    // Regla 1: rachas de >= 5 módulos iguales en filas y columnas.
    for (y = 0; y < size; y++) {
      run = 1; color = modules[y][0];
      for (x = 1; x < size; x++) {
        if (modules[y][x] === color) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; color = modules[y][x]; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (x = 0; x < size; x++) {
      run = 1; color = modules[0][x];
      for (y = 1; y < size; y++) {
        if (modules[y][x] === color) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; color = modules[y][x]; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // Regla 2: bloques 2x2 del mismo color.
    for (y = 0; y < size - 1; y++) {
      for (x = 0; x < size - 1; x++) {
        var c = modules[y][x];
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
          score += 3;
        }
      }
    }
    // Regla 3: patrón tipo búsqueda con 4 módulos claros antes o después.
    var patternA = [true, false, true, true, true, false, true, false, false, false, false];
    var patternB = [false, false, false, false, true, false, true, true, true, false, true];
    function matches(get, start) {
      var okA = true, okB = true;
      for (var k = 0; k < 11; k++) {
        if (get(start + k) !== patternA[k]) okA = false;
        if (get(start + k) !== patternB[k]) okB = false;
      }
      return okA || okB;
    }
    for (y = 0; y < size; y++) {
      for (x = 0; x + 11 <= size; x++) {
        if (matches(function (i) { return modules[y][i]; }, x)) score += 40;
      }
    }
    for (x = 0; x < size; x++) {
      for (y = 0; y + 11 <= size; y++) {
        if (matches(function (i) { return modules[i][x]; }, y)) score += 40;
      }
    }
    // Regla 4: proporción de módulos oscuros cercana al 50 %.
    var dark = 0;
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) if (modules[y][x]) dark++;
    }
    var total = size * size;
    var k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    if (k > 0) score += k * 10;
    return score;
  }

  function createModules(text) {
    if (typeof text !== 'string') {
      throw new TypeError('PlantQR: el texto debe ser una cadena.');
    }
    var bytes = utf8Bytes(text);
    var version = chooseVersion(bytes.length);
    var matrix = buildMatrix(version, encodeBits(bytes, version));
    var best = null;
    var bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var candidate = applyMask(matrix, mask);
      drawFormatBits(candidate, matrix.size, mask);
      var score = penaltyScore(candidate, matrix.size);
      if (score < bestScore) { bestScore = score; best = candidate; }
    }
    return { version: version, size: matrix.size, modules: best };
  }

  /* ---------- Salida: canvas ---------- */
  var QUIET_ZONE = 4;

  function toCanvas(canvas, text, size) {
    var qr = createModules(text);
    var px = size || canvas.width || 256;
    canvas.width = px;
    canvas.height = px;
    var ctx = canvas.getContext('2d');
    var cell = px / (qr.size + QUIET_ZONE * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#000000';
    for (var y = 0; y < qr.size; y++) {
      for (var x = 0; x < qr.size; x++) {
        if (!qr.modules[y][x]) continue;
        var x0 = Math.round((x + QUIET_ZONE) * cell);
        var y0 = Math.round((y + QUIET_ZONE) * cell);
        var x1 = Math.round((x + QUIET_ZONE + 1) * cell);
        var y1 = Math.round((y + QUIET_ZONE + 1) * cell);
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
    return canvas;
  }

  /* ---------- Salida: PNG data URL (sin canvas) ---------- */
  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        CRC_TABLE.push(c >>> 0);
      }
    }
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function adler32(bytes) {
    var a = 1, b = 0;
    for (var i = 0; i < bytes.length; i++) {
      a = (a + bytes[i]) % 65521;
      b = (b + a) % 65521;
    }
    return ((b << 16) | a) >>> 0;
  }

  function pngChunk(type, data) {
    var out = [];
    var length = data.length;
    out.push((length >>> 24) & 255, (length >>> 16) & 255, (length >>> 8) & 255, length & 255);
    var typeAndData = [];
    for (var i = 0; i < 4; i++) typeAndData.push(type.charCodeAt(i));
    typeAndData = typeAndData.concat(data);
    var crc = crc32(typeAndData);
    return out.concat(typeAndData,
      [(crc >>> 24) & 255, (crc >>> 16) & 255, (crc >>> 8) & 255, crc & 255]);
  }

  function toPngBytes(qr, px) {
    // Píxeles en escala de grises de 8 bits, con byte de filtro 0 por fila.
    var raw = [];
    var totalModules = qr.size + QUIET_ZONE * 2;
    for (var y = 0; y < px; y++) {
      raw.push(0);
      var moduleY = Math.floor(y * totalModules / px) - QUIET_ZONE;
      for (var x = 0; x < px; x++) {
        var moduleX = Math.floor(x * totalModules / px) - QUIET_ZONE;
        var dark = moduleX >= 0 && moduleX < qr.size &&
          moduleY >= 0 && moduleY < qr.size && qr.modules[moduleY][moduleX];
        raw.push(dark ? 0 : 255);
      }
    }
    // Flujo zlib con bloques DEFLATE almacenados (sin compresión).
    var idat = [0x78, 0x01];
    for (var offset = 0; offset < raw.length; offset += 65535) {
      var block = raw.slice(offset, offset + 65535);
      var isLast = offset + block.length >= raw.length;
      idat.push(isLast ? 1 : 0,
        block.length & 255, (block.length >>> 8) & 255,
        (~block.length) & 255, ((~block.length) >>> 8) & 255);
      idat = idat.concat(block);
    }
    var adler = adler32(raw);
    idat.push((adler >>> 24) & 255, (adler >>> 16) & 255, (adler >>> 8) & 255, adler & 255);

    var ihdr = [
      (px >>> 24) & 255, (px >>> 16) & 255, (px >>> 8) & 255, px & 255,
      (px >>> 24) & 255, (px >>> 16) & 255, (px >>> 8) & 255, px & 255,
      8, 0, 0, 0, 0 // 8 bits, escala de grises, sin entrelazado
    ];
    return [137, 80, 78, 71, 13, 10, 26, 10]
      .concat(pngChunk('IHDR', ihdr))
      .concat(pngChunk('IDAT', idat))
      .concat(pngChunk('IEND', []));
  }

  function base64(bytes) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var out = '';
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i];
      var b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      var c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      out += chars[a >>> 2];
      out += chars[((a & 3) << 4) | (b >>> 4)];
      out += i + 1 < bytes.length ? chars[((b & 15) << 2) | (c >>> 6)] : '=';
      out += i + 2 < bytes.length ? chars[c & 63] : '=';
    }
    return out;
  }

  function toDataURL(text, size) {
    var px = Math.max(1, Math.floor(size || 256));
    return 'data:image/png;base64,' + base64(toPngBytes(createModules(text), px));
  }

  var PlantQR = {
    toCanvas: toCanvas,
    toDataURL: toDataURL,
    modules: createModules
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlantQR;
  }
  global.PlantQR = PlantQR;
})(typeof window !== 'undefined' ? window : globalThis);
