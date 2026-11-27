// Testes de lógica do SINAL (doc 06, seção 1). Rodam no Node, sem navegador.
// Uso: node tests/logic_test.mjs   (ou o Node do VS Code, ver CLAUDE.md)
// Carrega os arquivos de src/ na ordem do dev.html, menos os que precisam de tela (DOM_FILES), num contexto `vm`
// com um `window` falso. Cada teste leva o número do doc 06 (L1, L2…).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

// Arquivos que tocam no DOM/canvas (🖥 no doc 05): não rodam no Node.
const DOM_FILES = new Set([
  'src/core/store.js', 'src/render/sample.js', 'src/render/canvas2d.js', 'src/sources/demo.js',
  'src/sources/image.js', 'src/sources/video.js', 'src/sources/camera.js', 'src/io/files-dom.js',
  'src/io/png-export.js', 'src/app.js', 'src/main.js'
]);
const isDom = (p) => DOM_FILES.has(p) || p.startsWith('src/ui/') || p.startsWith('src/render/modules/');

function scriptsFromDev() {
  const html = read('dev.html');
  return [...html.matchAll(/<script\s+src="([^"]+)"\s*>\s*<\/script>/g)].map((m) => m[1]);
}

const ctx = { console, performance, Math, Date, JSON, Object, Array, Map, Set, Float32Array, Float64Array,
  Uint8Array, Uint16Array, Int32Array, Uint32Array, Uint8ClampedArray, Error, TypeError, RangeError };
ctx.window = ctx;
vm.createContext(ctx);
for (const p of scriptsFromDev()) {
  if (isDom(p)) continue;
  vm.runInContext(read(p), ctx, { filename: p });
}
const S = ctx.SINAL;

// ---- mini-harness ----
let pass = 0, fail = 0;
const failures = [];
function test(name, fn) {
  try { fn(); pass++; console.log('  ok   ' + name); }
  catch (e) { fail++; failures.push(name); console.log('  FALHA ' + name + '\n         ' + (e && e.message)); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'esperado verdadeiro'); }
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ` esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); }
function near(a, b, tol, msg) { if (Math.abs(a - b) > (tol || 1e-6)) throw new Error((msg || '') + ` esperado ≈${b}, veio ${a}`); }
function throws(fn, msg) { let ok = false; try { fn(); } catch (e) { ok = true; } if (!ok) throw new Error(msg || 'esperava erro'); }
const has = (mod) => !!(S && S[mod]);
const T = { test, assert, eq, near, throws, has, S, read, ROOT };

console.log('SINAL — testes de lógica');

// ---------------------------------------------------------------- L1 Versão
test('L1 VERSION de src/config.js = a do index.html montado', () => {
  assert(existsSync(join(ROOT, 'index.html')), 'index.html não existe: rode python tools/montar.py');
  const m = read('index.html').match(/VERSION:\s*'([^']+)'/);
  assert(m, 'VERSION não encontrada no index.html');
  eq(m[1], S.config.VERSION, 'index.html desatualizado (rode o montador):');
});

// ---------------------------------------------------------------- L2 Sem rede
test('L2 nenhuma referência de rede, eval ou new Function em src/ e no index.html', () => {
  const ALLOWED = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xlink'];   // nomes de espaço XML, não carregam nada
  const bad = /https?:\/\/|\/\/cdn|fetch\(|XMLHttpRequest|WebSocket|eval\(|new Function/;
  const files = [];
  (function walk(d) {
    for (const f of readdirSync(join(ROOT, d))) {
      const p = d + '/' + f;
      if (statSync(join(ROOT, p)).isDirectory()) walk(p); else if (/\.(js|css|html)$/.test(f)) files.push(p);
    }
  })('src');
  files.push('dev.html');
  if (existsSync(join(ROOT, 'index.html'))) files.push('index.html');
  for (const p of files) {
    read(p).split('\n').forEach((line, i) => {
      let l = line;
      for (const a of ALLOWED) l = l.split(a).join('');
      if (bad.test(l)) throw new Error(`${p}:${i + 1}: ${line.trim().slice(0, 100)}`);
    });
  }
});

// ---------------------------------------------------------------- L3 PRNG
test('L3 PRNG: mesma semente → mesma sequência; hash estável e bem distribuído', () => {
  const a = S.prng.create(1987), b = S.prng.create(1987), c = S.prng.create(1988);
  const sa = [], sb = [], sc = [];
  for (let i = 0; i < 100; i++) { sa.push(a.next()); sb.push(b.next()); sc.push(c.next()); }
  eq(JSON.stringify(sa), JSON.stringify(sb), 'sequências diferentes com a mesma semente');
  assert(JSON.stringify(sa) !== JSON.stringify(sc), 'sementes diferentes deram a mesma sequência');
  assert(sa.every((x) => x >= 0 && x < 1), 'fora de 0…1');
  eq(S.prng.hash(1, 2, 3, 4), S.prng.hash(1, 2, 3, 4));
  assert(S.prng.hash(1, 2, 3, 4) !== S.prng.hash(1, 2, 3, 5), 'hash não muda com o argumento');
  let sum = 0; const N = 20000;
  for (let i = 0; i < N; i++) sum += S.prng.hash01(42, i % 200, Math.floor(i / 200));
  near(sum / N, 0.5, 0.01, 'média do hash');
});

// ---------------------------------------------------------------- L4 Easings
test('L4 easings: f(0)=0 e f(1)=1; elástica passa de 1 e volta', () => {
  for (const n of S.ease.names) { near(S.ease.fns[n](0), 0, 1e-9, n + '(0)'); near(S.ease.fns[n](1), 1, 1e-9, n + '(1)'); }
  let over = false;
  for (let t = 0; t <= 1; t += 0.01) if (S.ease.fns.elastic(t) > 1) over = true;
  assert(over, 'elástica nunca passou de 1');
});

// Testes dos pedidos seguintes ficam em tests/logic/*.mjs e são carregados aqui se existirem.
const extra = existsSync(join(ROOT, 'tests/logic')) ? readdirSync(join(ROOT, 'tests/logic')).filter((f) => f.endsWith('.mjs')).sort() : [];
for (const f of extra) {
  const mod = await import('./logic/' + f);
  mod.default(T);
}

console.log(`\n${pass} passaram, ${fail} falharam`);
if (fail) { console.log('Falhas: ' + failures.join(', ')); process.exit(1); }
