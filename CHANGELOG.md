# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Versões seguem `MAIOR.MENOR.CORREÇÃO`
(regras em [docs/04-versionamento.md](docs/04-versionamento.md)).

## [Não lançado]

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
