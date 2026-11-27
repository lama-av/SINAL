# Documentação do SINAL

Leia na ordem se estiver chegando agora. Cada arquivo começa pela conclusão. Estado atual: **0.0.0** (esqueleto).

| # | Documento | Resumo |
| --- | --- | --- |
| 01 | [Conceito](01-conceito.md) | Para quê, Tela/Papel, princípios, fluxo, relação com Motor KV e Grão |
| 02 | [Escopo](02-escopo.md) | O que entra, diferenças entre os dois briefs, o que fica fora |
| 03 | [Referências e licenças](03-referencias-e-licencas.md) | Algoritmos, formatos, fontes OFL candidatas |
| 04 | [Versionamento](04-versionamento.md) | Regras de versão, git/GitHub, roteiro 0.1 → 1.0, perguntas em aberto |
| 05 | Estrutura | _Fase 0 (pedido #001)_ |
| 06 | Lista de testes | _Fase 0 (pedido #001)_ |

## Briefs originais

[prompt-sinal.txt](brief/prompt-sinal.txt) (fonte da verdade) · [prompt-base-dithering.txt](brief/prompt-base-dithering.txt) (referência).

## Decisões de arquitetura (ADRs)

| ADR | Título | Status |
| --- | --- | --- |
| [000](adr/ADR-000-template.md) | Modelo para novos ADRs | — |
| [001](adr/ADR-001-arquivo-unico.md) | Um arquivo HTML montado a partir de módulos | Proposto |

## Documento de cada versão (.docx)

[versoes/](versoes/) — gerado por `python tools/gerar_docx.py X.Y.Z`. Nunca sobrescrever.
