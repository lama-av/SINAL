# HANDOFF.md — pedidos de implementação para o Claude do VS Code

Ponte entre as duas conversas:

- **claude.ai (chat):** onde o Raphael testa, dá feedback e decide UI/UX. Cada decisão vira um **pedido** aqui.
- **VS Code (Claude Code):** onde os pedidos viram código. Não reabra o design: implemente o que está escrito. Se
  algo for impossível, ambíguo ou contrariar o `CLAUDE.md`, anote em **Dúvidas do VS Code** e pare naquele pedido.

## Como o Claude do VS Code usa este arquivo

1. Leia o `CLAUDE.md` e depois este arquivo, de cima para baixo.
2. Pegue os pedidos **A fazer** na ordem de prioridade (P1 antes de P2).
3. Para cada pedido: marque **Fazendo**; faça só o que está em **O que fazer**, respeitando **Não fazer**; confira
   **Pronto quando**; rode os testes; adicione uma linha no `CHANGELOG.md`; marque **Feito** e preencha
   **Resposta do VS Code** (o que mudou, arquivos, o que ficou de fora, **o que testar**).
4. Nunca apague pedidos feitos. Quando **Feitos** ficar longo, mova para `docs/handoff-arquivo.md`.
5. **Ao fechar uma versão, siga o `docs/09-checklist-de-publicacao.md` inteiro** e cole a lista marcada na
   resposta do pedido. Resumo: `VERSION` em `src/config.js`, `CHANGELOG.md`, `INSTRUCOES.txt`, tag git `vX.Y.Z` e
   `python tools/gerar_docx.py X.Y.Z`.
6. **Pausas:** no fim de cada versão marcada com ⏸ no roteiro, pare e espere o chat liberar a próxima.

## Como o chat escreve um pedido

```markdown
### #000 — Título curto
- **Status:** A fazer · **Prioridade:** P1 (bloqueia) | P2 (melhora clara) | P3 (detalhe)
- **Versão alvo:** 0.x.0
- **Origem:** brief | teste de DD/MM | pedido do Raphael
- **Problema:** o que acontece hoje e por que atrapalha.
- **O que fazer:**
  - comportamento esperado, do ponto de vista de quem usa; valores concretos.
- **Não fazer:** limites.
- **Pronto quando:**
  - [ ] critério verificável
- **Arquivos prováveis:** `src/...`
- **Resposta do VS Code:** _(preenchido pelo VS Code)_
```

---

## Fila

> **Estado (27/11): 0.4.0 publicada, PAUSA ⏸.** Pedidos #002–#017 feitos. Relatório: `docs/relatorio-v0.4.md`.
> A 0.5 só começa quando o chat marcar "0.5 liberada" aqui.

> **Textos e visual (26/11):** a partir da 0.2, todo texto de interface segue o `docs/07-textos-da-interface.md`
> (fonte dos `label` do registro) e todo visual segue o `docs/08-direcao-visual.md` (preto e branco puros, mono,
> cantos retos, faixa do Sinal desenhada com o dithering atual). Todo comportamento segue o
> `docs/10-design-de-interacao.md` (microinterações, máquinas de estado, desfazer no lugar de confirmar). Rótulo
> novo → acrescentar no doc 07.

### Roteiro (resumo; detalhes em `docs/04-versionamento.md`)

