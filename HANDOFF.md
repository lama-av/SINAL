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
5. Ao fechar uma versão: `VERSION` em `src/config.js`, `CHANGELOG.md`, `INSTRUCOES.txt`, tag git `vX.Y.Z` e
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

> **Estado (26/11):** 0.1.0 fechada (Fase 0 aprovada). Próximo: **0.2.0**, quando o chat escrever o pedido. Nada de
> código antes disso. **Os 4 pilares** (fonte variável, controles generativos estilo Motor KV,
> dithering modular, importar/exportar) estão no #001 e valem para todos os pedidos seguintes.

### Roteiro (resumo; detalhes em `docs/04-versionamento.md`)

| Versão | Nome | Situação |
| --- | --- | --- |
| 0.1.0 | Fase 0 — documento de estrutura | **Feita** (#001) ⏸ |
| 0.2.0 | Casca: núcleo (registro, parâmetros, relógio), interface, demo, grade, imagem, Limiar, PNG | Roteiro |
| 0.3.0 | Dithering completo e Sinal | Roteiro |
| 0.4.0 | Módulos e tons; LFO, ruído, Sortear, tecla Q | Roteiro ⏸ |
| 0.5.0 | Texto variável (fvar), mapa de pixel, máscara | Roteiro |
| 0.6.0 | Tinta e fundo, SVG, projeto JSON, desfazer | Roteiro ⏸ (fim da Fase 1) |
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

## Dúvidas do VS Code

- ~~**#001 (26/11):** as 6 perguntas do fim de `docs/05-estrutura.md`.~~ **Respondidas pelo chat em 26/11** — ver
  "Respostas do chat" no #001; incorporadas em "Decisões do chat" no doc 05.

## Feitos

- **#001** Fase 0: documento de estrutura → 0.1.0 (26/11). O pedido completo segue acima, na fila.
