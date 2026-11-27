# Documentação do SINAL

Leia na ordem se estiver chegando agora. Cada arquivo começa pela conclusão. Estado atual: **0.4.0** (módulos, tons e controles vivos; pausa para teste).

| # | Documento | Resumo |
| --- | --- | --- |
| 01 | [Conceito](01-conceito.md) | Para quê, Tela/Papel, princípios, fluxo, relação com Motor KV e Grão |
| 02 | [Escopo](02-escopo.md) | O que entra, diferenças entre os dois briefs, o que fica fora |
| 03 | [Referências e licenças](03-referencias-e-licencas.md) | Algoritmos, formatos, fontes OFL candidatas |
| 04 | [Versionamento](04-versionamento.md) | Regras de versão, git/GitHub, roteiro 0.1 → 1.0, perguntas em aberto |
| 05 | [Estrutura](05-estrutura.md) | Módulos, projeto JSON, render por quadro, relógio, vídeo/SVG, riscos, os 4 pilares, roteiro |
| 06 | [Lista de testes](06-lista-de-testes.md) | Testes de lógica (Node), roteiro manual por versão, desempenho |
| 07 | [Textos da interface](07-textos-da-interface.md) | Voz, vocabulário, rótulos de cada região, mensagens, atalhos |
| 08 | [Direção visual](08-direcao-visual.md) | Cor, tipografia, grade, layout, faixa do Sinal, estados, piso de qualidade |
| 09 | [Checklist de publicação](09-checklist-de-publicacao.md) | Antes, durante e depois de publicar no GitHub Pages; quando e como voltar atrás |
| 10 | [Design de interação](10-design-de-interacao.md) | Postura, arco da sessão, microinterações, máquinas de estado, desfazer no lugar de confirmar, tempo de resposta |

## Relatórios

[relatorio-v0.4.md](relatorio-v0.4.md) — produção 0.2 → 0.4: o que entrou, desempenho, dúvidas e o que testar.

## Briefs originais

[prompt-sinal.txt](brief/prompt-sinal.txt) (fonte da verdade) · [prompt-base-dithering.txt](brief/prompt-base-dithering.txt) (referência).

## Decisões de arquitetura (ADRs)

| ADR | Título | Status |
| --- | --- | --- |
| [000](adr/ADR-000-template.md) | Modelo para novos ADRs | — |
| [001](adr/ADR-001-arquivo-unico.md) | Um arquivo HTML montado a partir de módulos | Aceito |
| [002](adr/ADR-002-parametro-vivo.md) | Parâmetro vivo | Aceito |
| [003](adr/ADR-003-registro-de-estagios.md) | Registro de estágios (dithering modular) | Aceito |
| [004](adr/ADR-004-fonte-variavel.md) | Leitura de fonte variável (fvar, contornos, WOFF2) | Aceito |
| [005](adr/ADR-005-render.md) | Render em canvas 2D (WebGL só se a medição pedir) | Aceito (revisitar na 0.4) |

## Documento de cada versão (.docx)

[versoes/](versoes/) — gerado por `python tools/gerar_docx.py X.Y.Z`. Nunca sobrescrever.
