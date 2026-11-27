// Protótipo descartável (pedido #001, Fase 0): mede se um leitor próprio de `fvar` é simples e rápido.
// Lê TTF/OTF e WOFF 1 (WOFF 2 fica de fora: precisa de Brotli, ver ADR-004).
// Uso: node tests/prototipos/ler-fvar.mjs C:/Windows/Fonts/bahnschrift.ttf
// Não é código do app: no app o leitor vira src/font/sfnt.js (script clássico, sem Node).
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const tag = (dv, o) => String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3));
const fixed = (dv, o) => dv.getInt32(o) / 65536;

// Devolve { tag: DataView } com as tabelas já descomprimidas.
function tables(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const sig = tag(dv, 0);
  const out = {};
  if (sig === 'wOFF') {
    const n = dv.getUint16(12);
    for (let i = 0; i < n; i++) {
      const e = 44 + i * 20;
      const t = tag(dv, e), off = dv.getUint32(e + 4), comp = dv.getUint32(e + 8), orig = dv.getUint32(e + 12);
      let data = buf.subarray(off, off + comp);
      if (comp < orig) data = inflateSync(data);           // no navegador: DecompressionStream('deflate')
      out[t] = new DataView(data.buffer, data.byteOffset, data.byteLength);
    }
    return out;
  }
  if (sig === 'wOF2') throw new Error('WOFF2: precisa de Brotli (ver ADR-004)');
  const n = dv.getUint16(4);
  for (let i = 0; i < n; i++) {
    const e = 12 + i * 16;
    out[tag(dv, e)] = new DataView(buf.buffer, buf.byteOffset + dv.getUint32(e + 8), dv.getUint32(e + 12));
  }
  return out;
}

// Tabela `name`: prefere Windows/Unicode (UTF-16BE), inglês dos EUA.
function names(dv) {
  if (!dv) return {};
  const count = dv.getUint16(2), strOff = dv.getUint16(4), out = {};
  for (let i = 0; i < count; i++) {
    const r = 6 + i * 12;
    const plat = dv.getUint16(r), lang = dv.getUint16(r + 4), id = dv.getUint16(r + 6);
    const len = dv.getUint16(r + 8), off = dv.getUint16(r + 10);
    if (plat !== 3 && plat !== 0) continue;
    if (plat === 3 && lang !== 0x409 && out[id]) continue;
    let s = '';
    for (let j = 0; j < len; j += 2) s += String.fromCharCode(dv.getUint16(strOff + off + j));
    out[id] = s;
  }
  return out;
}

function fvar(dv, nm) {
  if (!dv) return null;
  const axesOff = dv.getUint16(4), axisCount = dv.getUint16(8), axisSize = dv.getUint16(10);
  const instCount = dv.getUint16(12), instSize = dv.getUint16(14);
  const axes = [];
  for (let i = 0; i < axisCount; i++) {
    const o = axesOff + i * axisSize;
    axes.push({
      tag: tag(dv, o), min: fixed(dv, o + 4), def: fixed(dv, o + 8), max: fixed(dv, o + 12),
      hidden: (dv.getUint16(o + 16) & 1) === 1, name: nm[dv.getUint16(o + 18)] || '?',
    });
  }
  const instances = [];
  const instStart = axesOff + axisCount * axisSize;
  for (let i = 0; i < instCount; i++) {
    const o = instStart + i * instSize;
    const coords = {};
    axes.forEach((a, k) => { coords[a.tag] = fixed(dv, o + 4 + k * 4); });
    instances.push({ name: nm[dv.getUint16(o)] || '?', coords });
  }
  return { axes, instances };
}

// STAT: só a lista de eixos de design (nomes que a fonte quer mostrar).
function stat(dv, nm) {
  if (!dv) return null;
  const size = dv.getUint16(4), count = dv.getUint16(6), off = dv.getUint32(8);
  const axes = [];
  for (let i = 0; i < count; i++) {
    const o = off + i * size;
    axes.push({ tag: tag(dv, o), name: nm[dv.getUint16(o + 4)] || '?' });
  }
  return axes;
}

const file = process.argv[2];
if (!file) { console.log('Uso: node tests/prototipos/ler-fvar.mjs arquivo.ttf'); process.exit(1); }
const t0 = performance.now();
const buf = new Uint8Array(readFileSync(file));
const tb = tables(buf);
const nm = names(tb.name);
const fv = fvar(tb.fvar, nm);
const st = stat(tb.STAT, nm);
const ms = (performance.now() - t0).toFixed(2);

console.log(`Arquivo: ${file} (${(buf.length / 1024).toFixed(0)} KB) — lido em ${ms} ms`);
console.log(`Família: ${nm[16] || nm[1]} · Tabelas: ${Object.keys(tb).sort().join(' ')}`);
console.log(`Contornos: ${tb.glyf ? 'glyf (TrueType)' : tb.CFF2 ? 'CFF2' : tb.CFF ? 'CFF' : '?'} · variação dos contornos: ${tb.gvar ? 'gvar' : tb.CFF2 ? 'CFF2' : 'nenhuma'} · larguras variáveis: ${tb.HVAR ? 'HVAR' : 'não (usar fantasmas do gvar)'}`);
if (!fv) { console.log('Sem fvar: fonte estática.'); process.exit(0); }
console.log('\nEixos (fvar):');
for (const a of fv.axes) console.log(`  ${a.tag}  ${a.name.padEnd(12)} ${a.min} … ${a.def} … ${a.max}${a.hidden ? '  (oculto)' : ''}`);
console.log(`\nInstâncias nomeadas (${fv.instances.length}):`);
for (const i of fv.instances) console.log(`  ${i.name.padEnd(22)} ${JSON.stringify(i.coords)}`);
if (st) console.log('\nEixos (STAT): ' + st.map(a => `${a.tag}=${a.name}`).join(', '));