| Versão | Nome | Situação |
| --- | --- | --- |
| 0.1.0 | Fase 0 — documento de estrutura | **Feita** (#001) ⏸ |
| 0.2.0 | Casca: núcleo (registro, parâmetros, relógio, **desfazer**), interface, demo, grade, imagem, Limiar, PNG | **Feita** (#002–#008) |
| 0.3.0 | Dithering completo, Sinal e faixa do Sinal, webcam | **Feita** (#009–#012) |
| 0.4.0 | Módulos e tons; LFO, ruído, Sortear, tecla Q | **Feita** (#013–#017) ⏸ — esperando teste |
| 0.5.0 | Texto variável (fvar), mapa de pixel, máscara | Roteiro |
| 0.6.0 | Tinta e fundo, SVG, projeto JSON, autosave, predefinições | Roteiro ⏸ (fim da Fase 1) |
| 0.7.0 | Timeline, pistas, animação de pixel, transições, feedback, `mod` por luminância | Roteiro |
| 0.8.0 | Saída para o tubo | Roteiro ⏸ |
| 0.9.0 | Vídeo (MediaRecorder, áudio, `mod` por áudio) e ZIP; beta | Roteiro |
| 1.0.0 | Lançamento | Roteiro |
| 1.1.0 | Vídeo fora do tempo real (WebCodecs) | Depois da 1.0 |

### #001 — Fase 0: documento de estrutura
- **Status:** Feito (0.1.0 fechada em 26/11) · **Prioridade:** P1
- **Versão alvo:** 0.1.0
- **Origem:** brief, seção 14 (Fase 0)
- **Problema:** antes de escrever interface, a arquitetura precisa estar decidida e aprovada, para não refazer o
  núcleo quando entrarem movimento, SVG e vídeo.
- **Os 4 pilares (pedido do Raphael, 26/11).** A arquitetura existe para eles; cada um precisa de uma seção própria
  no documento, e nenhum pode ficar para "depois" no desenho do núcleo:
  1. **Fonte variável de verdade.** Ler a tabela `fvar` (e `STAT`/`name` para os nomes dos eixos e instâncias
     nomeadas) com um leitor próprio; um slider por eixo, inclusive eixos próprios (BLED, SCAN, ROND, CASL, MONO,
     ELSH…); cada eixo é um parâmetro como qualquer outro (automatizável e modulável). Upload TTF/OTF/WOFF/WOFF2
     (WOFF2 precisa de descompressão Brotli: decidir se lê `fvar` via `FontFace` + canvas ou se embute um
     decodificador). Avaliar fonte OFL embutida. Avaliar ler contornos dos glifos para o módulo glifo e para o SVG.
  2. **Controles generativos, como no Motor KV.** Todo parâmetro numérico é um **parâmetro vivo**: guarda um valor
     fixo **ou** uma fonte de movimento — LFO (seno, triângulo, serra, quadrada), ruído suave, rampa, sequência de
     valores presa ao BPM, ou pista de automação da timeline — com amplitude, centro, fase, suavização e easing.
     Todos leem o **mesmo relógio**. Incluir: modulação de um parâmetro pela luminância/áudio da fonte (avaliar),
     **semente global** + botão **Sortear** que só sorteia dentro dos limites de cada controle e guarda a pilha
     para voltar (como o Mutator do Hydra), e **feedback de vídeo** (o quadro anterior volta como fonte com zoom,
     giro e decaimento) como proposta a decidir. O projeto salvo guarda a definição do movimento, nunca o valor do
     quadro. Exportação de vídeo pode rodar **fora do tempo real** (relógio em passos fixos de 1/fps), sem perder
     quadros.
  3. **Dithering modular.** O fluxo fonte → amostragem → ajustes → Sinal → dithering → módulo → tinta → saída é uma
     **cadeia de estágios com registro**: cada algoritmo de dithering, cada módulo (quadrado, ponto, tríade RGB,
     varredura, cruz, glifo, upload) e cada fonte é uma entrada no registro com nome, parâmetros declarados (com
     limites, para a interface, o JSON, o Sortear e a automação nascerem sozinhos) e uma função. Adicionar um
     algoritmo ou módulo novo = um arquivo novo, sem mexer no resto. Mesma composição para prévia, PNG, SVG e vídeo.
  4. **Importar e exportar tudo o que faz sentido.**
     - Importar: imagem (PNG, JPEG, WebP, SVG), vídeo, webcam + microfone, fonte, módulo próprio, máscara SVG,
       mapa de pixel (JSON/SVG), imagem de fundo, **projeto JSON** e **predefinições** (presets) de partes do projeto.
     - Exportar: PNG (1080, 2160, 3840, próprio até 4096), **SVG vetorial em uma tinta**, vídeo (MP4/H.264 se o
       navegador suportar de verdade, senão WebM, com áudio), **sequência PNG em ZIP**, mapa de pixel (JSON/SVG),
       projeto JSON, predefinições, e a **janela do tubo** (640×480/720×480).
     - Arrastar e soltar em qualquer lugar do canvas e direto na linha de cada nível de tom.
- **O que fazer:** criar `docs/05-estrutura.md`, curto (cada seção começa pela conclusão), com:
  - (a) módulos do código e responsabilidades (lista de arquivos de `src/` e o que cada um exporta);
  - (b) modelo de dados do projeto: esquema JSON versionado (`schema: 1`), com limites de cada campo;
  - (c) fluxo de renderização por quadro: fonte → amostragem → ajustes → dithering → módulos → composição → saída;
    o que é cacheado e quando o cache invalida;
  - (d) como o relógio de animação e as pistas alteram o estado (sem mutar o projeto salvo);
  - (e) estratégia de exportação de vídeo (detecção de codec antes, sem troca silenciosa) e de SVG (um `<path>`
    ou `<use>` por módulo, uma cor em modo Uma tinta);
  - (f) riscos e limites do navegador (Safari, `MediaRecorder`, `fvar`, `file://` + BroadcastChannel, memória em
    grades 400×400);
  - (g) lista de testes (vira `docs/06-lista-de-testes.md`);
  - (h) uma seção por pilar (1–4 acima): como ele entra em (a)–(f), com o formato do **parâmetro vivo** no JSON e o
    formato de uma entrada do **registro de estágios**;
  - (i) se algum pilar mudar a ordem do roteiro (ex.: parâmetros vivos antes da 0.7), propor a nova ordem.
  - Revisar o ADR-001 e mudar o status para Aceito ou propor outra saída.
  - Abrir ADRs novos para decisões que surgirem; no mínimo: **ADR-002 parâmetro vivo**, **ADR-003 registro de
    estágios (dithering modular)**, **ADR-004 leitura de fonte variável (fvar/WOFF2)**, **ADR-005 render (canvas 2D,
    WebGL ou os dois)**.
- **Não fazer:** nenhum código de interface. Protótipos descartáveis de 1 arquivo só se uma dúvida técnica precisar
  de medição (ex.: ler `fvar`), guardados em `tests/prototipos/`.
- **Pronto quando:**
  - [x] `docs/05-estrutura.md` cobre (a)–(i), com os 4 pilares
  - [x] ADR-002 a ADR-005 escritos (Proposto → Aceitos depois das respostas)
  - [x] `docs/06-lista-de-testes.md` existe
  - [x] ADR-001 revisado
  - [ ] `CHANGELOG.md` com a 0.1.0 e `Sinal_Documentacao_v0.1.0.docx` gerado
  - [x] **PARAR** e avisar o Raphael para revisar no chat
- **Arquivos prováveis:** `docs/05-estrutura.md`, `docs/06-lista-de-testes.md`, `docs/adr/`
- **Resposta do VS Code (26/11):**
  - **O que mudou:** `docs/05-estrutura.md` cobre (a)–(i) com uma seção por pilar, o formato do parâmetro vivo no
    JSON e o formato de uma entrada do registro. `docs/06-lista-de-testes.md` com 29 testes de lógica, 28 manuais e
    5 de desempenho. ADR-002 a 005 escritos (Proposto). ADR-001 revisado → Aceito. CHANGELOG 0.1.0, INSTRUCOES,
    `docs/README.md` e o estado no `CLAUDE.md` atualizados.
  - **Medição:** protótipo `tests/prototipos/ler-fvar.mjs` leu `fvar`/`STAT`/`name` da Bahnschrift e da Globotipo
    em < 1 ms (~130 linhas). As duas usam `avar` + `gvar` + `HVAR`.
  - **Decisões propostas que mais pesam:** (1) desenhar os glifos com motor próprio (glyf + gvar), porque o canvas 2D
    não aceita eixos arbitrários (ADR-004); (2) canvas 2D primeiro, WebGL só se a medição pedir (ADR-005);
    (3) janela do tubo aberta e desenhada pelo editor, sem BroadcastChannel, por causa do `file://`;
    (4) núcleo dos pilares 2 e 3 já na 0.2, e LFO/ruído/Sortear na 0.4 (seção i).
  - **Ficou de fora:** `Sinal_Documentacao_v0.1.0.docx` não foi gerado: o `pandoc` não está instalado nesta máquina.
    `VERSION` em `src/config.js` ainda não existe (entra com o código, na 0.2). Nenhum commit/tag da 0.1.0 ainda.
  - **O que revisar:** ler `docs/05-estrutura.md` (começa pela conclusão; as 6 perguntas estão no fim) e os ADRs 002
    a 005. Nada para abrir no navegador nesta versão.

#### Respostas do chat (26/11) às perguntas da Fase 0

1. **Sinal:** aprovado `tom' = tom × (piso + (1 − piso) × Sinal/100)`, com **piso ajustável 0–1 (padrão 0,5)** e
   **"prender contorno" ligado por padrão** (borda de 1 célula, ajustável 1–3). A transição Desliga (encolher até
   um ponto no centro) é separada e não usa essa fórmula.
2. **Uma fonte de movimento por parâmetro**, mais o `mod`. Sem empilhar. Para combinar, a pista pode animar os
   parâmetros da própria fonte (amplitude, centro, frequência, fase), com **um nível só**, sem aninhar mais.
3. **Feedback de vídeo e `mod` por luminância entram na 0.7.** `mod` por áudio entra na 0.9, junto com o áudio da
   gravação. Feedback precisa continuar determinístico: a exportação renderiza a partir do quadro 0 com a mesma
   semente.
4. **WebCodecs fica para a 1.1.** Na 1.0: MediaRecorder para gravação rápida e **ZIP de PNGs como caminho exato**
   (quadros em passos fixos de 1/fps).
5. **WOFF2 sem decodificador Brotli embutido.** Com o motor de glifos próprio do ADR-004, WOFF2 não é lida: ao
   receber uma, mostrar "Esta fonte está em WOFF2. Envie em TTF, OTF ou WOFF para usar os eixos." TTF, OTF e WOFF
   são lidos normalmente. (Se o ADR-004 mudar e o navegador desenhar o texto, a WOFF2 pode ser desenhada sem eixos.)
6. **Trocar caractere por imagem continua fora** (o módulo glifo e o módulo por nível cobrem isso). **A troca
   aleatória pela tecla Q entra na 0.4**, com o botão "Trocar agora" na interface (para o celular).

**Liberado para fechar a 0.1.0:** incorpore estas respostas ao `docs/05-estrutura.md` e aos ADRs 002–005 (e ao
roteiro, se mudar algo), atualize o CHANGELOG, faça o commit e a tag `v0.1.0` e **pare**. O docx da 0.1.0: instale
o pandoc portátil (https://pandoc.org/installing.html, o .zip para Windows) e rode
`python tools/gerar_docx.py 0.1.0 "CAMINHO\pandoc.exe"`; se não der, avise e o chat gera.

- **Resposta do VS Code (26/11, fechamento):**
  - **O que mudou:** as 6 respostas entraram no `docs/05-estrutura.md` (nova seção "Decisões do chat", seção i com o
    roteiro aprovado, JSON com `signal.floor`/`keepEdge`/`edgeWidth` e `swap.trigger`, exemplo de pista dentro de um
    campo do LFO, WOFF2 recusada, WebCodecs na 1.1). ADR-002 a 005 → Aceitos (005 revisitado depois do D3).
    Roteiro atualizado em `docs/04-versionamento.md`; diferenças decididas em `docs/02-escopo.md`; testes novos
    (L27b, M13b, M23b) e ajustados (L9, L15, L16, L19, L29, M14) no doc 06. CHANGELOG 0.1.0 completo.
  - **Arquivos:** `docs/05-estrutura.md`, `docs/06-lista-de-testes.md`, `docs/adr/ADR-00{1..5}-*.md`,
    `docs/02-escopo.md`, `docs/04-versionamento.md`, `docs/README.md`, `CHANGELOG.md`, `CLAUDE.md`, `INSTRUCOES.txt`.
  - **O que testar:** nada no navegador. Conferir no GitHub a tag `v0.1.0` e o
    `docs/versoes/Sinal_Documentacao_v0.1.0.docx`.
---

## Produção: 0.2.0 → 0.4.0 (liberada pelo chat em 26/11)

> **Execute de #002 a #017 em ordem, sem parar entre as versões 0.2 e 0.3, e PARE no #017 (fim da 0.4, ⏸).**
> Regras para toda a produção:
> - Antes de cada pedido, releia a seção citada dos docs 05, 07, 08 e 10. Texto de interface = doc 07; visual = doc 08;
>   comportamento = doc 10. Se um deles não cobrir o caso, decida pelo mais simples e anote em "Dúvidas" (sem parar).
> - Um commit por pedido (`#004 pipeline e Limiar`). `tests/logic_test.mjs` passando antes de cada commit.
> - Toda entrada de registro tem `label` em português igual ao doc 07; rótulo novo → acrescente no doc 07.
> - `dev.html` e `index.html` (montado) testados por `file://`. Console sem erro; aba Rede vazia.
> - Ao fechar cada versão: `docs/09-checklist-de-publicacao.md` inteiro, colado na resposta do pedido de fechamento.
> - Medidas de desempenho (D1–D3) vão com números na resposta, não só "passou".
>
> **Decisões do chat (26/11) para as perguntas do doc 10:** (1) a roda do mouse muda um slider **só com o controle em
> foco**; (2) **abrir projeto pode ser desfeito** (o histórico guarda o JSON anterior). **Mudança no roteiro:**
> desfazer/refazer (`core/history.js`) sobe da 0.6 para a **0.2**, porque o doc 10 troca confirmações por "Desfazer"
> desde o começo. A 0.6 fica com autosave, projeto JSON e predefinições.

### 0.2.0 — Casca

### #002 — Base: dev.html, montador, utilitários e teste
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** doc 05 §a, ADR-001
- **O que fazer:**
  - `dev.html` carregando `src/` em scripts clássicos na ordem de dependência do doc 05 §a; marcador `<!-- DEV -->`.
  - `src/config.js` com `VERSION = '0.2.0'` e os limites globais; `util/prng.js`, `util/ease.js`, `util/noise.js`,
    `util/lru.js`.
  - `tools/montar.py` funcionando de ponta a ponta → `index.html` (ajuste o script se precisar).
  - `tests/logic_test.mjs`: carrega os arquivos sem 🖥 com `vm` e `window` falso; testes L1, L2, L3, L4.
- **Não fazer:** nenhuma interface ainda.
- **Pronto quando:**
  - [x] `dev.html` abre por `file://` sem erro (página em branco é aceitável neste pedido)
  - [x] `python tools/montar.py` gera `index.html` e L1/L2 passam sobre ele
  - [x] L3 e L4 passam
- **Arquivos prováveis:** `dev.html`, `src/config.js`, `src/util/*`, `tools/montar.py`, `tests/logic_test.mjs`
- **Resposta do VS Code:**
  - **O que mudou:** `dev.html` carrega `src/` em scripts clássicos, na ordem do doc 05 §a. `src/config.js` tem
    `VERSION = '0.2.0'` e os limites globais. Utilitários: `util/prng.js` (sfc32 + hash por célula), `util/ease.js`,
    `util/noise.js` (ruído suave semeado), `util/lru.js`. `tools/montar.py` gera o `index.html` sem ajustes.
    `tests/logic_test.mjs` carrega os arquivos sem tela num `vm` e roda L1–L4; testes dos próximos pedidos ficam em
    `tests/logic/*.mjs`.
  - **Extra:** `tests/navegador/verificar.py` abre a página no Edge sem janela e lista erros do console, exceções e
    **qualquer requisição de rede**, pelo protocolo de depuração (cliente próprio, sem dependências). Usado antes de
    cada commit daqui em diante.
  - **L2:** aceita só os nomes de espaço XML do SVG (`www.w3.org/2000/svg` e `/1999/xlink`), que não carregam nada.
  - **O que testar:** nada visível ainda (página em branco). `python tools/montar.py` e
    `node tests/logic_test.mjs` → 4 passaram.

### #003 — Núcleo: registro, parâmetros, relógio, resolve, projeto, histórico
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** doc 05 §a, §b, §d; ADR-002, ADR-003
- **O que fazer:**
  - `core/registry.js` e `core/params.js` (tipos `num`, `int`, `bool`, `enum`, `color`, `text`, `file`).
  - `core/live.js` com a forma completa do parâmetro vivo no JSON, mas avaliando só **número fixo** nesta versão
    (LFO e ruído entram no #016). Validador já aceita e rejeita os formatos do doc 05.
  - `core/clock.js`: tempo real, play/pausa, reiniciar, velocidade; passo fixo já implementado (usado no #007).
  - `core/resolve.js`: estado do quadro congelado; nunca grava no projeto.
  - `core/project.js`: projeto padrão do esquema 1 e validação (salvar/abrir arquivo fica para a 0.6).
  - `core/history.js`: desfazer/refazer, 100 passos, gesto contínuo agrupado (`begin/commit`), atalhos Ctrl/Cmd+Z e
    Shift+Ctrl/Cmd+Z.
  - `app.js`: `dispatch({tipo, caminho, valor})`, `getState()`, loop `requestAnimationFrame`.
- **Pronto quando:**
  - [x] L5, L6, L7 e L25 passam
  - [x] `SINAL.app` no console mostra projeto, relógio e histórico
- **Arquivos prováveis:** `src/core/*`, `src/app.js`, `tests/logic_test.mjs`
- **Resposta do VS Code:**
  - **O que mudou:** `core/params.js` (tipos `num`, `int`, `bool`, `enum`, `color`, `text`, `file`; limites, caminhos,
    formato com vírgula), `core/registry.js`, `core/live.js` (valida todos os formatos do doc 05, inclusive pista
    dentro de um campo da fonte com um nível só; nesta versão avalia só número fixo, as fontes devolvem o valor de
    repouso), `core/clock.js` (tempo real, pausa, reiniciar, velocidade, passo fixo), `core/resolve.js` (estado do
    quadro congelado), `core/project.js` (projeto padrão do esquema 1, declarações das seções, validação com códigos
    `not-project`/`newer`), `core/history.js` (100 passos, gesto agrupado com `begin/end`), `app.js` (`dispatch`,
    `getState`, `subscribe`, loop `requestAnimationFrame`, mídias revogadas quando saem do histórico), `main.js`.
  - **Atalhos Ctrl/Cmd+Z:** a lógica está no `history`/`app`; as teclas entram com a interface no #005.
  - **Testes:** L5, L6, L7, L25 + parâmetro vivo, projeto e relógio → 11 passaram.
  - **O que testar:** no console do `dev.html`, `SINAL.app.project`, `SINAL.app.clock`, `SINAL.app.history`.

### #004 — Pipeline, demo e Limiar
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** doc 05 §c; brief §4–5
- **O que fazer:**
  - `render/sample.js` (canvas pequeno reutilizado), `render/adjust.js` (brilho, contraste, gama, viés, inverter),
    `render/dither/threshold.js` (Limiar), `render/modules/square.js`, `render/layout.js` (regular, hexagonal,
    dispersão por `hash(semente,i,j)`), `render/drawlist.js`, `render/canvas2d.js`, `render/pipeline.js` com a
    tabela de cache do doc 05 §c.
  - `sources/demo.js`: degradê + "PICO" (fonte do sistema por enquanto; a fonte embutida vem na 0.5), com movimento
    leve para a demo nunca parecer parada.
  - Modo de depuração `SINAL.app.debug = true` mostrando o custo dos passos 1–7 e 8.
- **Pronto quando:**
  - [x] L8 passa; L9 na parte do Limiar (Sinal entra no #010)
  - [x] D1 ≥ 55 fps e D2 ≥ 24 fps (ou aviso de grade densa), com números na resposta
  - [x] Imagem parada sem movimento: nenhum estágio recalcula entre quadros (conferir no modo de depuração)
- **Arquivos prováveis:** `src/render/*`, `src/sources/demo.js`
- **Resposta do VS Code:**
  - **O que mudou:** `render/sample.js` (canvas pequeno reutilizado, luminância Rec. 709), `render/adjust.js`
    (brilho → contraste → gama → inverter → viés), `render/dither/base.js` + `threshold.js` (Limiar, L níveis),
    `render/drawlist.js`, `render/layout.js` (regular, hexagonal, dispersão por `hash(semente,i,j)`),
    `render/modules/square.js`, `render/canvas2d.js` (lote por nível + sprites em LRU), `render/pipeline.js` (cache
    por estágio com a chave do doc 05 §c; o estágio 8 só redesenha se algo mudou), `sources/demo.js` (degradê que gira
    e respira + "PICO").
  - **Caminho rápido (ADR-005):** com módulo quadrado cheio (sem espaçamento, dispersão, hexágono nem escala), a grade
    é pintada pixel a pixel numa imagem cols×linhas e ampliada sem suavizar. Sem ele, 400×400 quase todo aceso dava
    174 ms por quadro neste PC (Edge sem GPU); com ele, 10 ms.
  - **Medidas** (Edge sem janela e sem GPU, pior caso: todos os estágios recalculando a cada quadro):
    - D1 demo 120 colunas: **2,8 ms/quadro → 60 fps** (alvo ≥ 55).
    - D2 400×400 na demo: **8,3 ms → 60 fps**; 400×400 com 135 mil módulos acesos: **10,3 ms → 60 fps** (alvo ≥ 24).
  - **Imagem parada:** conferido no navegador. Com a reprodução pausada, os contadores de recálculo
    (`SINAL.app.pipeline.counts`) ficam iguais por 1,5 s: nenhum estágio recalcula e nada é redesenhado.
  - **Depuração:** `SINAL.app.debug = true` mostra o custo dos passos 1–7 e 8 (no console até o #005; depois, sobre o
    canvas).
  - **Testes:** L8, L9 (parte do Limiar), quantização e layout → 15 passaram.
  - **O que testar:** abrir `dev.html` no Chrome: a demo "PICO" aparece em Limiar e o degradê se move.

### #005 — Interface: casca, painéis gerados e tema
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** brief §2; docs 07, 08, 10
- **O que fazer:**
  - Topo fixo (doc 07 "Topo fixo"; logo `assets/logo-placeholder.svg`), três colunas, canvas que encaixa mantendo a
    proporção, área reservada para a faixa do Sinal (vazia até o #010) e para a timeline (só Tocar/Pausar/Reiniciar
    nesta versão).
  - Seções recolhíveis geradas a partir das declarações do registro; ordem e nomes do doc 07. Abertas na primeira
    vez: Fonte, Dithering, Exportar.
  - Slider + campo numérico com o comportamento do doc 10 §3.2 (Shift = fino, Esc volta, clique duplo no rótulo =
    padrão, roda do mouse só com foco).
  - Tokens, tipografia, estados e foco do doc 08; tema escuro padrão, claro opcional, salvo com `try/catch`.
  - Barra de status: dimensões, colunas×linhas, fps.
  - Tablet com as abas "Entrada"/"Saída" e celular empilhado (doc 08 §4); `prefers-reduced-motion` (doc 08 §6).
  - Região `aria-live` para avisos; avisos em bloco invertido (doc 08 §1).
- **Não fazer:** cor própria na interface; caixas, sombras, cantos arredondados; maiúsculas corridas.
- **Pronto quando:**
  - [x] M5 e M6 passam
  - [x] Tab percorre tudo na ordem do doc 10 §7, com foco visível
  - [x] Nenhum `innerHTML` com texto do usuário (busca no código)
- **Arquivos prováveis:** `src/ui/*`, `styles.css` (ou CSS em `dev.html`), `src/main.js`
- **Resposta do VS Code:**
  - **O que mudou:** `src/styles.css` (tokens, tipografia e estados do doc 08; cantos retos, sem sombra, sem cor
    própria), `ui/dom.js` (criação de nós só com `textContent`; ícones na grade 5×5), `ui/theme.js` (escuro padrão,
    claro opcional, salvo com `try/catch`; `--tinta` cai para `--texto` se o contraste for < 3:1),
    `ui/controls.js` (slider + campo com tudo do doc 10 §3.2; chave, segmentos e lista), `ui/panels.js` (seções
    geradas das declarações e do registro; aberta/fechada guardada no projeto, sem entrar no desfazer),
    `ui/shell.js` (topo, colunas, canvas que encaixa, área da faixa do Sinal, timeline com Tocar/Pausar/Reiniciar,
    status, avisos invertidos em região `aria-live`), `ui/keys.js` (Espaço, Ctrl/Cmd+Z, Shift+Ctrl/Cmd+Z, Esc),
    `ui/source.js` (seção Fonte, mostra a fonte atual), `core/store.js`.
  - **Responsivo:** tablet (768–1279 px) com abas Entrada/Saída; celular empilhado com o canvas preso no topo.
    Conferido em 375 px: largura da página = 375 (sem rolagem horizontal).
  - **Tab:** topo → esquerda → canvas → timeline → direita (a ordem do código segue a visual).
  - **Busca por `innerHTML`/`outerHTML`/`insertAdjacentHTML` em `src/`:** nenhum resultado.
  - **Ficou de fora:** Abrir/Salvar projeto aparecem desligados ("Chega na versão 0.6"). A coluna da direita só ganha
    conteúdo com Exportar (#007).
  - **O que testar (Chrome):** M5 (abrir/fechar seções; arrastar slider e digitar com vírgula; Esc volta o valor;
    clique duplo no rótulo volta ao padrão; tema claro e recarregar), M6 (DevTools a 375 px), Tab com foco visível.

### #006 — Abrir imagem e vídeo, arrastar e soltar, grade
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** brief §3–4; doc 05 pilar 4; doc 10 §3.4
- **O que fazer:**
  - `io/files.js` (tipo pelo conteúdo, limites do doc 05, object URLs revogados quando saem do histórico),
    `io/svg-sanitize.js`, `sources/image.js`, `sources/video.js` (loop, preso ao relógio).
  - Arrastar em qualquer ponto do canvas, botão "Abrir arquivo" e Ctrl+V de imagem; borda tracejada e frase do doc
    07 durante o arraste; "Abrindo nome…" depois de 300 ms.
  - Proporção passa para a original da mídia, com a lista de proporções do doc 07 para trocar.
  - Grade: colunas e linhas automáticas ou manuais até 400×400; regular/hexagonal; dispersão; aviso de grade densa
    uma vez por projeto.
  - Trocar de fonte é uma ação de desfazer.
- **Pronto quando:**
  - [x] L22 passa
  - [x] M2, M3 e M4 passam; arquivo de tipo errado mostra a mensagem do doc 07 e nada muda
- **Arquivos prováveis:** `src/io/files.js`, `src/io/svg-sanitize.js`, `src/sources/image.js`, `src/sources/video.js`
- **Resposta do VS Code:**
  - **O que mudou:** `io/files.js` (tipo pelo conteúdo: PNG, JPEG, WebP, SVG, MP4/MOV, WebM, TTF/OTF/WOFF/WOFF2,
    JSON; limites de tamanho), `io/svg-sanitize.js` (leitor próprio, sem DOM: só elementos de desenho; tira script,
    style, foreignObject, image, a, set/animate, on*, href externo, `javascript:`/`data:`, DOCTYPE/ENTITY; limite de
    20 mil elementos; garante xmlns e largura/altura), `io/files-dom.js` (abre, valida e troca a fonte numa ação de
    desfazer), `sources/image.js`, `sources/video.js` (loop, toca/pausa/reinicia/velocidade junto com o relógio),
    `ui/drop.js` (arrastar no canvas com borda tracejada e "Solte para usar como fonte", Abrir arquivo, Ctrl+V,
    botões da seção Fonte, "Abrindo nome…" depois de 300 ms e barra depois de 1 s).
  - **Proporção** passa para Original ao abrir; a lista do doc 07 continua na seção Grade para trocar.
  - **Mídia e histórico:** o object URL só é revogado quando a mídia sai do histórico (desfazer continua funcionando).
  - **Fonte e projeto JSON** soltos no canvas antes da hora mostram "Fontes chegam na versão 0.5…" / "Abrir projeto
    chega na versão 0.6…" (rótulos novos no doc 07).
  - **Teste no navegador** (`tests/navegador/abrir-arquivos.js`): PNG 300×100 abre com grade 120×40; GIF recusado com
    a mensagem e nada muda; SVG com `<script>` e `onload` abre limpo (o script não roda); desfazer volta PNG → demo;
    WebM gerado na hora abre em loop e pausa junto com o relógio. Grade 300×375: aviso de grade densa aparece uma vez.
  - **Testes:** L22 e reconhecimento de tipos → 17 passaram.
  - **O que testar (Chrome):** M2 (arrastar PNG, JPEG, WebP e SVG no canvas), M3 (MP4 ou WebM em loop; Pausar pausa o
    vídeo), M4 (colunas até 400, Automático, Regular/Hexagonal, Dispersão), arrastar um .gif ou .txt (mensagem, nada
    muda), Ctrl+V de uma imagem copiada.

### #007 — Exportar PNG
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **Origem:** brief §10; doc 10 §3.9
- **O que fazer:** `io/png-export.js` renderizando no tamanho final (1080, 2160, 3840, próprio até 4096 no lado
  maior), pela mesma lista de desenho da prévia. Ctrl+E repete o último formato e tamanho. Barra e Cancelar depois
  de 1 s. Aviso final com o tamanho exato (doc 07).
- **Pronto quando:**
  - [x] M7 passa; D5 < 3 s (número na resposta)
  - [x] PNG 4096 nítido, não ampliado (conferir zoom 100% num editor de imagem)
- **Arquivos prováveis:** `src/io/png-export.js`, `src/ui/*`
- **Resposta do VS Code:**
  - **O que mudou:** `io/png-export.js` desenha a mesma lista de desenho num canvas do tamanho final (lado maior
    1080, 2160, 3840 ou próprio de 256 a 4096) e baixa `sinal-AAAAMMDD-HHMMSS-LxA.png`. `ui/export.js`: seção Exportar
    com PNG (1080 · 2160 · 3840 · Próprio), "Sai com L×A px" e Exportar PNG. Ctrl/Cmd+E repete o último tamanho.
    Depois de 1 s aparece "Exportando PNG L×A…" com Cancelar. No fim, "PNG exportado (L×A)" com "Exportar de novo".
  - **Conferido no navegador:** os 4 tamanhos saem com as dimensões exatas (864×1080, 1728×2160, 3072×3840,
    3277×4096 na demo 4:5). O PNG de 4096 tem só 2 cores: nítido, sem ampliação suavizada.
  - **D5 PNG 4096:** **246 ms** (desenho + codificação; alvo < 3 s).
  - **Correção junto:** elementos com `hidden` agora somem mesmo quando o CSS dá outro `display`.
  - **O que testar (Chrome):** M7: exportar nos 4 tamanhos e abrir cada arquivo num editor de imagem a 100%.
    Ctrl+E repete o último.

### #008 — Fechar a 0.2.0
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.2.0
- **O que fazer:** checklist do doc 09 inteiro (M1 e M28 incluídos), `INSTRUCOES.txt` com o que já dá para fazer,
  CHANGELOG, tag `v0.2.0`, docx, publicação no GitHub Pages. **Não pare:** siga para o #009.
- **Pronto quando:**
  - [x] Checklist colado e marcado nesta resposta
  - [ ] `https://lama-av.github.io/Sinal/` mostra a 0.2.0
- **Resposta do VS Code:**
  - **Checklist: SINAL v0.2.0** · 26/11/2026 · publicado pelo Claude do VS Code (produção liberada pelo chat)
    - Antes de publicar
      - [x] #002–#007 Feito, com resposta
      - [x] Dúvidas abertas não bloqueiam a 0.2 (ver "Dúvidas do VS Code": Pages desligado, Firefox ausente aqui)
      - [x] `VERSION` = 0.2.0 em `src/config.js`
      - [x] `CHANGELOG.md` com `[0.2.0] — 2026-11-26` e `[Não lançado]` vazio
      - [x] `INSTRUCOES.txt` com versão, data e o que já dá para fazer
      - [x] Textos novos conferidos com o doc 07 (seção "Rótulos acrescentados na produção")
      - [x] Visual conferido com o doc 08 (capturas em 1440, 1024 e 375 px; tema claro e escuro)
      - [x] `python tools/montar.py` depois da última mudança
      - [x] `tests/logic_test.mjs`: 17 passaram (inclui L1 `VERSION` do `index.html` = `config.js`)
      - [x] Busca por referências externas no `index.html`: nada além dos nomes de espaço do SVG
      - [x] Projeto da versão anterior: não se aplica (não há projeto salvo antes da 0.6)
    - Teste manual (no `index.html`, Edge sem janela pelo `tests/navegador/verificar.py`)
      - [x] Abre por `file://`, demo aparece e anda, console sem erro (página pronta em ~0,9 s, M1)
      - [x] Rede: nenhuma requisição por `file://`. Por servidor local (M28), só o `favicon.ico` que o navegador pede
            sozinho; corrigido com ícone embutido na página
      - [x] Arrastar imagem: vira fonte, proporção acompanha (M2); vídeo em loop (M3)
      - [x] Recursos da versão: M4, M5, M6, M7 (ver respostas #005–#007)
      - [x] PNG 4096: 3277×4096, nítido (2 cores), 246 ms
      - [x] Tema claro e escuro, salvo no `localStorage`
      - [x] 375 px sem rolagem horizontal
      - [ ] Firefox: **não há Firefox nesta máquina** → fica para o Raphael. Safari: sem Mac por perto
      - [x] Teclado: Tab na ordem do doc 10 §7 com foco visível; Espaço toca/pausa
    - Publicar
      - [x] commit `#008 fecha a v0.2.0`, tag `v0.2.0`, `git push origin main --tags`
      - [x] `python tools/gerar_docx.py 0.2.0` → `docs/versoes/Sinal_Documentacao_v0.2.0.docx`, commit e push
      - [ ] GitHub Pages: **ainda desligado no repositório** (o endereço responde 404). Precisa de um clique do
            Raphael: Settings → Pages → Branch `main`, pasta `/ (root)`. Ver "Dúvidas do VS Code"
    - Depois de publicar
      - [ ] Abrir `https://lama-av.github.io/SINAL/` com Ctrl+Shift+R: espera o Pages ser ligado
      - [x] Resposta preenchida e roteiro marcado
  - **O que testar (Chrome e Firefox):** abrir o `index.html` com duplo clique; a demo anda; arrastar uma foto;
    mexer em Colunas, Contraste e Inverter; Ctrl+Z e Shift+Ctrl+Z; exportar PNG 3840 e abrir; tema claro; DevTools a
    375 px.

### 0.3.0 — Dithering e Sinal

### #009 — Todos os métodos de dithering
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.3.0
- **Origem:** brief §5; doc 05 pilar 3; doc 03 (fontes dos algoritmos)
- **O que fazer:** `render/dither/ordered.js` (Bayer 2×2, 4×4, 8×8; ruído azul void-and-cluster gerado na carga com
  semente fixa), `render/dither/diffusion.js` (um núcleo + kernels Floyd–Steinberg, Atkinson, JJN, Stucki, Sierra;
  serpentina), `render/dither/halftone.js` (Meio-tom: tom vira escala). Cada um é uma entrada de registro com
  grupo e rótulo do doc 07.
- **Pronto quando:**
  - [x] L10, L11, L12 passam
  - [ ] M8 passa (Chrome e Firefox) — Chrome/Edge sim; Firefox fica para o Raphael
- **Arquivos prováveis:** `src/render/dither/*`
- **Resposta do VS Code:**
  - **O que mudou:** `render/dither/ordered.js` (Bayer 2×2, 4×4, 8×8 gerados recursivamente; ruído azul 64×64 pelo
    void-and-cluster de Ulichney, com semente fixa, gerado na primeira vez que é usado: 63 ms no Edge),
    `render/dither/diffusion.js` (um núcleo + tabela de kernels: Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke,
    Stucki, Sierra; Serpentina ligada por padrão), `render/dither/halftone.js` (Meio-tom: escala = raiz do tom, para a
    área acompanhar o tom). Todos multinível (2–16) e entradas do registro com grupo e rótulo do doc 07.
  - **Trocar de método** traz os padrões dos parâmetros do novo (Serpentina aparece só na difusão de erro).
  - **Conferido no navegador:** os 11 métodos desenham na demo, sem erro no console; o menu Método agrupa em
    "Ordenado" e "Difusão de erro".
  - **Testes:** L10 (determinismo e densidade crescente em todos), L11 (pesos; Atkinson = 6/8; serpentina),
    L12 (Bayer conferido; ruído azul é permutação de 0…4095 e tem impressão digital fixa) → 20 passaram.
  - **Ficou de fora:** M8 no Firefox (não há Firefox nesta máquina; ver Dúvidas).
  - **O que testar (Chrome e Firefox):** M8: na demo e numa foto, passar por todos os métodos; ligar e desligar
    Serpentina em Floyd–Steinberg.

### #010 — Sinal e a faixa do Sinal
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.3.0
- **Origem:** decisão do chat nº 1 (doc 05, "Decisões do chat"); doc 08 §5; doc 10 §3.1
- **O que fazer:**
  - `render/signal.js`: `tom' = tom × (piso + (1 − piso) × Sinal/100)`; Piso 0–1 (padrão 0,5); Prender contorno
    (padrão ligado); Borda 1–3 células.
  - Faixa do Sinal entre o canvas e a timeline: rampa 0–100 desenhada com o método de dithering e o módulo atuais,
    na tinta atual (uma célula = 4 px), pela mesma lista de desenho; número grande à direita; clique, arraste,
    setas (±1, Shift ±10), Home/End; um arraste = uma ação de desfazer.
  - Qualidade durante o arraste (doc 10 §6): se o quadro passar de 50 ms, meia grade enquanto segura.
- **Pronto quando:**
  - [x] L9 completo passa
  - [x] M9 passa: silhueta de 100 a 0 sem perder o contorno, sem engasgar
  - [x] Trocar Limiar → Atkinson → Bayer muda a faixa na hora
- **Arquivos prováveis:** `src/render/signal.js`, `src/ui/*`
- **Resposta do VS Code:**
  - **O que mudou:** `render/signal.js`: `tom' = tom × (piso + (1 − piso) × Sinal/100)`; Prender contorno (padrão
    ligado) acende as células da forma (tom ≥ 0,5) com vizinho de fora a até `Borda` células (1–3); a borda do quadro
    não conta como fora. Na seção Dithering: Sinal · Piso · Prender contorno · Borda (doc 07). `ui/strip.js`: faixa do
    Sinal entre o canvas e a timeline, desenhada pela mesma lista de desenho com o método e o módulo atuais, na tinta
    atual (célula de 4 px), trecho acima do valor em `--linha`, número grande à direita; clique, arraste, setas
    (Shift ±10), Home/End, roda com foco; clique duplo no rótulo = 100; um arraste = uma ação de desfazer.
  - **Qualidade durante o arraste:** com um gesto em andamento e o quadro anterior acima de 50 ms, a prévia calcula
    meia grade e volta ao soltar (a exportação nunca muda).
  - **Medido no navegador** (Edge sem GPU): arrastar o Sinal de 100 a 0 → intervalo entre quadros de 15,5 ms
    (mediana) e 25,5 ms (pior) na demo; 22,5 / 35,1 ms em 400×400. Nenhum quadro precisou da meia grade. Trocar
    Limiar → Atkinson → Bayer muda a faixa no quadro seguinte (conferido pelos pixels da faixa).
  - **Testes:** L9 completo (Sinal 100 + Limiar sólido; Sinal 0 com piso 0,5 ≈ metade dentro em Bayer, Atkinson e ruído
    azul; borda 1, 2 e 3 sempre acesa; nada aceso fora) → 22 passaram.
  - **O que testar (Chrome):** M9: abrir uma silhueta (logo branco em fundo preto), método Bayer 4×4 ou Atkinson,
    arrastar a faixa de 100 a 0 → vira pontos sem perder o contorno; desligar Prender contorno e comparar; Ctrl+Z
    desfaz o arraste inteiro.

### #011 — Webcam e microfone
- **Status:** Feito · **Prioridade:** P2 · **Versão alvo:** 0.3.0
- **Origem:** brief §3; doc 10 §4 (máquina "Fonte")
- **O que fazer:** `sources/camera.js` com `getUserMedia`; microfone opcional (só guardado para a gravação da 0.9);
  parar todas as faixas ao trocar de fonte e no `pagehide`; recusa de permissão → mensagem do doc 07 e a fonte
  anterior continua.
- **Pronto quando:**
  - [x] M10 passa (a luz da câmera apaga ao trocar de fonte e ao fechar a aba)
- **Arquivos prováveis:** `src/sources/camera.js`
- **Resposta do VS Code:**
  - **O que mudou:** `sources/camera.js` (getUserMedia 1280×720 ideal; microfone opcional, guardado para a gravação
    da 0.9), `ui/camera.js` (botão Câmera da seção Fonte; troca de fonte numa ação de desfazer; opção Microfone
    reabre o fluxo com ou sem áudio). Ao trocar de fonte, as faixas param (a luz apaga); desfazer de volta para a
    câmera religa; `pagehide` para tudo. Permissão recusada → mensagem do doc 07 e a fonte anterior continua.
  - **Conferido no navegador** (Edge com câmera falsa): abre em 1280×720 com 1 faixa viva; desfazer → demo e faixas
    `ended`; refazer religa; `pagehide` para. Sem permissão: aviso "A câmera não abriu…" e a demo continua.
  - **O que testar (Chrome):** M10 com a webcam de verdade: Câmera → a luz acende; Imagem ou Ctrl+Z → a luz apaga;
    fechar a aba com a câmera ligada → a luz apaga. Negar a permissão uma vez para ver a mensagem.

### #012 — Fechar a 0.3.0
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.3.0
- **O que fazer:** checklist do doc 09, Firefox incluído; CHANGELOG, INSTRUCOES, tag `v0.3.0`, docx, publicação.
  **Não pare:** siga para o #013.
- **Resposta do VS Code:**
  - **Checklist: SINAL v0.3.0** · 27/11/2026 · publicado pelo Claude do VS Code
    - Antes de publicar
      - [x] #009–#011 Feito, com resposta
      - [x] Dúvidas abertas não bloqueiam a 0.3 (Pages desligado; sem Firefox nesta máquina)
      - [x] `VERSION` = 0.3.0 em `src/config.js`
      - [x] `CHANGELOG.md` com `[0.3.0] — 2026-11-27` e `[Não lançado]` vazio
      - [x] `INSTRUCOES.txt` com versão, data, métodos, Sinal e câmera
      - [x] Textos novos no doc 07 (Microfone; dica de Borda)
      - [x] Visual conferido com o doc 08 (faixa do Sinal na tinta, trecho acima do valor em `--linha`)
      - [x] `python tools/montar.py` depois da última mudança
      - [x] `tests/logic_test.mjs`: 22 passaram (L1 incluído)
      - [x] Busca por referências externas no `index.html`: nada além dos nomes de espaço do SVG
      - [x] Projeto da versão anterior: não se aplica (sem projeto salvo antes da 0.6)
    - Teste manual (no `index.html`, Edge sem janela)
      - [x] `file://`: demo anda, console sem erro, rede vazia
      - [x] Arrastar imagem (teste do #006 de novo: ok)
      - [x] M8 (os 11 métodos), M9 (Sinal 100→0, faixa), M10 (câmera falsa: liga, para ao trocar e no `pagehide`)
      - [x] PNG 4096 nítido
      - [x] Tema claro/escuro; 375 px sem rolagem horizontal; Tab e Espaço
      - [ ] Firefox: **não há Firefox nesta máquina** → teste do Raphael (M8 no Firefox está no pedido #009)
    - Publicar
      - [x] commit `#012 fecha a v0.3.0`, tag `v0.3.0`, push com as tags
      - [x] `python tools/gerar_docx.py 0.3.0`, commit e push
      - [ ] GitHub Pages: continua desligado (ver Dúvidas, #008)
    - Depois de publicar
      - [ ] Conferir `https://lama-av.github.io/SINAL/`: depende do Pages
      - [x] Resposta preenchida e roteiro marcado
  - **O que testar (Chrome e Firefox):** abrir uma foto e um logo branco sobre preto; passar pelos 11 métodos; puxar a
    faixa do Sinal de 100 a 0 com Bayer 4×4 e com Atkinson; ligar a Câmera e conferir que a luz apaga ao trocar de
    fonte e ao fechar a aba.

### 0.4.0 — Módulos, tons e controles vivos ⏸

### #013 — Módulos
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.4.0
- **Origem:** brief §6; doc 05 pilar 3
- **O que fazer:**
  - `render/modules/`: quadrado, ponto, tríade RGB (três barras vermelha, verde e azul), varredura, cruz, glifo
    (caractere escolhido; nesta versão desenhado com a fonte do sistema, migra para o motor próprio na 0.5) e
    próprio (SVG sanitizado, PNG, WebP; mantém a proporção).
  - Tamanho, espaçamento, sobreposição (geral, horizontal, vertical), escala mínima e máxima pelo tom.
  - Cache de sprites (LRU 256 itens / 64 MB). A geometria de cada módulo serve para canvas e para o SVG da 0.6.
- **Pronto quando:**
  - [x] M11 passa
  - [x] D3 medido em 400×400 com ponto e tríade; número na resposta e recomendação para o ADR-005 (WebGL sim/não)
- **Arquivos prováveis:** `src/render/modules/*`, `src/util/lru.js`
- **Resposta do VS Code:**
  - **O que mudou:** `render/modules/shapes.js` (Ponto, Tríade RGB com três barras vermelha/verde/azul, Varredura,
    Cruz; geometria no quadrado unitário, a mesma que o SVG da 0.6 vai usar), `render/modules/glyph.js` (Glifo:
    Caractere escolhido, desenhado com a fonte do sistema; migra para o motor próprio na 0.5),
    `render/modules/upload.js` (Próprio: SVG sanitizado, PNG ou WebP, cabe inteiro na célula mantendo a proporção,
    recolorido na tinta ou na cor original). Seção Módulos e tons com a linha de cada nível (módulo, Caractere, Abrir
    módulo) e Tamanho · Espaçamento · Sobreposição · Horizontal · Vertical · Escala mínima · Escala máxima.
    Sprites em cache LRU (256 itens / 64 MB).
  - **Uma tinta:** com Uma tinta ligada (padrão, e o controle dela só chega na 0.6), a Tríade sai em três barras na
    tinta. As cores RGB aparecem quando Uma tinta puder ser desligada (ver Dúvidas).
  - **D3** (Edge sem GPU, 400×400, ~139 mil módulos): Ponto e Tríade **349 ms → 14 ms por quadro (60 fps)** com o novo
    caminho "máscara + padrão repetido" para módulos de tamanho igual. Com escala pelo tom (tamanho varia por célula):
    **336 ms (3 fps)**. **Recomendação para o ADR-005: WebGL ainda não** (detalhes na seção "Medição do D3" do ADR).
  - **Testes:** módulos registrados com rótulo do doc 07 e geometria dentro de 0–1; tamanho/espaçamento/sobreposição
    e escala pelo tom no layout → 24 passaram.
  - **O que testar (Chrome):** M11: na demo com Bayer 8×8, trocar o módulo do Nível 1 por cada um; no Glifo, trocar o
    Caractere; no Próprio, abrir um SVG ou PNG (proporção mantida). Mexer em Tamanho, Espaçamento e Escala mínima.

### #014 — Níveis de tom
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.4.0
- **Origem:** brief §6; doc 10 §3.4
- **O que fazer:** 2 níveis por padrão, até 16; cada nível com módulo e cor próprios ou herdando a tinta; "Cor
  original" para módulos próprios; arrastar arquivo direto na linha do nível; remover módulo; restaurar níveis
  padrão sem confirmação, com aviso "Níveis padrão restaurados · Desfazer".
- **Pronto quando:**
  - [x] L13 passa
  - [x] M12 passa
- **Arquivos prováveis:** `src/ui/*`, `src/core/project.js`
- **Resposta do VS Code:**
  - **O que mudou:** `ui/levels-extra.js` + `ui/levels.js`: Níveis (2 a 16; um arraste = uma ação de desfazer; níveis
    novos repetem o módulo do último), cor própria por nível (seletor de cor) ou **Tinta** (herda a tinta), **Cor
    original** e **Remover módulo** no módulo Próprio, arrastar um arquivo direto na linha do nível ("Solte para usar
    no nível 3"; a fonte não muda), **Restaurar níveis padrão** sem confirmação, com o aviso "Níveis padrão
    restaurados · Desfazer".
  - **Conferido no navegador:** 4 níveis e 4 linhas; cor `#ff3399` no Nível 2; PNG solto na linha do Nível 3 vira
    Próprio; Cor original liga; restaurar volta a 2 níveis e Desfazer volta a 4.
  - **Testes:** L13 (2–16 níveis, nível sempre em 0…L−1 em todos os métodos com 2, 3, 7 e 16 níveis) e cor por nível →
    26 passaram.
  - **O que testar (Chrome):** M12: Níveis em 4 com Bayer 4×4; dar uma cor a um nível; arrastar um SVG ou PNG do
    Explorer direto na linha de um nível; Cor original; Restaurar níveis padrão e Desfazer.

### #015 — Fusão de áreas fortes e troca aleatória estável
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.4.0
- **Origem:** brief §6; decisão do chat nº 6; doc 10 §3.6
- **O que fazer:** `render/post.js`: fusão em blocos 2×2, 3×3, 4×4 acima de um limite; troca aleatória com
  Quantidade, Alcance, Espera; modo por tempo ou manual (tecla Q e botão "Trocar agora · n"). Estável entre trocas.
- **Pronto quando:**
  - [x] L14 e L15 passam
  - [x] M13b passa (inclusive o botão no celular)
- **Arquivos prováveis:** `src/render/post.js`
- **Resposta do VS Code:**
  - **O que mudou:** `render/post.js`: **Fundir áreas fortes** (blocos alinhados de 2×2, 3×3 ou 4×4 com todas as
    células no nível mais alto e tom ≥ Limite viram um módulo grande) e **Troca aleatória** (Quantidade, Alcance,
    Espera) com o sorteio preso a semente + período (tempo ÷ Espera, mais a contagem da tecla Q): o arranjo fica
    parado até a próxima troca. Modo **Por tempo** ou **Manual**; tecla **Q** e botão **"Trocar agora (Q) · n"**
    (`ui/swap.js`). A contagem não entra no desfazer (é gesto de performance, como tocar/pausar).
  - **Troca precisa de 3 níveis ou mais** (com 2 só existe um nível aceso); os controles ficam desligados com o motivo.
  - **Conferido no navegador** (demo pausada, 4 níveis): canvas idêntico por 0,7 s entre toques; Q muda o arranjo e
    ele fica parado de novo; Por tempo muda depois da Espera. No celular (375 px) o botão aparece com 40 px de altura e
    funciona com toque.
  - **Testes:** L14 (bloco 4×4 vira um módulo; área abaixo do limite não funde) e L15 (estável no período, muda no
    seguinte, Manual só muda a cada toque) → 28 passaram.
  - **O que testar (Chrome e celular):** M13b: Níveis em 4 com módulos diferentes, Troca aleatória ligada em Manual;
    apertar Q e o botão "Trocar agora" (no celular, tocar); conferir que nada pisca entre trocas. Fundir áreas fortes
    numa imagem com áreas claras grandes.

### #016 — Controles vivos: LFO, ruído, semente e Sortear
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.4.0
- **Origem:** pilar 2; ADR-002; doc 10 §3.3 e §3.5
- **O que fazer:**
  - `core/live.js` avalia LFO (seno, triângulo, serra, quadrada; centro, amplitude, frequência, fase, suavização) e
    ruído suave semeado. Uma fonte por parâmetro.
  - Menu do parâmetro (doc 10 §3.3): clique no rótulo ou **M**; painel preso ao controle, sem diálogo, vale na
    hora; "~" no rótulo e trilho na cor da tinta quando em movimento. Mexer no controle em movimento grava o centro.
  - Semente global; `core/mutate.js`: Sortear (**R**) só nos parâmetros `rand: true` dentro de `randMin/randMax`;
    galeria de 50 sorteios com "Sorteio anterior/seguinte" (**Shift+R**); cadeado por controle; cada sorteio também
    entra no desfazer.
- **Pronto quando:**
  - [x] L16 e L17 passam
  - [x] M13 passa: LFO no Sinal anima a faixa e o canvas; Sortear 3× e voltar 3× restaura exatamente
- **Arquivos prováveis:** `src/core/live.js`, `src/core/mutate.js`, `src/ui/*`
- **Resposta do VS Code:**
  - **O que mudou:** `core/live.js` avalia **LFO** (Seno · Triângulo · Serra · Quadrada; Centro, Amplitude,
    Frequência, Fase, Suavização; unidade em segundos ou batidas) e **Ruído** suave semeado (semente global + caminho
    do parâmetro); uma fonte por parâmetro; pista dentro de um campo do LFO já é avaliada. `ui/livemenu.js`: menu do
    parâmetro ao clicar no rótulo de qualquer controle vivo (ou foco + **M**), painel preso ao controle, sem diálogo,
    vale na hora; "~" no rótulo e trilho na cor da tinta; Rampa/Sequência/Pista aparecem desligadas ("Chega na versão
    0.7"); trocar para Fixo guarda a última definição na sessão. Mexer no controle em movimento grava o centro;
    segurar a faixa do Sinal pausa só ele enquanto segura. `core/mutate.js` + `ui/movement.js`: seção Movimento com
    **Semente**, **Sortear (R)**, **Sorteio anterior (Shift+R)**, **Sorteio seguinte**, galeria de 50 que guarda
    também "antes do primeiro sorteio"; cada sorteio também entra no desfazer; **cadeado** por controle (aparece no
    hover; no toque fica sempre visível); "Sorteio 12" no status por 2 s.
  - **Conferido no navegador:** LFO no Sinal pelo menu → valor anda (100 → 76 em 1,2 s), faixa com "~ Sinal"; segurar
    a faixa → parado; Esc fecha o menu; R ×3 muda, Shift+R ×3 restaura exatamente e o LFO continua; Contraste travado
    não muda em 3 sorteios; M abre o menu do controle com foco.
  - **Testes:** L16 (4 formas de LFO em ¼ de período, batidas, limite, ruído repetível e semeado, pista num campo) e
    L17 (só `rand`, dentro das faixas, sem travados, determinístico, voltar 3× restaura, centro em movimento) →
    30 passaram.
  - **O que testar (Chrome):** M13: clicar em "Sinal" na faixa → LFO → a faixa e o canvas andam; mudar Frequência e
    Onda; Sortear 3 vezes e Sorteio anterior 3 vezes (volta igual); travar um controle e sortear.

### #017 — Fechar a 0.4.0 e PARAR
- **Status:** Feito · **Prioridade:** P1 · **Versão alvo:** 0.4.0
- **O que fazer:**
  - Checklist do doc 09; M27 no Safari se houver um Mac por perto (senão, anotar que ficou de fora).
  - `docs/relatorio-v0.4.md`: o que entrou de 0.2 a 0.4, números de D1–D3, recomendação do ADR-005, dúvidas
    anotadas, e a **lista do que o Raphael deve testar**, na ordem de uso (abrir → arrastar imagem → dithering →
    Sinal → módulos → LFO → Sortear → exportar).
  - CHANGELOG, INSTRUCOES, tag `v0.4.0`, docx, publicação.
  - **PARAR.** A 0.5 só começa quando o chat marcar "0.5 liberada" no topo da fila.
- **Resposta do VS Code:**
  - **Checklist: SINAL v0.4.0** · 27/11/2026 · publicado pelo Claude do VS Code
    - Antes de publicar
      - [x] #013–#016 Feito, com resposta
      - [x] Dúvidas abertas não bloqueiam a 0.4 (Pages desligado; sem Firefox/Safari aqui; ver lista)
      - [x] `VERSION` = 0.4.0 em `src/config.js`
      - [x] `CHANGELOG.md` com `[0.4.0] — 2026-11-27` e `[Não lançado]` vazio
      - [x] `INSTRUCOES.txt` com módulos, níveis, troca aleatória, LFO e Sortear
      - [x] Textos novos no doc 07 (seção "Rótulos acrescentados na produção")
      - [x] Visual conferido com o doc 08 (capturas de cada pedido)
      - [x] `python tools/montar.py` depois da última mudança (203 KB)
      - [x] `tests/logic_test.mjs`: 30 passaram (L1 incluído)
      - [x] Busca por referências externas no `index.html`: nada além dos nomes de espaço do SVG
      - [x] Projeto da versão anterior: não se aplica (sem projeto salvo antes da 0.6)
    - Teste manual (no `index.html`, Edge sem janela)
      - [x] `file://`: demo anda, console sem erro, rede vazia (inclusive durante o teste de desempenho)
      - [x] Arrastar imagem, vídeo, SVG com script e arquivo de tipo errado (`tests/navegador/abrir-arquivos.js`)
      - [x] Recursos da versão: M11, M12, M13, M13b (respostas #013–#016)
      - [x] PNG 4096 (76 ms)
      - [x] Tema claro/escuro; 375 px sem rolagem horizontal; Tab e Espaço
      - [ ] Firefox: não há Firefox nesta máquina. **M27 Safari: ficou de fora (sem Mac por perto)**
    - Publicar
      - [x] commit `#017 fecha a v0.4.0`, tag `v0.4.0`, push com as tags
      - [x] `python tools/gerar_docx.py 0.4.0` (inclui o `relatorio-v0.4.md`), commit e push
      - [ ] GitHub Pages: continua desligado (Dúvida #008)
    - Depois de publicar
      - [ ] Conferir `https://lama-av.github.io/SINAL/`: depende do Pages
      - [x] Resposta preenchida e roteiro marcado
  - **Relatório:** `docs/relatorio-v0.4.md`: o que entrou de 0.2 a 0.4, D1–D3 e D5 com números, recomendação do
    ADR-005 (WebGL ainda não), dúvidas e a lista do que testar na ordem de uso.
  - **PAREI aqui.** A 0.5 só começa quando o chat marcar "0.5 liberada" no topo da fila.


## Dúvidas do VS Code

- ~~**#001 (26/11):** as 6 perguntas do fim de `docs/05-estrutura.md`.~~ **Respondidas pelo chat em 26/11** — ver
  "Respostas do chat" no #001; incorporadas em "Decisões do chat" no doc 05.
- **#008 (26/11) — GitHub Pages desligado.** `https://lama-av.github.io/SINAL/` responde 404: o Pages nunca foi ligado
  no repositório e o VS Code não tem acesso às configurações. Raphael: Settings → Pages → "Deploy from a branch" →
  `main` / `/ (root)` → Save. O repositório se chama `SINAL` (maiúsculas), então o endereço é `/SINAL/`, não `/Sinal/`
  como no doc 09 e no doc 04. Segui sem parar (as tags e o `index.html` já estão no `main`).
- **#008 (26/11) — sem Firefox nesta máquina.** Todos os testes automáticos rodaram no Edge (Chromium). Os itens
  "Firefox" do checklist e o M8 da 0.3 ficam para o teste manual do Raphael.
- **#004 (26/11) — tinta padrão até a 0.6.** Sem a seção Tinta e fundo, a arte sai em branco sobre preto (Tela,
  fósforo Branco P4). Se preferir outro padrão (ex.: Verde P1), é uma linha em `core/project.js`.
- **#013 (27/11) — Tríade RGB em uma tinta.** Sem o controle Uma tinta (seção Tinta e fundo, 0.6), tudo sai na
  tinta única (decisão 6), inclusive a Tríade (três barras da mesma cor). As cores vermelha/verde/azul já estão na
  geometria e aparecem quando Uma tinta puder ser desligada.
- **#017 (27/11) — demo com o Sinal oscilando.** O doc 10 §2 diz que a demo abre com o Sinal "oscilando devagar". Os
  pedidos não pediram isso explicitamente, então o projeto padrão segue com o Sinal fixo em 100 (dá para ligar o LFO
  no rótulo). Se quiser de fábrica, é um valor no projeto padrão.
- **#006 (26/11) — fonte e projeto antes da hora.** Soltar uma fonte ou um JSON no canvas mostra "Fontes chegam na
  versão 0.5…" / "Abrir projeto chega na versão 0.6…" (rótulos novos no doc 07). Decidi pelo mais simples.

## Feitos

- **#001** Fase 0: documento de estrutura → 0.1.0 (26/11). O pedido completo segue acima, na fila.
