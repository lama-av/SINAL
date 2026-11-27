# ADR-001: um arquivo HTML montado a partir de módulos

**Status:** Proposto (revisar na Fase 0)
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

## Próximos passos

- [ ] Fase 0: confirmar a ordem dos scripts e o padrão `window.SINAL.<modulo>`.
- [ ] Teste que compara `VERSION` de `src/config.js` com a do `index.html`.
