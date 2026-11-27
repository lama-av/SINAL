# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versões seguem `MAIOR.MENOR.CORREÇÃO`
(regras em [docs/04-versionamento.md](docs/04-versionamento.md)).

## [Não lançado]

## [0.4.0] — 2026-11-27

Módulos, tons e controles vivos: 7 módulos, 2–16 níveis, fusão e troca aleatória, LFO e ruído em qualquer controle, Semente e Sortear.

### Adicionado
- Módulos Ponto, Tríade RGB, Varredura, Cruz, Glifo e Próprio (SVG/PNG/WebP); Tamanho, Espaçamento, Sobreposição e Escala pelo tom; caminho rápido por padrão para módulos de tamanho igual (#013).
- Níveis de tom de 2 a 16, cor própria ou a tinta, Cor original, Remover módulo, arrastar arquivo na linha do nível, Restaurar níveis padrão com Desfazer (#014).
- Fundir áreas fortes (blocos 2×2, 3×3, 4×4) e Troca aleatória estável por tempo ou manual, com a tecla Q e o botão Trocar agora (#015).
- Controles vivos: LFO e Ruído em qualquer controle pelo menu do parâmetro (clique no rótulo ou M); Semente, Sortear (R) com galeria de 50, Sorteio anterior/seguinte (Shift+R) e cadeado por controle (#016).

### Mudado
- Fechamento da 0.4.0 com o checklist do doc 09 e o relatório da produção (`docs/relatorio-v0.4.md`) (#017).
- Verificador do navegador encerra o Edge com todos os processos filhos (antes, sobravam instâncias abertas).

## [0.3.0] — 2026-11-27

Dithering e Sinal: os 11 métodos, o Sinal com piso e contorno preso, a faixa do Sinal e a câmera.

### Adicionado
- Todos os métodos de dithering: Bayer 2×2/4×4/8×8, Ruído azul (void-and-cluster gerado na carga), Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Sierra com Serpentina, e Meio-tom (#009).
- Sinal com Piso e Prender contorno (Borda 1–3) e a faixa do Sinal desenhada com o método e o módulo atuais, com clique, arraste e teclado (#010).
- Câmera como fonte, com Microfone opcional; câmera e microfone param ao trocar de fonte e ao fechar a página (#011).

### Mudado
- Fechamento da 0.3.0 com o checklist do doc 09 (#012).

## [0.2.0] — 2026-11-26

Casca: primeira versão que abre. Demo andando, interface completa, imagem e vídeo, grade, ajustes, Limiar, desfazer e PNG.

### Adicionado
- `docs/07-textos-da-interface.md`: voz, vocabulário, rótulos de todas as regiões, mensagens de referência e atalhos.
- `docs/08-direcao-visual.md`: tokens de cor e tipografia, grade de 4 px, layout desktop/tablet/mobile e a faixa do
  Sinal desenhada com o dithering atual.
- `docs/09-checklist-de-publicacao.md`: lista para cada versão (antes, teste manual, publicar, depois) e como voltar
  atrás.
- `docs/10-design-de-interacao.md`: postura, arco da sessão, 11 microinterações, máquinas de estado (fonte,
  reprodução, gravação, ZIP), desfazer no lugar de confirmar, metas de tempo de resposta, teclado e toque.
- Doc 07 alinhado ao 10: confirmações viraram avisos com Desfazer; "Sorteio anterior/seguinte"; atalhos M e Shift+R.
- `HANDOFF.md` e `CLAUDE.md` apontam para os quatro documentos.
- Base do código: `dev.html`, `src/config.js` (versão 0.2.0), utilitários (`prng`, `ease`, `noise`, `lru`), testes L1–L4 e verificação automática no navegador (#002).
- Núcleo: registro de estágios, parâmetros declarados, parâmetro vivo (formato completo), relógio único, estado do quadro congelado, projeto do esquema 1 e desfazer/refazer com gesto agrupado (#003).
- Cadeia de render com cache por estágio, demo inicial (degradê + "PICO"), Limiar, módulo Quadrado, caminho rápido para quadrados cheios e modo de depuração (#004).
- Interface: topo fixo, três colunas, seções recolhíveis geradas pelas declarações, slider + campo numérico, tema escuro/claro, abas no tablet, tudo empilhado no celular, avisos em bloco invertido (#005).
- Abrir imagem e vídeo por arrastar e soltar, botão ou Ctrl+V; tipo reconhecido pelo conteúdo; SVG sanitizado; vídeo em loop preso ao relógio; troca de fonte com desfazer; aviso de grade densa uma vez (#006).
- Exportar PNG no tamanho final (1080, 2160, 3840 ou próprio até 4096 no lado maior), Ctrl/Cmd+E repete o último, barra e Cancelar depois de 1 s (#007).

### Mudado
- Fechamento da 0.2.0 com o checklist do doc 09; ícone da aba embutido (nenhuma requisição de favicon) (#008).
- **Produção liberada:** pedidos #002–#017 (0.2.0 → 0.4.0) no `HANDOFF.md`, com parada no #017.
- Desfazer/refazer sobe da 0.6 para a 0.2 (doc 10 troca confirmações por Desfazer). L25 e M21 valem desde a 0.2.
- Decididas as duas perguntas do doc 10: roda do mouse só com foco; abrir projeto pode ser desfeito.

## [0.1.0] — 2026-11-26

Fase 0: documento de estrutura (pedido #001). Sem código de interface. **Aprovada no chat em 26/11.**

### Adicionado
- `docs/05-estrutura.md`: módulos do código, projeto JSON (`schema: 1`) com limites, render por quadro e cache,
  relógio e pistas, exportação de vídeo e SVG, riscos do navegador, os 4 pilares, proposta de roteiro e 6 perguntas.
- `docs/06-lista-de-testes.md`: 29 testes de lógica, 28 testes manuais e 5 medidas de desempenho, cada um com a
  versão em que passa a valer.
- ADR-002 (parâmetro vivo), ADR-003 (registro de estágios), ADR-004 (fonte variável), ADR-005 (render), todos
  propostos.
- Protótipo `tests/prototipos/ler-fvar.mjs`: lê `fvar`, `STAT` e instâncias em < 1 ms (Bahnschrift, Globotipo).

### Mudado
- ADR-001 aceito, com a ordem dos scripts e o padrão de cada arquivo.
- Janela do tubo sem BroadcastChannel (o editor abre e desenha na janela), por causa de `file://`.
- Respostas do chat incorporadas ao doc 05, aos ADRs 002–005 (agora aceitos), ao roteiro e à lista de testes:
  Sinal com piso ajustável 0–1 e "prender contorno" (1–3 células); uma fonte de movimento por parâmetro, com pista
  em um campo da fonte (um nível); feedback e `mod` por luminância na 0.7, `mod` por áudio na 0.9; WebCodecs na 1.1
  (ZIP de PNGs é o caminho exato da 1.0); WOFF2 recusada com mensagem; tecla Q e "Trocar agora" na 0.4; trocar
  caractere por imagem fica fora.
- Roteiro: núcleo dos pilares 2 e 3 na 0.2; LFO, ruído e Sortear na 0.4.
- Pedido #001 (Fase 0) reforçado com os 4 pilares: fonte variável, controles generativos estilo Motor KV
  (parâmetro vivo, semente, Sortear, feedback a decidir), dithering modular (registro de estágios) e
  importar/exportar. `CLAUDE.md` e `docs/02-escopo.md` ganharam a seção dos pilares.

## [0.0.0] — 2026-11-26

Esqueleto do repositório, no mesmo modelo do Grão.

### Adicionado
- Estrutura de pastas: `src/`, `docs/` (com `adr/`, `brief/`, `versoes/`), `tests/`, `tools/`, `setup/`, `assets/`.
- `README.md`, `CLAUDE.md` (regras e 13 decisões), `HANDOFF.md` (fila com o pedido #001, Fase 0), `CONTRIBUTING.md`,
  `INSTRUCOES.txt`.
- Documentos: 01 Conceito, 02 Escopo, 03 Referências e licenças, 04 Versionamento.
- ADR-000 (modelo) e ADR-001 (um arquivo HTML montado a partir de módulos — proposto).
- Briefs originais guardados em `docs/brief/`.
- `tools/gerar_docx.py` (docx de cada versão) e `tools/montar.py` (esqueleto do montador do arquivo único).
- Placeholder do logo: quadrado 5×5 em `assets/logo-placeholder.svg`.
- `docs/versoes/Sinal_Documentacao_v0.0.0.docx`.
