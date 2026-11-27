# 05 · Estrutura (Fase 0)

**O SINAL é uma função pura `quadro = compor(projeto, t)` cercada de entrada e saída. O projeto salvo só guarda
definições (valores fixos ou fontes de movimento); a cada quadro, o relógio resolve tudo num "estado do quadro"
congelado, a cadeia de estágios transforma a fonte numa lista de desenho (uma linha por módulo), e essa mesma lista
vira canvas, PNG, SVG, vídeo, ZIP ou janela do tubo. Estágios (fontes, dithering, módulos) entram por um registro
com parâmetros declarados, e é dessa declaração que nascem a interface, o JSON, o Sortear e a automação.**

Status: **aprovado no chat em 26/11/2026** (pedido #001), com as respostas incorporadas (ver
[Decisões do chat](#decisões-do-chat-2611)). Decisões grandes estão nos ADRs 001 a 005.

Sumário: [a. Módulos](#a-módulos-do-código) · [b. Projeto JSON](#b-modelo-de-dados-do-projeto) ·
[c. Render por quadro](#c-fluxo-de-renderização-por-quadro) · [d. Relógio](#d-relógio-e-pistas) ·
[e. Vídeo e SVG](#e-exportação-de-vídeo-e-de-svg) · [f. Riscos](#f-riscos-e-limites-do-navegador) ·
[g. Testes](#g-testes) · [h. Os 4 pilares](#h-os-4-pilares) · [i. Roteiro](#i-mudanças-no-roteiro) ·
[Decisões do chat](#decisões-do-chat-2611)

---

## a. Módulos do código

**Cerca de 45 arquivos pequenos em `src/`, scripts clássicos (ADR-001), cada um pendurado em
`window.SINAL.<nome>`. Três camadas que não se misturam: `core` + `render` + `font` + `io` são lógica sem tela
(rodam no Node para teste, exceto onde marcado 🖥); `ui` só fala com `app`; `app` é a ponte.**

Regra de dependência (de cima para baixo; nunca o contrário):

```text
config → util → core → font → render (registro antes dos estágios) → sources → io → tube → app → ui → main
```

| Arquivo | Exporta (`SINAL.…`) | Responsabilidade |
| --- | --- | --- |
| `config.js` | `config` | `VERSION`, limites globais (400×400, 16 níveis, 4096 px…), padrões |
| `util/prng.js` | `prng` | PRNG semeado (sfc32) e ruído por hash `hash(semente, i, j, k)`; nada usa `Math.random` |
| `util/ease.js` | `ease` | linear, suave, cúbico in/out, elástico (funções puras 0–1) |
| `util/noise.js` | `noise` | ruído suave 1D/2D semeado (value noise), para parâmetros vivos e textura |
| `util/lru.js` | `lru` | cache com limite de itens e de bytes |
| `core/registry.js` | `registry` | registro de estágios: `add(entrada)`, `get(tipo, id)`, `list(tipo)` (ADR-003) |
| `core/params.js` | `params` | declaração de parâmetro, validação, `clamp`, caminho (`"grid.cols"`) |
| `core/live.js` | `live` | parâmetro vivo: avalia `valor \| LFO \| ruído \| rampa \| sequência \| pista \| mod` em `t` (ADR-002) |
| `core/clock.js` | `clock` | relógio único: tempo real ou passo fixo 1/fps, play/pausa/arrastar, BPM |
| `core/resolve.js` | `resolve` | `resolve(projeto, t, entradas) → estadoDoQuadro` (congelado, nunca grava no projeto) |
| `core/project.js` | `project` | esquema 1: padrão, validar, migrar, ler/gravar JSON, predefinições parciais |
| `core/history.js` | `history` | desfazer/refazer com gesto contínuo agrupado; limite de 100 passos |
| `core/store.js` 🖥 | `store` | `localStorage` com `try/catch`: tema e autosave; avisa se bloqueado |
| `core/mutate.js` | `mutate` | Sortear dentro dos limites + pilha para voltar (50) |
| `font/sfnt.js` | `sfnt` | tabelas de TTF/OTF/WOFF (WOFF2 é recusada com mensagem): `fvar`, `avar`, `STAT`, `name`, `cmap`, `hmtx`, `HVAR`, `glyf`, `gvar`, `GPOS` (kern) (ADR-004) |
| `font/outline.js` | `outline` | contorno do glifo nas coordenadas dos eixos (gvar aplicado) → caminho em coordenadas da fonte |
| `font/layout.js` | `textLayout` | linhas → glifos posicionados (avanço, kerning, entrelinha, ajuste e centro automáticos) |
| `render/sample.js` 🖥 | `sample` | canvas pequeno reutilizado; desenha a fonte em `cols×linhas` e devolve `Float32Array` de tons |
| `render/adjust.js` | `adjust` | brilho, contraste, gama, viés, inverter (sobre o `Float32Array`) |
| `render/signal.js` | `signal` | estágio Sinal: piso + prender contorno (ver [Decisões do chat](#decisões-do-chat-2611)) |
| `render/mask.js` | `mask` | máscara de estrutura na resolução da grade; recortar na borda sim/não |
| `render/dither/threshold.js` | — (registra) | Limiar |
| `render/dither/ordered.js` | — | Bayer 2/4/8 e blue noise (void-and-cluster gerado no carregamento, semente fixa) |
| `render/dither/diffusion.js` | — | um núcleo de difusão + tabela de kernels (FS, Atkinson, JJN, Stucki, Sierra); serpentina |
| `render/dither/halftone.js` | — | Meio-tom: tom vira escala, sem binarizar |
| `render/post.js` | `post` | fusão de áreas fortes (2×2, 3×3, 4×4) e troca aleatória estável (por tempo, tecla Q ou "Trocar agora") |
| `render/layout.js` | `gridLayout` | geometria: regular/hexagonal, dispersão (fixa por célula), animação de pixel → lista de desenho |
| `render/modules/*.js` | — (registram) | `square`, `dot`, `triad`, `scan`, `cross`, `glyph`, `upload` |
| `render/drawlist.js` | `drawlist` | a lista de desenho: arrays tipados `x, y, w, h, rot, nivel, escala` |
| `render/canvas2d.js` 🖥 | `canvas2d` | lista de desenho → canvas (fundo, módulos em lote, mesclagem, tinta, prévia de tubo) (ADR-005) |
| `render/pipeline.js` | `pipeline` | encadeia os estágios, guarda o cache de cada um; `renderFrame(estado, alvo)` |
| `sources/demo.js` | — (registra) | demo inicial: degradê + "PICO" na fonte embutida |
| `sources/image.js` 🖥 | — | imagem (PNG, JPEG, WebP, SVG sanitizado) |
| `sources/video.js` 🖥 | — | vídeo em loop, preso ao relógio |
| `sources/camera.js` 🖥 | — | webcam + microfone; para as faixas ao trocar/fechar |
| `sources/text.js` | — | texto em fonte variável (usa `font/*`) |
| `sources/pixelmap.js` | — | mapa de pixel 3–64 × 3–64 |
| `sources/feedback.js` | — | feedback de vídeo (0.7, desligado por padrão; ver pilar 2) |
| `io/files.js` 🖥 | `files` | entrada de arquivos: tipo pelo conteúdo (bytes mágicos), limites de tamanho, object URLs revogados |
| `io/svg-sanitize.js` | `svgSanitize` | remove script, eventos, `href` externos, `foreignObject`; limita nós e tamanho |
| `io/svg-export.js` | `svgExport` | lista de desenho → texto SVG |
| `io/png-export.js` 🖥 | `pngExport` | render em canvas do tamanho final → `toBlob` |
| `io/zip.js` | `zip` | ZIP "stored" + CRC32, gravado aos pedaços (sequência PNG) |
| `io/video-export.js` 🖥 | `videoExport` | detecção de codec e gravação com `MediaRecorder` (tempo real). WebCodecs fica para a 1.1 |
| `io/pixelmap-io.js` | `pixelmapIO` | mapa de pixel ↔ JSON / SVG |
| `tube/tube.js` 🖥 | `tube` | janela do tubo (aberta pelo editor, sem BroadcastChannel; ver f) |
| `app.js` 🖥 | `app` | dono do projeto, do histórico e do loop `requestAnimationFrame`; recebe ações da UI |
| `ui/*.js` 🖥 | `ui` | casca, painéis gerados pelos parâmetros declarados, timeline, editor de mapa, tema |
| `main.js` 🖥 | — | inicia tudo na ordem certa |

Regras de convivência:

- **A UI não conhece o render, o render não conhece a UI.** A UI só chama `app.dispatch({tipo, caminho, valor})`
  e lê `app.getState()`. O render recebe um estado do quadro e um alvo (canvas ou gravador de SVG).
- **Nada da UI insere texto do usuário como HTML:** só `textContent` e criação de nós.
- Cada arquivo começa por `(function (S) { … S.nome = {…}; })(window.SINAL = window.SINAL || {});`.
- Os testes no Node carregam os arquivos sem 🖥 com `vm` e um `window` falso (ver
  [06-lista-de-testes.md](06-lista-de-testes.md)).

---

## b. Modelo de dados do projeto

**Um JSON com `schema: 1`, pequeno, legível e validado campo a campo. Guarda configurações, mapas de pixel e
definições de movimento; nunca mídias, nunca o valor de um quadro. Qualquer número declarado `live` aceita um número
ou um objeto de movimento (formato no [pilar 2](#pilar-2--controles-generativos)).**

```json
{
  "schema": 1,
  "app": "SINAL 0.2.0",
  "seed": 1987,
  "frame": { "aspect": "source", "exportSize": 2160, "zoom": 1 },
  "source": { "type": "demo", "params": {} },
  "text": {
    "lines": ["PICO"], "font": "builtin:sixtyfour",
    "axes": { "wght": 400, "BLED": { "src": "lfo", "shape": "sine", "center": 50, "amp": 50, "period": 4 } },
    "size": 1, "leading": 1.1, "tracking": 0, "fit": true
  },
  "pixelmap": { "cols": 5, "rows": 5, "cells": "1111110001100011000111111" },
  "mask": null,
  "grid": { "cols": 120, "rows": "auto", "kind": "square", "scatter": 0 },
  "image": { "brightness": 0, "contrast": 0, "gamma": 1, "bias": 0, "invert": false },
  "signal": { "value": 100, "floor": 0.5, "keepEdge": true, "edgeWidth": 1 },
  "dither": { "algo": "threshold", "params": {} },
  "modules": {
    "size": 1, "spacing": 0, "overlapX": 0, "overlapY": 0, "scaleMin": 1, "scaleMax": 1,
    "levels": [
      { "module": "none" },
      { "module": "square", "params": {}, "color": null }
    ],
    "merge": { "on": false, "threshold": 0.9, "block": 2 },
    "swap": { "on": false, "amount": 0.1, "reach": 1, "hold": 0.5, "trigger": "time" }
  },
  "ink": { "base": "screen", "oneInk": true, "ink": "#39ff6a", "blend": "normal",
           "background": { "kind": "flat", "color": "#000000" }, "crtPreview": false },
  "pixelAnim": { "on": false },
  "timeline": { "duration": 4, "bpm": 120, "speed": 1, "loop": true },
  "assets": { "modules": [], "fonts": [], "masks": [] }
}
```

Limites (o validador aplica todos; fora do limite → corrige para o mais próximo e avisa; tipo errado → recusa o
arquivo e mantém o projeto atual):

| Campo | Tipo | Limite |
| --- | --- | --- |
| `schema` | inteiro | só `1` (versões futuras migram; maiores que a do app → recusa explicada) |
| Arquivo inteiro | texto | ≤ 2 MB |
| `seed` | inteiro | 0 … 2³²−1 |
| `frame.aspect` | lista | `source, 1:1, 4:5, 4:3, 3:4, 16:9, 9:16, A-land, A-port, SD-640` |
| `frame.exportSize` | inteiro | 256 … 4096 |
| `frame.zoom` | número | 0,25 … 4 |
| `text.lines` | lista de texto | ≤ 6 linhas, ≤ 200 caracteres cada |
| `text.axes.<tag>` | número vivo | dentro do `min…max` do eixo na `fvar`; tag de 4 caracteres ASCII |
| `pixelmap.cols/rows` | inteiro | 3 … 64 |
| `pixelmap.cells` | texto `0/1` | comprimento = cols × rows |
| `grid.cols/rows` | inteiro ou `"auto"` | 1 … 400 |
| `grid.scatter` | número vivo | 0 … 1 |
| `image.brightness/contrast` | número vivo | −1 … 1 |
| `image.gamma` | número vivo | 0,1 … 5 |
| `image.bias` | número vivo | −0,5 … 0,5 |
| `signal.value` | número vivo | 0 … 100 |
| `signal.floor` | número vivo | 0 … 1 (padrão 0,5) |
| `signal.keepEdge` | booleano | padrão `true` |
| `signal.edgeWidth` | inteiro | 1 … 3 células (padrão 1) |
| `modules.swap.trigger` | lista | `time` (troca a cada `hold`) ou `manual` (tecla Q / "Trocar agora") |
| `dither.algo` | id do registro | precisa existir no registro; `params` validados pela declaração do estágio |
| `modules.levels` | lista | 2 … 16 itens |
| `modules.*.module` | id do registro | `none` ou módulo registrado; `upload:<id>` precisa existir em `assets` |
| `modules.size` | número vivo | 0,05 … 4 (em células) |
| `modules.scaleMin/Max` | número vivo | 0 … 4 |
| cores | texto | `#rrggbb` |
| `timeline.duration` | número | 0,1 … 600 s |
| `timeline.bpm` | número | 20 … 300 |
| `assets.*` | lista | ≤ 32 itens; guarda **só** nome, tipo e, para SVG pequeno (≤ 64 KB, já sanitizado), o conteúdo. Mídia e fontes não: o projeto avisa "reenvie o arquivo X" |

Predefinições (presets) são o mesmo JSON com só uma parte: `{"schema":1,"preset":"modules", "data":{…}}`. Partes:
`text`, `grid+image`, `dither`, `modules`, `ink`, `motion` (todos os objetos de movimento do projeto).

---

## c. Fluxo de renderização por quadro

**Sete estágios em grade pequena (`cols×linhas`, no máximo 160 mil células) e só o último em resolução cheia. Cada
estágio guarda a última saída e a chave dos parâmetros que leu; se a chave não mudou, pula. Imagem parada sem
movimento = nenhum trabalho até o próximo ajuste.**

```text
resolve(projeto, t) ─► estado do quadro (congelado)
        │
1 fonte.sample ──► Float32 tom[c×l]          (canvas pequeno reutilizado; vídeo/câmera: todo quadro)
2 ajustes      ──► Float32                   (brilho, contraste, gama, viés, inverter)
3 máscara      ──► Float32 + Uint8 dentro    (SVG rasterizado na grade, cacheado)
4 Sinal        ──► Float32
5 dithering    ──► Uint8 nível[c×l] (+ Float32 escala no Meio-tom)
6 pós          ──► Uint8 nível + Uint8 bloco (fusão; troca aleatória estável)
7 layout       ──► lista de desenho (x, y, w, h, rot, nível, escala por módulo)
        │
8 compor       ──► alvo: canvas da prévia · canvas do PNG · gravador SVG · quadro de vídeo · janela do tubo
```

| Estágio | Chave do cache (se igual, reaproveita) | Invalida quando |
| --- | --- | --- |
| 1 fonte | id da fonte + versão da mídia + `cols,linhas,proporção` + parâmetros da fonte (eixos, texto) | trocar mídia, grade, texto ou eixo; vídeo/câmera/feedback: sempre |
| 2 ajustes | chave 1 + `image.*` | qualquer ajuste |
| 3 máscara | SVG + grade + recorte | trocar máscara ou grade |
| 4 Sinal | chave 3 + `signal.*` | Sinal |
| 5 dithering | chave 4 + algoritmo + parâmetros + semente | qualquer um deles |
| 6 pós | chave 5 + `merge`, `swap` + período atual (`floor(t / hold)` no modo tempo; contador de toques no modo manual) | muda a cada período ou toque, não a cada quadro |
| 7 layout | chave 6 + `modules.*`, `grid.kind/scatter` + `pixelAnim` (se ligada, depende de `t`) | animação de pixel ligada: todo quadro |
| Sprites de módulo | módulo + parâmetros + cor + tamanho em px | LRU: 256 itens ou 64 MB |
| Contornos de glifo | fonte + glifo + coordenadas dos eixos (arredondadas a 0,01) | LRU: 2 000 glifos |

Detalhes que valem para todos:

- **A lista de desenho é o contrato entre "calcular" e "desenhar".** O canvas, o SVG e o tubo consomem a mesma
  lista: é assim que prévia e exportação nunca divergem (decisão 9).
- **Exportar em outro tamanho só muda a escala no passo 8.** A grade, o dithering e a lista são os mesmos; o PNG de
  4096 px é renderizado direto naquele tamanho, não ampliado.
- **Determinismo:** a dispersão é `hash(semente, i, j)`, fixa por célula; a troca aleatória usa
  `hash(semente, i, j, período)`; a difusão de erro roda sempre na mesma ordem; o blue noise é gerado com semente
  fixa. Mesma entrada + mesmos controles = mesma imagem no mesmo navegador (diferenças mínimas de `Math.sin` entre
  navegadores são aceitas e documentadas).
- **Desempenho medido em cada versão:** custo dos passos 1–7 e do 8 aparece no modo de depuração
  (`SINAL.app.debug = true`).

---

## d. Relógio e pistas

**Um único relógio dá `t` (segundos). `resolve(projeto, t)` lê cada parâmetro: número fixo passa direto; objeto de
movimento é avaliado em `t`. O resultado é um objeto novo e congelado, o "estado do quadro"; o projeto salvo nunca é
alterado pelo movimento.**

- **Modos do relógio:** `tempo real` (prévia: `t` avança com `performance.now()` × velocidade) e `passo fixo`
  (exportação de vídeo e ZIP: `t = n / fps`, quadro a quadro, quanto tempo levar).
- **Controles:** play/pausa, reiniciar, arrastar a timeline (muda `t` direto), velocidade geral, loop da timeline.
- **Vídeo como fonte** segue o relógio: em tempo real, o vídeo toca e o relógio lê `video.currentTime`; em passo
  fixo, o relógio manda (`currentTime = t` e espera o evento `seeked`). Assim canvas, vídeo e áudio não se separam.
- **Pistas da timeline** são só um tipo de fonte de movimento (`"src": "track"`). A timeline mostra uma linha para
  cada parâmetro que não é número fixo, de qualquer tipo (LFO, ruído, pista…).
- **Mexer num controle durante o play** grava no valor base do parâmetro (`center` do LFO, `from`/`to` da pista,
  ou o número fixo), com desfazer. O valor animado na tela é só leitura.
- **"Restaurar valores"** = pausar e mostrar o estado com `t = 0`; nada precisa ser restaurado porque nada foi
  alterado.
- **Ordem dentro do quadro:** relógio → `resolve` → pipeline → compor. A UI lê o estado do quadro para desenhar o
  indicador animado dos sliders, sem escrever.
- **Transições com nome** (Liga, Desliga, Troca de canal) são predefinições de `motion`: um conjunto de objetos de
  movimento aplicado de uma vez (e desfeito de uma vez).

---

## e. Exportação de vídeo e de SVG

**Vídeo: testar antes, nunca trocar em silêncio. Na 1.0, `MediaRecorder` grava em tempo real (rápido, com áudio) e
a sequência PNG em ZIP é o caminho exato (relógio em passos fixos de 1/fps, nenhum quadro perdido), em qualquer
navegador. WebCodecs fora do tempo real fica para a 1.1. SVG: a lista de desenho vira formas; em Uma tinta, um
único `<path>` por nível, uma cor.**

### Vídeo

1. **Ao abrir o painel Exportar**, o app testa e mostra o que o navegador consegue:
   `MediaRecorder.isTypeSupported` para `video/mp4;codecs=avc1.42E01E,mp4a.40.2`, `video/mp4`,
   `video/webm;codecs=vp9,opus`, `vp8,opus`, `video/webm`.
2. **O usuário escolhe só entre opções que passaram.** Se ele pediu MP4 e não há MP4, o botão diz "MP4 indisponível
   neste navegador" e oferece WebM ou ZIP. A extensão do arquivo sai do contêiner real (`.webm` ou `.mp4`).
3. **Resolução:** o canvas de gravação tem exatamente o tamanho escolhido. Se o codec recusar o tamanho, o app avisa e
   não grava; nunca reduz sozinho.
4. **Tempo real (`MediaRecorder`):** `canvas.captureStream(fps)`, faixa de áudio da fonte (`video.captureStream()` ou
   Web Audio) ou do microfone; taxa de bits pela resolução (≈ 0,1 bit por pixel por quadro, mínimo 2 Mbps).
   Gravar/parar sem duração fixa. Se o render não aguentar o fps, o status mostra os quadros perdidos.
5. **ZIP de PNGs (caminho exato da 1.0):** relógio em passo fixo, cada quadro vira PNG e entra no ZIP "stored" gravado aos pedaços, com
   progresso e cancelar. Limite de memória: o ZIP é montado como lista de `Blob` (o navegador guarda em disco se
   precisar), não num array gigante. O usuário monta o vídeo depois (ex.: `ffmpeg`, After Effects).
6. **1.1: WebCodecs fora do tempo real.** `VideoEncoder` com carimbo `n/fps` exato e empacotador próprio
   (WebM/MP4). Fica registrado aqui para o núcleo não fechar a porta: o relógio em passo fixo já serve.

### SVG

- **Fonte = lista de desenho**, igual ao canvas. Fundo vira `<rect>` ou `<linearGradient>`.
- **Módulos vetoriais** (quadrado, ponto, cruz, varredura, tríade, glifo) declaram a geometria num quadrado unitário
  (`"M0 0H1V1H0Z"`). O exportador transforma e junta: **em Uma tinta, um `<path>` por nível** com todos os módulos
  daquele nível (arquivo compacto, abre rápido no Illustrator/Inkscape, uma cor só). Fora de Uma tinta, um `<path>`
  por nível e cor. Rotação por módulo → coordenadas já giradas no caminho.
- **Módulo glifo** usa o contorno real da fonte (gvar aplicado) vindo de `font/outline.js`: sai vetorial.
- **Módulo raster (PNG/WebP enviado)** vira `<image>` embutida em base64, uma vez em `<defs>` e repetida com `<use>`,
  e o app avisa: "este SVG tem módulos de imagem; não serve para corte nem para separação de cor".
- **Prévia de tubo nunca entra.** Metadados `<desc>` com versão do app e semente (não desenho).
- **Grade de 400×400 cheia:** ≈ 160 mil módulos → com caminho único por nível, ~3–5 MB de texto. Acima de 50 mil
  módulos o app avisa do tamanho antes de gerar.

---

## f. Riscos e limites do navegador

**Os maiores riscos são: desenhar 160 mil módulos por quadro, fazer fonte variável animar sem depender de suporte
do canvas, e vídeo exato em todos os navegadores. Cada um tem um plano e um ponto de medição.**

| Risco | O que acontece | Plano | Medir em |
| --- | --- | --- | --- |
| Canvas 2D não aceita `font-variation-settings` | `ctx.font` só controla peso e largura; eixos próprios (BLED, SCAN…) não aparecem | Desenhar os glifos nós mesmos a partir dos contornos (`glyf` + `gvar`) → independente do canvas, igual em todos os navegadores e já pronto para o SVG (ADR-004) | 0.5 |
| WOFF2 precisa de Brotli | Sem descompressor, não dá para ler `fvar` nem contornos | **Não ler WOFF2** (decisão do chat): mensagem "Esta fonte está em WOFF2. Envie em TTF, OTF ou WOFF para usar os eixos." (ADR-004) | 0.5 |
| Fontes CFF2 (OTF variável com contornos PostScript) | Nosso motor lê `glyf` primeiro | Fase 1: CFF2 cai no modo "canvas" (só `wght`/`wdth`, com aviso). CFF2 completo fica como melhoria | 0.5 |
| Tabela `avar` | O protótipo achou `avar` nas duas fontes do Windows testadas; sem ela, o meio do slider desenha a forma errada | `avar` faz parte do leitor desde o início | 0.5 |
| 160 mil módulos por quadro | Canvas 2D desenhando um a um pode passar de 30 ms | Desenho em lote por nível (um `Path2D` ou sprite por nível), caminho rápido para quadrados (escrever direto num `ImageData` do tamanho da grade e ampliar sem suavizar), aviso de grade densa; WebGL só se a medição pedir (ADR-005) | 0.2 e 0.4 |
| `MediaRecorder` | Formatos variam (Safari grava MP4, Firefox só WebM, Chrome WebM e MP4 recente); perde quadros se o render atrasar | Detecção antes; status de quadros perdidos; ZIP de PNGs para quadros exatos (WebCodecs na 1.1) | 0.9 |
| Safari | `captureStream` de vídeo e formatos do `MediaRecorder` com suporte parcial | Testar em Safari no fim de cada bloco ⏸; tudo por teste de recurso, nunca por nome de navegador | cada ⏸ |
| `file://` + BroadcastChannel | No Chrome, páginas `file://` têm origem opaca; o canal entre duas abas pode não funcionar | **Não usar BroadcastChannel.** O editor abre a janela do tubo com `window.open('', 'sinal-tubo')`, monta o DOM dela e desenha no canvas dela a cada quadro (mesma origem, funciona em `file://` e em servidor). Se o navegador bloquear o pop-up, avisa | 0.8 (protótipo antes) |
| Janela do tubo em segundo plano | `requestAnimationFrame` desacelera em janela oculta ou minimizada | O loop é do editor; a janela do tubo só recebe. Avisar para não minimizar o editor | 0.8 |
| Memória em 400×400 | Arrays da grade: ~160 mil × (4+4+1+1) bytes ≈ 1,6 MB por estágio: tranquilo. O risco é o PNG de 4096² (64 MB de pixels) e o cache de sprites | Canvas de exportação criado e liberado na hora; LRU de sprites com limite em bytes | 0.2 |
| Canvas "contaminado" | SVG com `foreignObject` ou imagem externa bloqueiam `toBlob` | Sanitizador remove `foreignObject` e `href` externos; tudo vem de object URL local | 0.2 |
| `localStorage` bloqueado ou cheio | Autosave falha | `try/catch`, aviso fixo "baixe o backup" e o app segue | 0.6 |
| Determinismo entre navegadores | `Math.sin`/`pow` podem diferir no último bit | Aceito: o determinismo prometido é "mesmo navegador"; testes comparam com tolerância | 0.3 |

---

## g. Testes

**Duas camadas: testes de lógica no Node (rodam em segundos, a cada mudança) e roteiro manual no navegador por
versão (o §15 do brief inteiro na 0.9). A lista completa está em [06-lista-de-testes.md](06-lista-de-testes.md).**

- `node tests/logic_test.mjs` carrega os arquivos sem 🖥 e testa: PRNG e hash, easings, parâmetro vivo,
  validação/migração do JSON, cada dithering (determinismo e casos de borda), fusão e troca aleatória, layout
  hexagonal, leitor `sfnt` (com fontes de teste OFL em `tests/fontes/`), ZIP (CRC conferido), exportação SVG
  (texto esperado), sanitizador de SVG (ataques conhecidos), e `VERSION` igual em `src/config.js` e `index.html`.
- Manual: abrir `dev.html` e `index.html` por `file://` em Chrome, Edge e Firefox; Safari a cada ⏸.

---

## h. Os 4 pilares

### Pilar 1 — Fonte variável

**O SINAL lê a fonte inteira por conta própria (tabelas `fvar`, `avar`, `STAT`, `name`, `cmap`, `hmtx`/`HVAR`,
`glyf`/`gvar`, kerning do `GPOS`) e desenha cada glifo como caminho nas coordenadas atuais dos eixos. Por isso
qualquer eixo, inclusive os próprios, vira um parâmetro vivo como qualquer outro, e o mesmo contorno serve ao canvas,
ao módulo glifo e ao SVG.** Medição: o protótipo [`tests/prototipos/ler-fvar.mjs`](../tests/prototipos/ler-fvar.mjs)
leu `fvar`, `STAT` e instâncias da Bahnschrift (2 eixos, 15 instâncias) e da Globotipo (4 eixos, 48 instâncias) em
menos de 1 ms, em ~130 linhas.

| Onde entra | Como |
| --- | --- |
| a. módulos | `font/sfnt.js` (tabelas), `font/outline.js` (glyf + gvar + avar), `font/layout.js` (linhas, kerning, ajuste) |
| b. JSON | `text.font` (`builtin:<id>` ou `upload:<nome>`), `text.axes` = `{ tag: número vivo }`; ao abrir o projeto sem a fonte, os eixos ficam guardados e o app pede o arquivo |
| c. render | fonte `text` desenha os caminhos no canvas pequeno da amostragem; cache de contornos por (glifo, coordenadas) |
| d. relógio | cada eixo é um caminho `text.axes.wght` como `signal.value`: aceita LFO, ruído, pista… |
| e. SVG | módulo glifo sai vetorial com o contorno real |
| f. riscos | WOFF2 recusada com mensagem; CFF2 só `wght`/`wdth`; scripts complexos (árabe, ligaduras) fora: só latim com acentos pré-compostos na 1.0 |

Interface: um slider por eixo com o nome da `STAT`/`name` (ex.: "Weight · wght"), eixos ocultos atrás de "mostrar
todos", e um menu com as instâncias nomeadas (clicar aplica as coordenadas). Fonte embutida: Sixtyfour ou Doto (OFL),
decisão na 0.5 pelo tamanho; se nenhuma couber bem, a demo usa o mapa de pixel "PICO" e a fonte do sistema.

### Pilar 2 — Controles generativos

**Todo parâmetro numérico declarado `live` guarda um número ou uma fonte de movimento. As fontes de movimento são
funções puras de `t` (e da semente), então o mesmo projeto anima igual na prévia, no vídeo e daqui a um ano.**
(ADR-002)

Formato no JSON (um parâmetro tem **uma** fonte; para somar, usa-se `mod` sobre a fonte base). Cada linha abaixo é
uma alternativa para o mesmo campo; `"signal.value"` é o caminho, ou seja, o campo `value` dentro de `signal` no
projeto:

```json
"signal.value": 80,
"signal.value": { "src": "lfo",   "shape": "sine|tri|saw|square", "center": 50, "amp": 50,
                  "period": 2, "unit": "s|beat", "phase": 0, "smooth": 0 },
"signal.value": { "src": "noise", "center": 50, "amp": 30, "period": 1.5, "seed": 3, "smooth": 0.5 },
"signal.value": { "src": "ramp",  "from": 0, "to": 100, "dur": 2, "delay": 0, "ease": "cubicInOut",
                  "mode": "once|loop|pingpong" },
"signal.value": { "src": "seq",   "values": [0, 100, 40, 100], "step": 1, "unit": "beat", "ease": "none|linear" },
"signal.value": { "src": "track", "keys": [[0, 0], [1.2, 100, "elastic"], [4, 100]], "mode": "loop" },
"signal.value": { "src": "mod",   "base": 60, "by": "luma|audio", "amount": 40, "smooth": 0.3 }
```

- `track` é a pista da timeline (quadros-chave com easing). `ramp` cobre as pistas simples do brief
  (de/para/duração/atraso/easing/modo) sem quadro-chave.
- **Sem empilhar fontes (decisão do chat).** Para combinar, um campo numérico da própria fonte (`amp`, `center`,
  `period`, `phase`) pode ser uma pista, **um nível só**: dentro dessa pista, tudo é número. O validador recusa
  qualquer aninhamento mais fundo.

  ```json
  "signal.value": { "src": "lfo", "shape": "sine", "center": 50, "period": 2,
                    "amp": { "src": "track", "keys": [[0, 0], [4, 50]], "mode": "once" } }
  ```
- Todo resultado passa por `clamp(min, max)` da declaração; `smooth` é um filtro de 1ª ordem calculado de forma
  determinística a partir de `t` (sem memória de quadros anteriores), para arrastar a timeline dar o mesmo valor.
- **`mod` (luminância/áudio)**: a luminância média vem da grade do quadro anterior; o áudio, de um `AnalyserNode`.
  **Luminância entra na 0.7; áudio na 0.9**, junto com o áudio da gravação. Com microfone não é determinístico
  (documentado).
- **Semente global + Sortear:** cada declaração tem `rand: true|false` e, opcional, `randMin/randMax` (faixa que o
  usuário estreita). Sortear usa `prng(seed, contador)` só nos parâmetros marcados, guarda o estado anterior numa
  pilha de 50 ("voltar"), e cada sorteio conta como uma ação de desfazer. Travar um parâmetro = `rand: false` nele.
- **Feedback de vídeo (entra na 0.7):** estágio-fonte `feedback` que mistura a grade de tons do quadro anterior
  (com zoom, giro e decaimento) à fonte atual. Barato, porque é na resolução da grade. Precisa continuar
  determinístico: a exportação sempre renderiza a partir do quadro 0, em passos fixos, com a mesma semente; ao
  arrastar a timeline, o app roda um "pré-rolo" silencioso desde o zero.
- **Exportação fora do tempo real:** na 1.0, o ZIP de PNGs com relógio em passo fixo (ver d e e); vídeo direto por
  WebCodecs na 1.1.

### Pilar 3 — Dithering modular

**Todo estágio trocável (fonte, dithering, módulo, fundo, transição) é uma entrada de registro com nome, parâmetros
declarados e uma função. A interface, a validação do JSON, o Sortear e a timeline leem as declarações; adicionar
um algoritmo ou módulo é criar um arquivo que chama `SINAL.registry.add` e incluí-lo no `dev.html`.** (ADR-003)

Formato de uma entrada:

```js
SINAL.registry.add({
  kind: 'dither',                 // 'source' | 'dither' | 'module' | 'background' | 'transition'
  id: 'atkinson',                 // estável: é o que vai no JSON
  label: 'Atkinson',              // rótulo em português na interface
  group: 'Difusão de erro',
  since: '0.3.0',
  params: [
    { id: 'serpentine', type: 'bool', default: true, label: 'Serpentina' },
    { id: 'strength', type: 'num', min: 0, max: 1, step: 0.01, default: 1,
      live: true, rand: true, label: 'Força' }
  ],
  // Função pura: recebe arrays da grade e devolve níveis. Nunca toca no DOM.
  run(tone, out, { cols, rows, levels, params, seed }) { /* … */ }
});
```

| Tipo | Contrato da função |
| --- | --- |
| `source` | `sample(ctx, cols, rows, params, t) → Float32Array` (pode usar o canvas pequeno) |
| `dither` | `run(tone, out, opções)` → preenche `Uint8Array` de níveis (e `Float32Array` de escala no Meio-tom) |
| `module` | `shape(params) → { path, fill: 'ink' \| [cores] }` em quadrado unitário **ou** `image` (upload); canvas e SVG usam a mesma geometria |
| `background` | `paint(alvo, w, h, params)` e `svg(w, h, params)` |
| `transition` | `motion(params) → { caminho: fonte de movimento }` (predefinição aplicada pelo app) |

Tipos de parâmetro: `num`, `int`, `bool`, `enum` (opções), `color`, `text`, `file` (aceita tipos), `axisSet` (eixos da
fonte, gerados na hora). Os kernels de difusão (FS, Atkinson, JJN, Stucki, Sierra) são entradas separadas que
compartilham o mesmo núcleo, só mudando a tabela de pesos.

### Pilar 4 — Importar e exportar

**Uma porta de entrada (`io/files.js`) reconhece o arquivo pelo conteúdo, valida e encaminha; uma lista de desenho
alimenta todas as saídas. Arrastar funciona no canvas inteiro e em cada linha de nível de tom.**

| Importar | Reconhece por | Vai para | Versão |
| --- | --- | --- | --- |
| PNG, JPEG, WebP | bytes mágicos | fonte `image` | 0.2 |
| SVG | texto `<svg` + sanitizador | fonte `image`, módulo, máscara ou mapa (pergunta) | 0.2 / 0.4 / 0.5 |
| Vídeo (MP4, WebM, MOV) | `canPlayType` + bytes | fonte `video` | 0.2 |
| Webcam + microfone | `getUserMedia` | fonte `camera` | 0.3 |
| TTF, OTF, WOFF | `00010000`, `OTTO`, `wOFF` | fonte `text` | 0.5 |
| WOFF2 | `wOF2` | recusada com a mensagem "Esta fonte está em WOFF2. Envie em TTF, OTF ou WOFF para usar os eixos." | 0.5 |
| Módulo próprio (SVG, PNG, WebP) | idem | nível de tom (arrastar na linha) | 0.4 |
| Mapa de pixel (JSON/SVG) | `{"pixelmap"` / SVG de retângulos | fonte `pixelmap` | 0.5 |
| Imagem de fundo | idem imagem | `ink.background` | 0.6 |
| Projeto e predefinição JSON | `{"schema"` | `project` (valida antes, mantém o atual se falhar) | 0.6 |

| Exportar | Detalhe | Versão |
| --- | --- | --- |
| PNG | 1080, 2160, 3840 ou próprio até 4096 no lado maior, render no tamanho final | 0.2 |
| SVG em uma tinta | um `<path>` por nível; aviso de raster | 0.6 |
| Projeto, predefinições, mapa de pixel (JSON/SVG) | download direto | 0.5 / 0.6 |
| Janela do tubo | 640×480 / 720×480, área segura | 0.8 |
| Vídeo | MP4/H.264 se de verdade, senão WebM; áudio; tempo real (`MediaRecorder`) | 0.9 |
| Sequência PNG em ZIP | caminho exato (passos de 1/fps); progresso e cancelar | 0.9 |
| Vídeo fora do tempo real (WebCodecs) | quadros exatos direto em vídeo | 1.1 |

Limites de entrada: imagem ≤ 50 MB e ≤ 16 384 px de lado; SVG ≤ 2 MB e ≤ 20 mil nós; fonte ≤ 20 MB; vídeo sem limite
de tamanho (streaming por object URL). Tipo não reconhecido → mensagem clara, nada muda.

---

## i. Mudanças no roteiro

**Aprovado em 26/11: o esqueleto dos pilares 2 e 3 (registro, parâmetros declarados, `resolve`, relógio, lista de
desenho) entra já na 0.2, porque a interface é gerada a partir deles. LFO, ruído, Sortear e a tecla Q sobem para a
0.4; a 0.7 fica com timeline, pistas, sequência no BPM, `mod` por luminância e feedback; o áudio (gravação e `mod`)
fecha na 0.9; WebCodecs vai para a 1.1.** O roteiro em `04-versionamento.md` já está atualizado.

| Versão | Antes | Agora |
| --- | --- | --- |
| 0.2.0 | Casca, demo, grade, imagem, Limiar, PNG | **+ registro, parâmetros declarados, `resolve`, relógio (só pausa/play), lista de desenho, esquema 1 (sem salvar ainda)** |
| 0.3.0 | Dithering e Sinal | igual, com piso e prender contorno (todos entram como entradas de registro) |
| 0.4.0 ⏸ | Módulos e tons | **+ parâmetro vivo: LFO e ruído; semente global e Sortear com pilha; troca aleatória pela tecla Q e botão "Trocar agora"** |
| 0.5.0 | Texto variável, mapa, máscara | igual; leitor de fonte próprio (`sfnt`, `outline`, `layout`); WOFF2 recusada com mensagem |
| 0.6.0 ⏸ | Tinta, SVG, projeto | igual (projeto já salva os objetos de movimento) |
| 0.7.0 | Movimento | timeline com pistas (`ramp`, `track`), `seq` no BPM, transições, animação de pixel, **`mod` por luminância e feedback de vídeo** |
| 0.8.0 ⏸ | Tubo | igual, com janela aberta pelo editor em vez de BroadcastChannel |
| 0.9.0 | Vídeo, ZIP, beta | `MediaRecorder` com áudio, **`mod` por áudio**, ZIP de PNGs como caminho exato |
| 1.1.0 | — | **vídeo fora do tempo real (WebCodecs + empacotador próprio)** |

---

## Decisões do chat (26/11)

1. **Sinal:** `tom' = tom × (piso + (1 − piso) × Sinal/100)`, com **piso ajustável 0–1 (padrão 0,5)** e **"prender
   contorno" ligado por padrão** (borda de 1 célula, ajustável 1–3). A transição Desliga (encolher até um ponto no
   centro) é separada e não usa essa fórmula.
2. **Uma fonte de movimento por parâmetro**, mais o `mod`; sem empilhar. Para combinar, uma pista pode animar os
   campos da própria fonte (`amp`, `center`, `period`, `phase`), um nível só.
3. **Feedback de vídeo e `mod` por luminância na 0.7; `mod` por áudio na 0.9.** Feedback continua determinístico
   (exportação desde o quadro 0, mesma semente).
4. **WebCodecs na 1.1.** Na 1.0: `MediaRecorder` para gravação rápida e ZIP de PNGs como caminho exato.
5. **WOFF2 não é lida** (sem decodificador Brotli embutido). Mensagem: "Esta fonte está em WOFF2. Envie em TTF, OTF
   ou WOFF para usar os eixos."
6. **Trocar caractere por imagem continua fora** (o módulo glifo e o módulo por nível cobrem isso). **Troca aleatória
   pela tecla Q na 0.4**, com o botão "Trocar agora" (para o celular).
