# ADR-001: um arquivo HTML montado a partir de módulos

**Status:** Aceito (revisado na Fase 0, 2026-11-26)
**Data:** 2026-11-26
**Decide:** Raphael Magalhães

**Decisão:** desenvolver em vários arquivos em `src/` como scripts clássicos, carregados por `dev.html`, e gerar o
arquivo único `index.html` com `tools/montar.py`, que embute todo o CSS e JS.

## Contexto

O brief exige um único HTML que abra por `file://`, sem build para quem usa. Mas o app terá milhares de linhas
(dithering, `fvar`, SVG, vídeo, ZIP, automação). Num arquivo só, o Claude do VS Code edita com mais risco e o
histórico do git fica ilegível. ES modules (`import`) **não carregam por `file://`** no Chrome (bloqueio de CORS),
então o caminho do Grão (módulos ES + Live Server) não serve aqui.

## Opções consideradas

### A. Escrever direto num arquivo só

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Baixa no começo, alta depois |
| Velocidade de iteração | Cai com o tamanho |
| Familiaridade do autor | Alta (estilo p5.js) |

**Prós:** zero ferramenta; o que se edita é o que se entrega.
**Contras:** arquivo de 5–10 mil linhas; diffs enormes; edições do agente erram mais.

### B. Scripts clássicos em `src/` + montador (escolhida)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Média (um script Python de ~40 linhas) |
| Velocidade de iteração | Alta: `dev.html` abre por `file://` sem montar |
| Familiaridade do autor | Alta |

**Prós:** um módulo por responsabilidade; `dev.html` funciona sem servidor; entrega continua sendo 1 arquivo.
**Contras:** sem `import`: cada arquivo pendura o que exporta em `window.SINAL`; a ordem dos `<script>` importa;
é preciso lembrar de montar antes de publicar.

### C. ES modules + bundler (esbuild, Vite)

**Contras:** exige npm/build — contraria o espírito do brief e o costume dos outros projetos.

## Consequências

- **Fica mais fácil:** revisar diffs, testar módulos puros (dithering, ZIP, esquema) no Node.
- **Fica mais difícil:** esquecer de montar → teste confere que `index.html` tem a mesma `VERSION` de `config.js`.
- **A revisitar:** se o montador começar a crescer (minificar, etc.), reconsiderar.

## Revisão na Fase 0 (26/11/2026)

A Fase 0 confirmou a opção B. Nada nos 4 pilares pede ES modules ou build:

- **Ordem dos scripts** (fixa no `dev.html`): `config → util → core → font → render (registro antes dos estágios) →
  sources → io → tube → app → ui → main`. Detalhe em `docs/05-estrutura.md`, seção a.
- **Padrão de cada arquivo:** `(function (S) { … S.nome = {…}; })(window.SINAL = window.SINAL || {});`. Arquivos que
  só registram estágios chamam `S.registry.add(...)` e não exportam nada.
- **Testes no Node** carregam os arquivos de lógica com `vm` e um `window` falso, sem precisar de ES modules.
- **Fonte embutida (OFL), se houver:** fica em `assets/` e o montador a embute em base64. O `dev.html` usa o mesmo
  arquivo por um `<script>` gerado (`assets/fonte-embutida.js`), porque `fetch` não funciona por `file://`.
- **Protótipos de medição** ficam em `tests/prototipos/` e não entram no app.

## Próximos passos

- [x] Fase 0: confirmar a ordem dos scripts e o padrão `window.SINAL.<modulo>`.
- [ ] 0.2: teste L1, que compara `VERSION` de `src/config.js` com a do `index.html`.
- [ ] 0.2: teste L2, que procura referências de rede, `eval` e `new Function` em `src/` e no `index.html`.
